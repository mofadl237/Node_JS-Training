import { Prisma } from "@prisma/client";
import type { TCheckoutPaymentMethod } from "./checkout-contracts.js";
import type {
  IIncentiveConfigState,
  IOnlineIncentiveConfig,
  IOnlineIncentiveEligibility,
  IOnlinePaymentIncentivesConfig,
  TOnlineIncentiveType,
} from "./online-payment-incentives-config.service.js";
import type { IShippingPricingItem } from "./shipping-pricing.service.js";

export type TOnlineIncentiveReason =
  | "APPLIED"
  | "PAYMENT_METHOD_COD"
  | "MISSING_CONFIG"
  | "INVALID_CONFIG"
  | "DISABLED"
  | "NOT_STARTED"
  | "EXPIRED"
  | "MIN_ORDER"
  | "NO_ELIGIBLE_ITEMS"
  | "NOT_ALL_ITEMS_ELIGIBLE"
  | "FREE_SHIPPING_WINS"
  | "SHIPPING_COUPON_WINS";

export interface IOnlineIncentiveItem extends IShippingPricingItem {
  lineTotal: Prisma.Decimal;
}

export interface IOnlineIncentiveApplication {
  kind: "ONLINE_PRODUCT" | "ONLINE_SHIPPING";
  applied: boolean;
  reasonCode: TOnlineIncentiveReason;
  discountType: TOnlineIncentiveType | null;
  configuredValue: Prisma.Decimal | null;
  minOrderSubtotal: Prisma.Decimal | null;
  maxDiscountAmount: Prisma.Decimal | null;
  startsAt: string | null;
  endsAt: string | null;
  appliedAmount: Prisma.Decimal;
  eligibleSubtotal: Prisma.Decimal | null;
}

export interface IOnlineProductIncentiveResult {
  onlinePaymentProductDiscount: Prisma.Decimal;
  eligibleProductSubtotal: Prisma.Decimal;
  application: IOnlineIncentiveApplication;
}

export interface IOnlineShippingIncentiveResult {
  onlinePaymentShippingDiscount: Prisma.Decimal;
  application: IOnlineIncentiveApplication;
}

function roundMoney(value: Prisma.Decimal): Prisma.Decimal {
  return value.toDecimalPlaces(4, Prisma.Decimal.ROUND_HALF_UP);
}

function nonNegative(value: Prisma.Decimal): Prisma.Decimal {
  return value.isNegative() ? new Prisma.Decimal(0) : value;
}

function matchesInclude(
  item: IOnlineIncentiveItem,
  eligibility: IOnlineIncentiveEligibility,
): boolean {
  const hasInclude =
    eligibility.productIds.length > 0 ||
    eligibility.productPackageIds.length > 0 ||
    eligibility.categoryIds.length > 0 ||
    eligibility.subcategoryIds.length > 0;
  if (!hasInclude) return true;
  return (
    (item.productId !== null &&
      eligibility.productIds.includes(item.productId)) ||
    eligibility.productPackageIds.includes(item.productPackageId) ||
    (item.categoryId !== null &&
      eligibility.categoryIds.includes(item.categoryId)) ||
    (item.subcategoryId !== null &&
      eligibility.subcategoryIds.includes(item.subcategoryId))
  );
}

function matchesExclude(
  item: IOnlineIncentiveItem,
  eligibility: IOnlineIncentiveEligibility,
): boolean {
  return (
    (item.productId !== null &&
      eligibility.excludeProductIds.includes(item.productId)) ||
    eligibility.excludeProductPackageIds.includes(item.productPackageId) ||
    (item.categoryId !== null &&
      eligibility.excludeCategoryIds.includes(item.categoryId)) ||
    (item.subcategoryId !== null &&
      eligibility.excludeSubcategoryIds.includes(item.subcategoryId))
  );
}

export function isOnlineIncentiveItemEligible(
  item: IOnlineIncentiveItem,
  eligibility: IOnlineIncentiveEligibility | null,
): boolean {
  if (eligibility === null) return true;
  return matchesInclude(item, eligibility) && !matchesExclude(item, eligibility);
}

function commonReason(
  state: IIncentiveConfigState,
  paymentMethod: TCheckoutPaymentMethod,
  subtotal: Prisma.Decimal,
  now: Date,
): TOnlineIncentiveReason | null {
  if (paymentMethod !== "ONLINE_TRANSFER") return "PAYMENT_METHOD_COD";
  if (state.status === "MISSING") return "MISSING_CONFIG";
  if (state.status === "INVALID") return "INVALID_CONFIG";
  if (state.status === "DISABLED" || state.config === null) return "DISABLED";
  const config = state.config;
  if (config.startsAt !== null && now < config.startsAt) return "NOT_STARTED";
  if (config.endsAt !== null && now >= config.endsAt) return "EXPIRED";
  if (
    config.minOrderSubtotal !== null &&
    subtotal.lessThan(config.minOrderSubtotal)
  ) {
    return "MIN_ORDER";
  }
  return null;
}

