import {
  Prisma,
  ECartStatus,
  EOrderStatus,
  EPaymentStatus,
} from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import {
  allocateDocumentNumber,
} from "./document-number.service.js";
import {
  loadCheckoutPackages,
  prepareCheckoutItems,
} from "./checkout-items.service.js";
import {
  computeCheckoutTotals,
  buildOrderAddressSnapshot,
} from "./checkout-totals.service.js";
import {
  assertCheckoutQuoteMatches,
  validateCheckoutQuotePreflight,
} from "./checkout-quote.service.js";
import { generateOpaqueToken } from "../utils/secure-token.js";
import { normalizePhone } from "../utils/phone.js";
import { ONLINE_PAYMENT_DESTINATIONS_KEY } from "../shared/managed-settings.js";
import { checkoutDestinationFingerprint, resolveCheckoutPaymentInstructions } from "./checkout-payment-channel.js";
import { claimCheckoutProof, verifyCheckoutProof } from "./checkout-proof.service.js";
import { writeProofAudit } from "./proof-audit.service.js";
import type {
  IGuestCheckoutInput,
  IGuestCheckoutResult,
} from "./checkout-contracts.js";

// Guest checkout in one transaction:
//   1. find-or-create the Customer by normalized phone (isGuest = true),
//   2. validate packages (saleable AND in stock) and build item snapshots,
//   3. resolve the coupon and its limits,
//   4. compute totals (shipping from tariffs, tax from SystemSetting),
//   5. allocate the order number, create Order + OrderItems +
//      OrderAddressSnapshot + PromotionRedemption + Payment with proof for online transfers,
//   6. mark the guest cart CHECKED_OUT.
// Item/total rules live in checkout-items.service.ts and coupon/shipping
// services; this file only orchestrates the transaction.
export async function createGuestOrder(
  input: IGuestCheckoutInput,
): Promise<IGuestCheckoutResult> {
  const quote = input.quoteId ? validateCheckoutQuotePreflight(input.quoteId, input.paymentMethod) : null;
  const proofFolder = await verifyCheckoutProof(input);
  const paymentStatus = proofFolder ? EPaymentStatus.PROOF_UPLOADED : EPaymentStatus.PENDING;
  return prisma.$transaction(async (tx) => {
    if (proofFolder) await claimCheckoutProof(tx, proofFolder);
    const savedDestinations = input.paymentMethod === "ONLINE_TRANSFER" ? await tx.systemSetting.findUnique({
      where: { key: ONLINE_PAYMENT_DESTINATIONS_KEY }, select: { value: true },
    }) : null;
    const paymentInstructions = resolveCheckoutPaymentInstructions(input, savedDestinations?.value);
    const phone = normalizePhone(input.phone);

    let customer = await tx.customer.findUnique({ where: { phone } });
    if (customer && !customer.isGuest) {
      // A registered customer is checking out with the same phone: attach the
      // order to the real account instead of creating a duplicate.
    } else if (!customer) {
      customer = await tx.customer.create({
        data: {
          phone,
          isGuest: true,
          firstName: input.firstName ?? null,
          lastName: input.lastName ?? null,
          email: input.email ?? null,
        },
      });
    }

    const packages = await loadCheckoutPackages(tx, input.items);
    const { preparedItems, subtotal } = prepareCheckoutItems(input.items, packages);

    const totals = await computeCheckoutTotals(tx, {
      couponCode: input.couponCode,
      customerId: customer.id,
      subtotal,
      address: input.address,
      items: preparedItems,
      paymentMethod: input.paymentMethod,
    });
    if (quote) {
      assertCheckoutQuoteMatches(quote, {
        address: input.address,
        items: preparedItems,
        couponCode: input.couponCode,
        paymentMethod: input.paymentMethod,
        totals,
        paymentDestination: checkoutDestinationFingerprint(paymentInstructions),
      });
    }

    const {
      discountTotal,
      shippingTotal,
      taxTotal,
      grandTotal,
      coupon,
      couponDiscount,
      onlinePaymentProductDiscount,
      onlinePaymentShippingDiscount,
      originalShipping,
      freeShippingDiscount,
      taxableSubtotal,
      totalSavings,
      pricingConfigVersion,
      pricingSnapshotAt,
      incentiveSnapshot,
    } = totals;

    const orderNumber = await allocateDocumentNumber(tx, {
      documentType: "ORDER",
      prefix: "ORD",
    });
    const trackingToken = generateOpaqueToken();

    const order = await tx.order.create({
      data: {
        orderNumber,
        trackingToken,
        customerId: customer.id,
        status: EOrderStatus.RECEIVED,
        paymentStatus,
        subtotal,
        discountTotal,
        shippingTotal,
        taxTotal,
        grandTotal,
        originalShippingTotal: originalShipping,
        couponDiscount,
        onlinePaymentProductDiscount,
        onlinePaymentShippingDiscount,
        freeShippingDiscount,
        taxableSubtotal,
        totalSavings,
        pricingConfigVersion,
        pricingSnapshotAt,
        incentiveSnapshot: paymentInstructions
          ? { ...incentiveSnapshot, onlinePaymentChannel: paymentInstructions.channel, onlinePaymentMethodLabel: paymentInstructions.label,
            onlinePaymentMethodId: paymentInstructions.id }
          : incentiveSnapshot,
        customerNotes: input.customerNotes ?? null,
        clientIp: input.clientIp ?? null,
        clientUserAgent: input.clientUserAgent ?? null,
        items: {
          create: preparedItems.map((item) => ({
            productId: item.productId,
            productPackageId: item.productPackageId,
            productNameArSnapshot: item.productNameArSnapshot,
            productNameEnSnapshot: item.productNameEnSnapshot,
            packageNameArSnapshot: item.packageNameArSnapshot,
            packageNameEnSnapshot: item.packageNameEnSnapshot,
            skuSnapshot: item.skuSnapshot,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            lineTotal: item.lineTotal,
            ...(item.bundleSnapshot !== null
              ? { bundleSnapshot: item.bundleSnapshot }
              : {}),
          })),
        },
        addressSnapshot: {
          create: buildOrderAddressSnapshot(
            input.address,
            phone,
            input.recipientName,
          ),
        },
        payments: {
          create: {
            method: input.paymentMethod,
            status: paymentStatus,
            amount: grandTotal,
            ...(proofFolder && { proofImageUrl: input.proofImageUrl, proofUploadedAt: new Date(), transactionReference: input.transactionReference || null }),
          },
        },
        ...(coupon
          ? {
              promotionRedemptions: {
                create: {
                  promotionId: coupon.promotionId,
                  couponId: coupon.couponId,
                  customerId: customer.id,
                  discountAmount: coupon.discount,
                  rulesSnapshot: {
                    couponCode: input.couponCode ?? null,
                    discountType: "ORDER_LEVEL",
                    couponDiscountType: coupon.discountType,
                    configuredValue: coupon.configuredValue.toFixed(4),
                    discountBase: coupon.discountBase.toFixed(4),
                    onlinePaymentProductDiscount:
                      onlinePaymentProductDiscount.toFixed(4),
                    appliedAfterOnlineProduct: true,
                  },
                },
              },
            }
          : {}),
      },
      select: {
        id: true,
        payments: { select: { id: true }, orderBy: { createdAt: "desc" }, take: 1 },
      },
    });

    if (proofFolder && order.payments[0]) {
      await writeProofAudit(tx, {
        action: "PROOF_SUBMITTED", result: "SUCCESS", reason: "CHECKOUT_PROOF_SUBMITTED",
        entityType: "Payment", entityId: order.payments[0].id, actorCustomerId: customer.id,
        newValues: { paymentStatus }, ipAddress: input.clientIp ?? null, userAgent: input.clientUserAgent ?? null,
      });
    }

    if (input.guestToken) {
      await tx.cart.updateMany({
        where: { guestToken: input.guestToken, status: ECartStatus.ACTIVE },
        data: { status: ECartStatus.CHECKED_OUT },
      });
    }

    return {
      orderId: order.id,
      orderNumber,
      trackingToken,
      paymentMethod: input.paymentMethod,
      paymentStatus,
      paymentId: order.payments[0]?.id ?? "",
      ...(paymentInstructions && { paymentInstructions }),
      totals: {
        subtotal: subtotal.toFixed(4),
        discountTotal: discountTotal.toFixed(4),
        shippingTotal: shippingTotal.toFixed(4),
        taxTotal: taxTotal.toFixed(4),
        grandTotal: grandTotal.toFixed(4),
        currency: env.DEFAULT_CURRENCY,
      },
    };
  });
}
