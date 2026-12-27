import { Prisma, EDiscountType } from "@prisma/client";
import { BadRequestError } from "../shared/errors.js";
import type { ITransactionClient } from "./document-number.service.js";
import { FAMILY_COUPON, FAMILY_PROMOTION, familyReward, isFamilyCode } from "./family-reward.js";
import { shippingModeSchema, shippingSaving, type TShippingMode } from "./shipping-coupon.js";

// Coupon discount with the min() narrowing rule from the schema comments:
// the coupon limit can only tighten the promotion limit. Counting redemptions
// and updating usage in one transaction keeps double-use out; the exact counter
// under heavy contention is protected by re-reading inside the transaction.
//
// Used by two callers that must stay behaviorally identical:
//   - guest checkout (writes the PromotionRedemption after resolution)
//   - the public coupon preview endpoint (never writes anything)

export interface IResolvedCoupon {
  shippingMode: TShippingMode | null;
  promotionId: string;
  couponId: string;
  discountType: EDiscountType;
  configuredValue: Prisma.Decimal;
  discount: Prisma.Decimal;
  subtotal: Prisma.Decimal;
  discountBase: Prisma.Decimal;
  discountedSubtotal: Prisma.Decimal;
}

export interface IResolveCouponOptions {
  discountBase?: Prisma.Decimal;
  shippingBase?: Prisma.Decimal;
  lockUsage?: boolean;
}

export async function resolveCoupon(
  tx: ITransactionClient,
  couponCode: string | undefined,
  customerId: string,
  subtotal: Prisma.Decimal,
  options: IResolveCouponOptions = {},
): Promise<IResolvedCoupon | null> {
  if (!couponCode) return null;

  const personal = isFamilyCode(couponCode);
  if (personal && await familyReward(tx, customerId) !== couponCode.toUpperCase()) {
    throw new BadRequestError("Sign in to the eligible account", "COUPON_NOT_FOR_CUSTOMER");
  }

  const coupon = await tx.coupon.findUnique({
    where: personal ? { id: FAMILY_COUPON } : { code: couponCode },
    select: {
      id: true,
      isActive: true,
      startsAt: true,
      endsAt: true,
      usageLimit: true,
      perCustomerLimit: true,
      customerId: true,
      promotionId: true,
      promotion: {
        select: {
          isActive: true,
          startsAt: true,
          endsAt: true,
          discountType: true,
          shippingMode: true,
          value: true,
          maxDiscountAmount: true,
          minOrderValue: true,
          usageLimitTotal: true,
          usageLimitPerCustomer: true,
        },
      },
    },
  });

  if (!coupon || !coupon.isActive || !coupon.promotion.isActive ||
      (!personal && (coupon.id === FAMILY_COUPON || coupon.promotionId === FAMILY_PROMOTION))) {
    throw new BadRequestError("Coupon is not valid", "COUPON_INVALID");
  }

  const now = new Date();
  if (coupon.promotion.startsAt > now || (coupon.startsAt && coupon.startsAt > now)) {
    throw new BadRequestError("Coupon is not active yet", "COUPON_NOT_ACTIVE");
  }
  if (
    (coupon.endsAt && coupon.endsAt < now) ||
    (coupon.promotion.endsAt && coupon.promotion.endsAt < now)
  ) {
    throw new BadRequestError("Coupon has expired", "COUPON_EXPIRED");
  }
  if (coupon.customerId && coupon.customerId !== customerId) {
    throw new BadRequestError(
      "Coupon is not valid for this customer",
      "COUPON_NOT_FOR_CUSTOMER",
    );
  }
  if (
    coupon.promotion.minOrderValue &&
    subtotal.lt(coupon.promotion.minOrderValue)
  ) {
    throw new BadRequestError(
      "Order total does not reach the coupon minimum",
      "COUPON_MIN_ORDER",
    );
  }

  // Effective limits = the tighter (min) of the promotion and coupon levels.
  const effectiveTotal =
    coupon.promotion.usageLimitTotal !== null &&
    coupon.usageLimit !== null
      ? Math.min(coupon.promotion.usageLimitTotal, coupon.usageLimit)
      : (coupon.promotion.usageLimitTotal ?? coupon.usageLimit);
  const effectivePerCustomer =
    coupon.promotion.usageLimitPerCustomer !== null &&
    coupon.perCustomerLimit !== null
      ? Math.min(
          coupon.promotion.usageLimitPerCustomer,
          coupon.perCustomerLimit,
        )
      : (coupon.promotion.usageLimitPerCustomer ?? coupon.perCustomerLimit);

  if (options.lockUsage && (effectiveTotal !== null || effectivePerCustomer !== null)) {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`coupon:${coupon.promotionId}`}))`;
  }
  if (effectiveTotal !== null) {
    const usedTotal = await tx.promotionRedemption.count({
      where: { promotionId: coupon.promotionId },
    });
    if (usedTotal >= effectiveTotal) {
      throw new BadRequestError(
        "Coupon usage limit reached",
        "COUPON_LIMIT_REACHED",
      );
    }
  }
  if (effectivePerCustomer !== null) {
    // A guest preview passes an empty customer id: no redemptions can exist
    // for it, so per-customer limits simply never trigger.
    const usedByCustomer = await tx.promotionRedemption.count({
      where: { promotionId: coupon.promotionId, customerId },
    });
    if (usedByCustomer >= effectivePerCustomer) {
      throw new BadRequestError(
        "You have already used this coupon the maximum number of times",
        "COUPON_PER_CUSTOMER_REACHED",
      );
    }
  }

  const shippingMode = shippingModeSchema.nullish().parse(coupon.promotion.shippingMode) ?? null;
  if (shippingMode) {
    const { value, maxDiscountAmount, discountType } = coupon.promotion;
    const discount = shippingSaving(shippingMode, value, options.shippingBase, maxDiscountAmount);
    return {
      promotionId: coupon.promotionId, couponId: coupon.id, shippingMode, discountType,
      configuredValue: value, discount, subtotal, discountBase: options.shippingBase!, discountedSubtotal: subtotal,
    };
  }
  const requestedBase = options.discountBase ?? subtotal;
  const discountBase = requestedBase.isNegative()
    ? new Prisma.Decimal(0)
    : requestedBase.greaterThan(subtotal)
      ? subtotal
      : requestedBase;

  let discount: Prisma.Decimal =
    coupon.promotion.discountType === "PERCENTAGE"
      ? discountBase.mul(coupon.promotion.value).div(100)
      : coupon.promotion.value;
  if (
    coupon.promotion.maxDiscountAmount &&
    discount.gt(coupon.promotion.maxDiscountAmount)
  ) {
    discount = coupon.promotion.maxDiscountAmount;
  }
  if (discount.gt(discountBase)) {
    discount = discountBase;
  }
  discount = discount.toDecimalPlaces(4, Prisma.Decimal.ROUND_HALF_UP);

  return {
    shippingMode: null,
    promotionId: coupon.promotionId,
    couponId: coupon.id,
    discountType: coupon.promotion.discountType,
    configuredValue: coupon.promotion.value,
    discount,
    subtotal,
    discountBase,
    discountedSubtotal: subtotal.minus(discount),
  };
}
