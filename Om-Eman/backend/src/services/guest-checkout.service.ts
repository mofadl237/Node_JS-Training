import {
  Prisma,
  ECartStatus,
  EOrderStatus,
  EPaymentStatus,
} from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { logger } from "../utils/logger/index.js";
import {
  allocateDocumentNumber,
} from "./document-number.service.js";
import { sendNewOrderNotification } from "./order-notification-email.js";
import { notifyGuestReceipt } from "./guest-receipt-email.js";
import { subscribeFromOrder } from "./order-subscription.js";
import { reserveInvoiceContact } from "./invoice-contact.js";
import { ACCOUNT_CHECKOUT, notifyCustomerOrder, type ICheckoutAccount } from "./customer-order-email.js";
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
import { isFamilyCode } from "./family-reward.js";
import { BadRequestError } from "../shared/errors.js";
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
  account?: ICheckoutAccount,
): Promise<IGuestCheckoutResult> {
  const quote = input.quoteId ? validateCheckoutQuotePreflight(input.quoteId, input.paymentMethod) : null;
  const proofFolder = await verifyCheckoutProof(input);
  const paymentStatus = proofFolder ? EPaymentStatus.PROOF_UPLOADED : EPaymentStatus.PENDING;
  const transactionResult = await prisma.$transaction(async (tx) => {
    if (isFamilyCode(input.couponCode)) {
      if (!account) throw new BadRequestError("Sign in to use your reward", "COUPON_NOT_FOR_CUSTOMER");
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`family:${account.customerId}`}))`;
    }
    if (proofFolder) await claimCheckoutProof(tx, proofFolder);
    const savedDestinations = input.paymentMethod === "ONLINE_TRANSFER" ? await tx.systemSetting.findUnique({
      where: { key: ONLINE_PAYMENT_DESTINATIONS_KEY }, select: { value: true },
    }) : null;
    const paymentInstructions = resolveCheckoutPaymentInstructions(input, savedDestinations?.value);
    const phone = normalizePhone(input.phone);

    let customer = account
      ? await tx.customer.findUniqueOrThrow({
          where: { id: account.customerId, isGuest: false, status: "ACTIVE" },
          select: { id: true },
        })
      : await tx.customer.findUnique({ where: { phone }, select: { id: true } });
    if (!customer) {
      customer = await tx.customer.create({
        select: { id: true },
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
      lockCoupon: true,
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
        shippingCouponDiscount: totals.shippingCouponDiscount,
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
          create: preparedItems.map((item, index) => ({
            productId: item.productId,
            productPackageId: item.productPackageId,
            productNameArSnapshot: item.productNameArSnapshot,
            productNameEnSnapshot: item.productNameEnSnapshot,
            packageNameArSnapshot: item.packageNameArSnapshot,
            packageNameEnSnapshot: item.packageNameEnSnapshot,
            skuSnapshot: item.skuSnapshot,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            unitCostSnapshot: item.unitCostSnapshot,
            listPriceSnapshot: item.listPriceSnapshot,
            netSalesSnapshot: totals.netSalesByItem[index]!,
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
                    discountType: coupon.shippingMode ? "SHIPPING" : "ORDER_LEVEL",
                    shippingMode: coupon.shippingMode,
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

    await reserveInvoiceContact(tx, order.id, customer.id, input.recipientName, account?.email ?? input.email);
    if (account) {
      await tx.auditLog.create({
        data: {
          action: ACCOUNT_CHECKOUT, module: "orders", entityType: "Order", entityId: order.id,
          actorCustomerId: account.customerId, newValues: { locale: account.locale,
            ...(input.address.centerId ? { centerId: input.address.centerId } : {}),
            ...(input.address.villageId ? { villageId: input.address.villageId } : {}) },
        },
      });
    }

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

    const result = {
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
        grandTotal: grandTotal.toFixed(4),
        currency: env.DEFAULT_CURRENCY,
      },
    };

    return {
      result,
      customerId: customer.id,
      notification: {
        orderNumber,
        orderId: order.id,
        customerName: [input.firstName, input.lastName].filter(Boolean).join(" ") || input.recipientName,
        phone,
        email: account?.email ?? input.email,
        address: input.address,
        recipientName: input.recipientName,
        items: preparedItems.map((item) => ({
          name: [item.productNameArSnapshot ?? item.productNameEnSnapshot ?? item.skuSnapshot, item.packageNameArSnapshot].filter(Boolean).join(" · "),
          quantity: item.quantity.toNumber(),
          unitPrice: item.unitPrice.toFixed(4),
          lineTotal: item.lineTotal.toFixed(4),
        })),
        totals: result.totals,
        paymentMethod: input.paymentMethod,
        customerNotes: input.customerNotes,
      },
    };
  });

  void sendNewOrderNotification(transactionResult.notification).catch((error) => {
    logger.warn("Order notification email failed", {
      orderNumber: transactionResult.result.orderNumber,
      error: error instanceof Error ? error.message : String(error),
    });
  });

  if (account?.email) notifyCustomerOrder(transactionResult.result.orderId, "RECEIVED");
  else if (input.email) notifyGuestReceipt(input.email, transactionResult.notification);
  const email = account?.email ?? input.email;
  if (input.marketingConsent && email) {
    void subscribeFromOrder(transactionResult.customerId, email, !!account?.email).catch(() => {
      logger.warn("Checkout subscription failed", { orderNumber: transactionResult.result.orderNumber });
    });
  }
  return transactionResult.result;
}
