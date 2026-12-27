import { Prisma } from "@prisma/client";
import type { TCheckoutPaymentMethod } from "./checkout-contracts.js";
import type { IResolvedCoupon } from "./coupon.service.js";
import type { IOnlineIncentiveApplication } from "./online-payment-incentives.service.js";
import type { TFreeShippingReason } from "./shipping-pricing.service.js";

export interface ICheckoutIncentiveSnapshotInput {
  paymentMethod: TCheckoutPaymentMethod;
  subtotal: Prisma.Decimal;
  eligibleProductSubtotal: Prisma.Decimal;
  onlinePaymentProductDiscount: Prisma.Decimal;
  coupon: IResolvedCoupon | null;
  couponDiscount: Prisma.Decimal;
  freeShippingApplied: boolean;
  freeShippingReason: TFreeShippingReason | null;
  freeShippingDiscount: Prisma.Decimal;
  onlinePaymentShippingDiscount: Prisma.Decimal;
  onlineProductApplication: IOnlineIncentiveApplication;
  onlineShippingApplication: IOnlineIncentiveApplication;
  pricingConfigVersion: string | null;
  calculatedAt: Date;
}

function decimal(value: Prisma.Decimal | null): string | null {
  return value === null ? null : value.toFixed(4);
}

function serializeApplication(
  application: IOnlineIncentiveApplication,
): Prisma.InputJsonObject {
  return {
    kind: application.kind,
    applied: application.applied,
    reasonCode: application.reasonCode,
    discountType: application.discountType,
    configuredValue: decimal(application.configuredValue),
    minOrderSubtotal: decimal(application.minOrderSubtotal),
    maxDiscountAmount: decimal(application.maxDiscountAmount),
    startsAt: application.startsAt,
    endsAt: application.endsAt,
    appliedAmount: application.appliedAmount.toFixed(4),
    eligibleSubtotal: decimal(application.eligibleSubtotal),
  };
}

export function buildCheckoutIncentiveSnapshot(
  input: ICheckoutIncentiveSnapshotInput,
): Prisma.InputJsonObject {
  const coupon = input.coupon
    ? {
        applied: true,
        reasonCode: "APPLIED",
        couponId: input.coupon.couponId,
        promotionId: input.coupon.promotionId,
        discountType: input.coupon.discountType === "FIXED" ? "FIXED_AMOUNT" : input.coupon.discountType,
        shippingMode: input.coupon.shippingMode,
        configuredValue: input.coupon.configuredValue.toFixed(4),
        appliedAmount: input.coupon.discount.toFixed(4),
        eligibilitySubtotal: input.subtotal.toFixed(4),
        discountBase: input.coupon.discountBase.toFixed(4),
      }
    : {
        applied: false,
        reasonCode: "NONE",
        couponId: null,
        promotionId: null,
        discountType: null,
        configuredValue: null,
        appliedAmount: "0.0000",
        eligibilitySubtotal: null,
        discountBase: null,
      };

  return {
    paymentMethod: input.paymentMethod,
    configVersion: input.pricingConfigVersion,
    calculatedAt: input.calculatedAt.toISOString(),
    subtotal: input.subtotal.toFixed(4),
    eligibleProductSubtotal: input.eligibleProductSubtotal.toFixed(4),
    onlinePaymentProductDiscount:
      input.onlinePaymentProductDiscount.toFixed(4),
    couponDiscount: input.couponDiscount.toFixed(4),
    shippingCouponDiscount: input.coupon?.shippingMode ? input.coupon.discount.toFixed(4) : "0.0000",
    onlinePaymentShippingDiscount:
      input.onlinePaymentShippingDiscount.toFixed(4),
    freeShippingApplied: input.freeShippingApplied,
    freeShippingReason: input.freeShippingReason,
    freeShippingDiscount: input.freeShippingDiscount.toFixed(4),
    onlineProduct: serializeApplication(input.onlineProductApplication),
    onlineShipping: serializeApplication(input.onlineShippingApplication),
    coupon,
    combination: {
      onlineProductAndShippingIndependent: true,
      couponAfterOnlineProduct: true,
      freeShippingWinsOverOnlineShipping: true,
      silentStacking: false,
    },
  };
}
