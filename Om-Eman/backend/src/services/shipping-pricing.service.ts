import { Prisma } from "@prisma/client";
import type {
  IProductFreeShippingConfig,
  IShippingPricingConfig,
} from "./shipping-pricing-config.service.js";

export type TFreeShippingReason = "THRESHOLD" | "PRODUCT_ALL_ELIGIBLE";

export interface IShippingPricingItem {
  productId: string | null;
  productPackageId: string;
  categoryId: string | null;
  subcategoryId: string | null;
}

export interface IShippingPricingInput {
  originalShipping: Prisma.Decimal;
  thresholdBasis: Prisma.Decimal;
  items: readonly IShippingPricingItem[];
  config: IShippingPricingConfig;
}

export interface IShippingPricingBreakdown {
  originalShipping: Prisma.Decimal;
  onlinePaymentShippingDiscount: Prisma.Decimal;
  freeShippingDiscount: Prisma.Decimal;
  shippingDiscountTotal: Prisma.Decimal;
  effectiveShipping: Prisma.Decimal;
  freeShippingApplied: boolean;
  freeShippingReason: TFreeShippingReason | null;
}

function roundMoney(value: Prisma.Decimal): Prisma.Decimal {
  return value.toDecimalPlaces(4, Prisma.Decimal.ROUND_HALF_UP);
}

function matchesPositiveSelector(
  item: IShippingPricingItem,
  config: IProductFreeShippingConfig,
): boolean {
  return (
    (item.productId !== null && config.productIds.includes(item.productId)) ||
    config.productPackageIds.includes(item.productPackageId) ||
    (item.categoryId !== null && config.categoryIds.includes(item.categoryId)) ||
    (item.subcategoryId !== null &&
      config.subcategoryIds.includes(item.subcategoryId))
  );
}

function matchesExcludeSelector(
  item: IShippingPricingItem,
  config: IProductFreeShippingConfig,
): boolean {
  return (
    (item.productId !== null &&
      config.excludeProductIds.includes(item.productId)) ||
    config.excludeProductPackageIds.includes(item.productPackageId) ||
    (item.categoryId !== null &&
      config.excludeCategoryIds.includes(item.categoryId)) ||
    (item.subcategoryId !== null &&
      config.excludeSubcategoryIds.includes(item.subcategoryId))
  );
}

export function isProductFreeShippingEligible(
  item: IShippingPricingItem,
  config: IProductFreeShippingConfig,
): boolean {
  return (
    matchesPositiveSelector(item, config) &&
    !matchesExcludeSelector(item, config)
  );
}

function everyItemIsProductFreeShippingEligible(
  items: readonly IShippingPricingItem[],
  config: IProductFreeShippingConfig,
): boolean {
  return (
    items.length > 0 &&
    items.every((item) => isProductFreeShippingEligible(item, config))
  );
}

export function computeShippingPricing(
  input: IShippingPricingInput,
): IShippingPricingBreakdown {
  const originalShipping = roundMoney(
    input.originalShipping.isNegative()
      ? new Prisma.Decimal(0)
      : input.originalShipping,
  );

  const thresholdApplied =
    input.config.thresholdAmount !== null &&
    input.thresholdBasis.greaterThanOrEqualTo(input.config.thresholdAmount);

  const productConfig = input.config.productFreeShipping;
  const productApplied =
    productConfig !== null &&
    everyItemIsProductFreeShippingEligible(input.items, productConfig);

  const freeShippingReason: TFreeShippingReason | null = thresholdApplied
    ? "THRESHOLD"
    : productApplied
      ? "PRODUCT_ALL_ELIGIBLE"
      : null;
  const freeShippingApplied = freeShippingReason !== null;
  const freeShippingDiscount = freeShippingApplied
    ? originalShipping
    : new Prisma.Decimal(0);
  const effectiveShipping = originalShipping.minus(freeShippingDiscount);

  return {
    originalShipping,
    onlinePaymentShippingDiscount: new Prisma.Decimal(0),
    freeShippingDiscount,
    shippingDiscountTotal: freeShippingDiscount,
    effectiveShipping,
    freeShippingApplied,
    freeShippingReason,
  };
}
