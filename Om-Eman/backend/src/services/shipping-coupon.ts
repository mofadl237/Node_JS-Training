import { Prisma } from "@prisma/client";
import { z } from "zod";
import { BadRequestError } from "../shared/errors.js";
import type { IOnlineShippingIncentiveResult } from "./online-payment-incentives.service.js";
import type { IResolvedCoupon } from "./coupon.service.js";

export const shippingModeSchema = z.enum(["AMOUNT_OFF", "SET_PRICE", "PERCENT_OFF"]);
export type TShippingMode = z.infer<typeof shippingModeSchema>;
const zero = new Prisma.Decimal(0);

export function shippingSaving(mode: TShippingMode, value: Prisma.Decimal, base: Prisma.Decimal | undefined, cap: Prisma.Decimal | null) {
  if (!base) throw new BadRequestError("Shipping address required", "SHIPPING_ADDRESS_REQUIRED");
  if (value.isNegative() || (mode === "PERCENT_OFF" && value.gt(100))) {
    throw new BadRequestError("Invalid shipping discount", "COUPON_INVALID");
  }
  const saving = mode === "SET_PRICE" ? base.minus(value) : mode === "PERCENT_OFF" ? base.mul(value).div(100) : value;
  return Prisma.Decimal.max(zero, Prisma.Decimal.min(base, saving, cap ?? base)).toDecimalPlaces(4, Prisma.Decimal.ROUND_HALF_UP);
}

export function chooseShippingOffer(requested: IResolvedCoupon | null, automatic: IOnlineShippingIncentiveResult, free: boolean) {
  if (!requested?.shippingMode) return { coupon: requested, onlineShipping: automatic, shippingCouponDiscount: zero, shippingCouponSkipped: false };
  if (free || requested.discount.lte(automatic.onlinePaymentShippingDiscount)) {
    return { coupon: null, onlineShipping: automatic, shippingCouponDiscount: zero, shippingCouponSkipped: true };
  }
  const onlineShipping: IOnlineShippingIncentiveResult = automatic.application.applied ? {
    onlinePaymentShippingDiscount: zero,
    application: { ...automatic.application, applied: false, appliedAmount: zero, reasonCode: "SHIPPING_COUPON_WINS" },
  } : automatic;
  return { coupon: requested, onlineShipping, shippingCouponDiscount: requested.discount, shippingCouponSkipped: false };
}