function application(
  kind: IOnlineIncentiveApplication["kind"],
  state: IIncentiveConfigState,
  reasonCode: TOnlineIncentiveReason,
  appliedAmount = new Prisma.Decimal(0),
  eligibleSubtotal: Prisma.Decimal | null = null,
): IOnlineIncentiveApplication {
  const config: IOnlineIncentiveConfig | null = state.config;
  return {
    kind,
    applied: reasonCode === "APPLIED",
    reasonCode,
    discountType: config?.type ?? null,
    configuredValue: config?.value ?? null,
    minOrderSubtotal: config?.minOrderSubtotal ?? null,
    maxDiscountAmount: config?.maxDiscountAmount ?? null,
    startsAt: config?.startsAt?.toISOString() ?? null,
    endsAt: config?.endsAt?.toISOString() ?? null,
    appliedAmount,
    eligibleSubtotal,
  };
}

function computeDiscount(
  config: IOnlineIncentiveConfig,
  base: Prisma.Decimal,
): Prisma.Decimal {
  const safeBase = nonNegative(base);
  let discount =
    config.type === "PERCENTAGE"
      ? safeBase.mul(config.value).div(100)
      : config.value;
  if (
    config.maxDiscountAmount !== null &&
    discount.greaterThan(config.maxDiscountAmount)
  ) {
    discount = config.maxDiscountAmount;
  }
  if (discount.greaterThan(safeBase)) discount = safeBase;
  return roundMoney(nonNegative(discount));
}

export function computeOnlineProductIncentive(input: {
  paymentMethod: TCheckoutPaymentMethod;
  subtotal: Prisma.Decimal;
  items: readonly IOnlineIncentiveItem[];
  config: IOnlinePaymentIncentivesConfig;
  now?: Date;
}): IOnlineProductIncentiveResult {
  const now = input.now ?? new Date();
  const state = input.config.product;
  const zero = new Prisma.Decimal(0);
  const reason = commonReason(state, input.paymentMethod, input.subtotal, now);
  if (reason !== null || state.config === null) {
    return {
      onlinePaymentProductDiscount: zero,
      eligibleProductSubtotal: zero,
      application: application("ONLINE_PRODUCT", state, reason ?? "DISABLED"),
    };
  }

  const eligibleItems = input.items.filter((item) =>
    isOnlineIncentiveItemEligible(item, state.config!.eligibility),
  );
  const eligibleSubtotal = nonNegative(
    eligibleItems.reduce(
      (sum, item) => sum.add(nonNegative(item.lineTotal)),
      zero,
    ),
  );
  if (eligibleSubtotal.isZero()) {
    return {
      onlinePaymentProductDiscount: zero,
      eligibleProductSubtotal: zero,
      application: application(
        "ONLINE_PRODUCT",
        state,
        "NO_ELIGIBLE_ITEMS",
        zero,
        zero,
      ),
    };
  }

  const discount = computeDiscount(state.config, eligibleSubtotal);
  return {
    onlinePaymentProductDiscount: discount,
    eligibleProductSubtotal: roundMoney(eligibleSubtotal),
    application: application(
      "ONLINE_PRODUCT",
      state,
      "APPLIED",
      discount,
      roundMoney(eligibleSubtotal),
    ),
  };
}

export function computeOnlineShippingIncentive(input: {
  paymentMethod: TCheckoutPaymentMethod;
  subtotal: Prisma.Decimal;
  originalShipping: Prisma.Decimal;
  items: readonly IOnlineIncentiveItem[];
  freeShippingApplied: boolean;
  config: IOnlinePaymentIncentivesConfig;
  now?: Date;
}): IOnlineShippingIncentiveResult {
  const now = input.now ?? new Date();
  const state = input.config.shipping;
  const zero = new Prisma.Decimal(0);
  const reason = commonReason(state, input.paymentMethod, input.subtotal, now);
  if (reason !== null || state.config === null) {
    return {
      onlinePaymentShippingDiscount: zero,
      application: application("ONLINE_SHIPPING", state, reason ?? "DISABLED"),
    };
  }
  if (
    state.config.eligibility !== null &&
    (input.items.length === 0 ||
      !input.items.every((item) =>
        isOnlineIncentiveItemEligible(item, state.config!.eligibility),
      ))
  ) {
    return {
      onlinePaymentShippingDiscount: zero,
      application: application(
        "ONLINE_SHIPPING",
        state,
        "NOT_ALL_ITEMS_ELIGIBLE",
      ),
    };
  }
  if (input.freeShippingApplied) {
    return {
      onlinePaymentShippingDiscount: zero,
      application: application(
        "ONLINE_SHIPPING",
        state,
        "FREE_SHIPPING_WINS",
      ),
    };
  }

  const discount = computeDiscount(state.config, input.originalShipping);
  return {
    onlinePaymentShippingDiscount: discount,
    application: application(
      "ONLINE_SHIPPING",
      state,
      "APPLIED",
      discount,
      roundMoney(nonNegative(input.originalShipping)),
    ),
  };
}
