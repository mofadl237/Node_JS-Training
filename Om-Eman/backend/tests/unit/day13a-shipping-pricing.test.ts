import { Prisma } from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  parseShippingPricingConfig,
  type IProductFreeShippingConfig,
} from "../../src/services/shipping-pricing-config.service.js";
import {
  computeShippingPricing,
  isProductFreeShippingEligible,
  type IShippingPricingItem,
} from "../../src/services/shipping-pricing.service.js";

const zero = new Prisma.Decimal(0);

function money(value: string | number): Prisma.Decimal {
  return new Prisma.Decimal(value);
}

function item(
  productId: string,
  overrides: Partial<IShippingPricingItem> = {},
): IShippingPricingItem {
  return {
    productId,
    productPackageId: `pkg-${productId}`,
    categoryId: `cat-${productId}`,
    subcategoryId: `sub-${productId}`,
    ...overrides,
  };
}

function productConfig(
  overrides: Partial<IProductFreeShippingConfig> = {},
): IProductFreeShippingConfig {
  return {
    productIds: [],
    productPackageIds: [],
    categoryIds: [],
    subcategoryIds: [],
    excludeProductIds: [],
    excludeProductPackageIds: [],
    excludeCategoryIds: [],
    excludeSubcategoryIds: [],
    ...overrides,
  };
}

