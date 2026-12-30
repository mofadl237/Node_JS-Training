import { createHash } from "node:crypto";
import { Prisma } from "@prisma/client";
import type {
  ICheckoutQuoteAddressInput,
  TCheckoutPaymentMethod,
} from "./checkout-contracts.js";
import type { IPreparedItem } from "./checkout-items.service.js";
import type { ICheckoutTotalsResult } from "./checkout-totals.service.js";
import { CHECKOUT_QUOTE_TTL_MS } from "./checkout-quote-token.service.js";

interface IQuoteInputFingerprint {
  paymentMethod: TCheckoutPaymentMethod;
  couponCode?: string | undefined;
  address: ICheckoutQuoteAddressInput;
  items: readonly IPreparedItem[];
  paymentDestination?: string | undefined;
}

function sha256(value: unknown): string {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

function decimal(value: Prisma.Decimal | null): string | null {
  return value === null ? null : value.toFixed(4);
}

function itemKey(item: IPreparedItem): string {
  return [
    item.productPackageId,
    item.quantity.toFixed(4),
    item.unitPrice.toFixed(4),
    item.lineTotal.toFixed(4),
  ].join("|");
}

export function normalizeQuoteAddress(
  address: ICheckoutQuoteAddressInput,
): ICheckoutQuoteAddressInput {
  return {
    governorate: address.governorate.trim(),
    city: address.city.trim(),
    ...(address.centerId ? { centerId: address.centerId } : {}),
    ...(address.villageId ? { villageId: address.villageId } : {}),
    ...(address.district?.trim() ? { district: address.district.trim() } : {}),
  };
}

export function buildCheckoutQuoteInputHash(
  input: IQuoteInputFingerprint,
): string {
  const items = [...input.items]
    .sort((left, right) => itemKey(left).localeCompare(itemKey(right)))
    .map((item) => ({
      productPackageId: item.productPackageId,
      productId: item.productId,
      categoryId: item.categoryId,
      subcategoryId: item.subcategoryId,
      quantity: item.quantity.toFixed(4),
      unitPrice: item.unitPrice.toFixed(4),
      lineTotal: item.lineTotal.toFixed(4),
    }));

  return sha256({
    paymentMethod: input.paymentMethod,
    couponCode: input.couponCode?.trim() || null,
    address: normalizeQuoteAddress(input.address),
    items,
    ...(input.paymentDestination && { paymentDestination: input.paymentDestination }),
  });
}

export function buildCheckoutQuoteResultHash(
  totals: ICheckoutTotalsResult,
): string {
  return sha256({
    subtotal: totals.subtotal.toFixed(4),
    eligibleProductSubtotal: totals.eligibleProductSubtotal.toFixed(4),
    onlinePaymentProductDiscount:
      totals.onlinePaymentProductDiscount.toFixed(4),
    couponDiscount: totals.couponDiscount.toFixed(4),
    shippingCouponDiscount: totals.shippingCouponDiscount.toFixed(4),
    shippingCouponSkipped: totals.shippingCouponSkipped,
    discountTotal: totals.discountTotal.toFixed(4),
    originalShipping: totals.originalShipping.toFixed(4),
    onlinePaymentShippingDiscount:
      totals.onlinePaymentShippingDiscount.toFixed(4),
    freeShippingDiscount: totals.freeShippingDiscount.toFixed(4),
    shippingDiscountTotal: totals.shippingDiscountTotal.toFixed(4),
    effectiveShipping: totals.effectiveShipping.toFixed(4),
    freeShippingApplied: totals.freeShippingApplied,
    freeShippingReason: totals.freeShippingReason,
    taxableSubtotal: totals.taxableSubtotal.toFixed(4),
    taxRateSnapshot: totals.taxRateSnapshot,
    taxTotal: totals.taxTotal.toFixed(4),
    grandTotal: totals.grandTotal.toFixed(4),
    totalSavings: totals.totalSavings.toFixed(4),
    configVersion: totals.pricingConfigVersion,
    shippingPricingFingerprint: totals.shippingPricingFingerprint,
    product: {
      kind: totals.onlineProductApplication.kind,
      applied: totals.onlineProductApplication.applied,
      reasonCode: totals.onlineProductApplication.reasonCode,
      discountType: totals.onlineProductApplication.discountType,
      configuredValue: decimal(
        totals.onlineProductApplication.configuredValue,
      ),
      minOrderSubtotal: decimal(
        totals.onlineProductApplication.minOrderSubtotal,
      ),
      maxDiscountAmount: decimal(
        totals.onlineProductApplication.maxDiscountAmount,
      ),
      startsAt: totals.onlineProductApplication.startsAt,
      endsAt: totals.onlineProductApplication.endsAt,
      appliedAmount: totals.onlineProductApplication.appliedAmount.toFixed(4),
      eligibleSubtotal: decimal(
        totals.onlineProductApplication.eligibleSubtotal,
      ),
    },
    shipping: {
      kind: totals.onlineShippingApplication.kind,
      applied: totals.onlineShippingApplication.applied,
      reasonCode: totals.onlineShippingApplication.reasonCode,
      discountType: totals.onlineShippingApplication.discountType,
      configuredValue: decimal(
        totals.onlineShippingApplication.configuredValue,
      ),
      minOrderSubtotal: decimal(
        totals.onlineShippingApplication.minOrderSubtotal,
      ),
      maxDiscountAmount: decimal(
        totals.onlineShippingApplication.maxDiscountAmount,
      ),
      startsAt: totals.onlineShippingApplication.startsAt,
      endsAt: totals.onlineShippingApplication.endsAt,
      appliedAmount:
        totals.onlineShippingApplication.appliedAmount.toFixed(4),
      eligibleSubtotal: decimal(
        totals.onlineShippingApplication.eligibleSubtotal,
      ),
    },
    coupon: totals.coupon
      ? {
          promotionId: totals.coupon.promotionId,
          couponId: totals.coupon.couponId,
          shippingMode: totals.coupon.shippingMode,
          discountType: totals.coupon.discountType,
          configuredValue: totals.coupon.configuredValue.toFixed(4),
          discount: totals.coupon.discount.toFixed(4),
          subtotal: totals.coupon.subtotal.toFixed(4),
          discountBase: totals.coupon.discountBase.toFixed(4),
          discountedSubtotal: totals.coupon.discountedSubtotal.toFixed(4),
        }
      : null,
  });
}

export function resolveCheckoutQuoteExpiry(
  totals: ICheckoutTotalsResult,
  now: Date,
): Date {
  const nowMs = now.getTime();
  let expiresAt = nowMs + CHECKOUT_QUOTE_TTL_MS;

  for (const application of [
    totals.onlineProductApplication,
    totals.onlineShippingApplication,
  ]) {
    for (const value of [application.startsAt, application.endsAt]) {
      if (!value) continue;
      const boundary = Date.parse(value);
      if (boundary > nowMs && boundary < expiresAt) {
        expiresAt = boundary;
      }
    }
  }
  return new Date(expiresAt);
}