describe("Day 13A G3 shipping pricing", () => {
  it("does not invent free shipping when settings are missing", () => {
    const config = parseShippingPricingConfig({
      threshold: undefined,
      productFreeShipping: undefined,
    });

    const result = computeShippingPricing({
      originalShipping: money(50),
      thresholdBasis: money(500),
      items: [item("p1")],
      config,
    });

    expect(result.originalShipping.toFixed(4)).toBe("50.0000");
    expect(result.effectiveShipping.toFixed(4)).toBe("50.0000");
    expect(result.freeShippingApplied).toBe(false);
    expect(result.freeShippingReason).toBeNull();
    expect(result.freeShippingDiscount.equals(zero)).toBe(true);
  });

  it("enforces the threshold at below/equal/above boundaries", () => {
    const config = parseShippingPricingConfig({
      threshold: { amount: 250 },
      productFreeShipping: undefined,
    });

    const below = computeShippingPricing({
      originalShipping: money(50),
      thresholdBasis: money("249.9999"),
      items: [item("p1")],
      config,
    });
    const equal = computeShippingPricing({
      originalShipping: money(50),
      thresholdBasis: money(250),
      items: [item("p1")],
      config,
    });
    const above = computeShippingPricing({
      originalShipping: money(50),
      thresholdBasis: money("250.0001"),
      items: [item("p1")],
      config,
    });

    expect(below.freeShippingApplied).toBe(false);
    expect(below.effectiveShipping.toFixed(4)).toBe("50.0000");
    expect(equal.freeShippingApplied).toBe(true);
    expect(equal.freeShippingReason).toBe("THRESHOLD");
    expect(equal.effectiveShipping.toFixed(4)).toBe("0.0000");
    expect(equal.freeShippingDiscount.toFixed(4)).toBe("50.0000");
    expect(above.freeShippingApplied).toBe(true);
  });

  it("uses the supplied threshold basis (after coupon), not the original subtotal", () => {
    const config = parseShippingPricingConfig({
      threshold: { amount: 250 },
      productFreeShipping: undefined,
    });

    const result = computeShippingPricing({
      originalShipping: money(50),
      thresholdBasis: money(200),
      items: [item("p1")],
      config,
    });

    expect(result.freeShippingApplied).toBe(false);
  });

  it("applies product free shipping only when every item is eligible", () => {
    const config = parseShippingPricingConfig({
      threshold: undefined,
      productFreeShipping: {
        enabled: true,
        productIds: ["p1"],
      },
    });

    const allEligible = computeShippingPricing({
      originalShipping: money(50),
      thresholdBasis: money(100),
      items: [item("p1"), item("p1", { productPackageId: "pkg-p1-2" })],
      config,
    });
    const mixed = computeShippingPricing({
      originalShipping: money(50),
      thresholdBasis: money(100),
      items: [item("p1"), item("p2")],
      config,
    });

    expect(allEligible.freeShippingApplied).toBe(true);
    expect(allEligible.freeShippingReason).toBe("PRODUCT_ALL_ELIGIBLE");
    expect(allEligible.effectiveShipping.toFixed(4)).toBe("0.0000");
    expect(mixed.freeShippingApplied).toBe(false);
    expect(mixed.effectiveShipping.toFixed(4)).toBe("50.0000");
  });

  it("lets an explicit exclusion override an include selector", () => {
    const config = parseShippingPricingConfig({
      threshold: undefined,
      productFreeShipping: {
        enabled: true,
        productIds: ["p1"],
        excludeProductPackageIds: ["pkg-p1"],
      },
    });

    const result = computeShippingPricing({
      originalShipping: money(50),
      thresholdBasis: money(100),
      items: [item("p1")],
      config,
    });

    expect(result.freeShippingApplied).toBe(false);
  });

  it("supports package, category and subcategory selectors", () => {
    const packageConfig = productConfig({ productPackageIds: ["pkg-p1"] });
    const categoryConfig = productConfig({ categoryIds: ["cat-p1"] });
    const subcategoryConfig = productConfig({ subcategoryIds: ["sub-p1"] });

    expect(isProductFreeShippingEligible(item("p1"), packageConfig)).toBe(true);
    expect(isProductFreeShippingEligible(item("p1"), categoryConfig)).toBe(true);
    expect(isProductFreeShippingEligible(item("p1"), subcategoryConfig)).toBe(
      true,
    );
    expect(isProductFreeShippingEligible(item("p2"), categoryConfig)).toBe(
      false,
    );
  });

  it("treats disabled or selector-less product free shipping as no benefit", () => {
    const disabled = parseShippingPricingConfig({
      threshold: undefined,
      productFreeShipping: { enabled: false, productIds: ["p1"] },
    });
    const selectorless = parseShippingPricingConfig({
      threshold: undefined,
      productFreeShipping: { enabled: true },
    });

    expect(disabled.productFreeShipping).toBeNull();
    expect(selectorless.productFreeShipping).toBeNull();
  });

  it("disables the threshold with enabled:false and rejects invalid amounts", () => {
    const disabled = parseShippingPricingConfig({
      threshold: { enabled: false, amount: 0 },
      productFreeShipping: undefined,
    });
    const invalid = parseShippingPricingConfig({
      threshold: { amount: "not-a-number" },
      productFreeShipping: undefined,
    });
    const negative = parseShippingPricingConfig({
      threshold: { amount: -1 },
      productFreeShipping: undefined,
    });

    expect(disabled.thresholdAmount).toBeNull();
    expect(invalid.thresholdAmount).toBeNull();
    expect(negative.thresholdAmount).toBeNull();
  });

  it("prefers THRESHOLD when both free-shipping rules match", () => {
    const config = parseShippingPricingConfig({
      threshold: { amount: 100 },
      productFreeShipping: {
        enabled: true,
        productIds: ["p1"],
      },
    });

    const result = computeShippingPricing({
      originalShipping: money(50),
      thresholdBasis: money(100),
      items: [item("p1")],
      config,
    });

    expect(result.freeShippingReason).toBe("THRESHOLD");
  });

  it("never returns negative or above-original shipping", () => {
    const config = parseShippingPricingConfig({
      threshold: { amount: 0 },
      productFreeShipping: undefined,
    });
    const result = computeShippingPricing({
      originalShipping: money(-10),
      thresholdBasis: money(100),
      items: [item("p1")],
      config,
    });

    expect(result.originalShipping.equals(zero)).toBe(true);
    expect(result.effectiveShipping.equals(zero)).toBe(true);
    expect(result.effectiveShipping.lte(result.originalShipping)).toBe(true);
    expect(result.onlinePaymentShippingDiscount.equals(zero)).toBe(true);
  });

  it("rounds the free-shipping discount to four decimals ROUND_HALF_UP", () => {
    const config = parseShippingPricingConfig({
      threshold: { amount: 1 },
      productFreeShipping: undefined,
    });
    const result = computeShippingPricing({
      originalShipping: money("10.12345"),
      thresholdBasis: money(1),
      items: [item("p1")],
      config,
    });

    expect(result.freeShippingDiscount.toFixed(4)).toBe("10.1235");
    expect(result.effectiveShipping.toFixed(4)).toBe("0.0000");
  });
});
