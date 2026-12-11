import { describe, expect, it } from "vitest";
import { parseManagedSettingValue } from "../../src/modules/merchantSettings/validation.js";
import { ValidationError } from "../../src/shared/errors.js";
import { parseOnlinePaymentIncentivesConfig } from "../../src/services/online-payment-incentives-config.service.js";
import { parseShippingPricingConfig } from "../../src/services/shipping-pricing-config.service.js";
import { toMerchantSettingState } from "../../src/services/merchant-settings-state.service.js";

const key = "ONLINE_PAYMENT_INCENTIVES" as const;

function parseIncentives(value: unknown): Record<string, unknown> {
  return parseManagedSettingValue(key, value);
}

function rejects(
  settingKey: Parameters<typeof parseManagedSettingValue>[0],
  value: unknown,
  fragment?: string,
): void {
  try {
    parseManagedSettingValue(settingKey, value);
  } catch (error) {
    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).statusCode).toBe(400);
    if (fragment) expect((error as ValidationError).message).toContain(fragment);
    return;
  }
  throw new Error("expected validation to reject");
}

const validProduct = {
  enabled: true,
  type: "PERCENTAGE",
  value: 10,
  minOrderSubtotal: "100",
  maxDiscountAmount: 50,
  startsAt: "2026-12-10T00:00:00Z",
  endsAt: "2027-01-01T00:00:00.000Z",
  categoryIds: ["cat-1"],
  excludeProductIds: ["prod-1"],
};

describe("G6a ONLINE_PAYMENT_INCENTIVES writer", () => {
  it("canonicalizes values and round-trips through the checkout reader as OK", () => {
    const canonical = parseIncentives({
      product: validProduct,
      shipping: { enabled: true, type: "FIXED_AMOUNT", value: "20" },
    });
    expect(canonical).toMatchObject({
      product: {
        enabled: true,
        type: "PERCENTAGE",
        value: "10.0000",
        minOrderSubtotal: "100.0000",
        maxDiscountAmount: "50.0000",
        startsAt: "2026-12-10T00:00:00.000Z",
        endsAt: "2027-01-01T00:00:00.000Z",
        categoryIds: ["cat-1"],
        excludeProductIds: ["prod-1"],
        productIds: [],
      },
      shipping: { enabled: true, type: "FIXED_AMOUNT", value: "20.0000" },
    });

    const read = parseOnlinePaymentIncentivesConfig(canonical);
    expect(read.product.status).toBe("OK");
    expect(read.shipping.status).toBe("OK");
    expect(read.product.config?.value.toFixed(4)).toBe("10.0000");
    expect(read.product.config?.eligibility?.categoryIds).toEqual(["cat-1"]);
  });

  it("allows product only or shipping only", () => {
    const productOnly = parseIncentives({ product: validProduct });
    const read = parseOnlinePaymentIncentivesConfig(productOnly);
    expect(read.product.status).toBe("OK");
    expect(read.shipping.status).toBe("MISSING");
    expect(
      parseOnlinePaymentIncentivesConfig(
        parseIncentives({ shipping: { enabled: true, type: "FIXED_AMOUNT", value: 5 } }),
      ).product.status,
    ).toBe("MISSING");
  });

  it("rejects an enabled incentive with value 0 or no value/type", () => {
    rejects(key, { product: { enabled: true, type: "PERCENTAGE", value: 0 } }, "greater than 0");
    rejects(key, { product: { enabled: true, type: "FIXED_AMOUNT", value: "0.0000" } }, "greater than 0");
    rejects(key, { product: { enabled: true, type: "PERCENTAGE" } }, "required when enabled");
    rejects(key, { product: { enabled: true, value: 5 } }, "type: is required");
  });

  it("lets a disabled incentive keep a zero value and still reads as DISABLED", () => {
    const canonical = parseIncentives({
      product: { enabled: false, type: "PERCENTAGE", value: 0 },
      shipping: { enabled: false },
    });
    expect(canonical).toMatchObject({
      product: { enabled: false, type: "PERCENTAGE", value: "0.0000" },
      shipping: { enabled: false },
    });
    const read = parseOnlinePaymentIncentivesConfig(canonical);
    expect(read.product.status).toBe("DISABLED");
    expect(read.shipping.status).toBe("DISABLED");
  });

  it("rejects bad numbers, percentages, types and dates", () => {
    const base = { enabled: true, type: "PERCENTAGE", value: 10 };
    rejects(key, { product: { ...base, value: -1 } });
    rejects(key, { product: { ...base, value: "abc" } });
    rejects(key, { product: { ...base, value: 1e-7 } });
    rejects(key, { product: { ...base, value: "1.23456" } });
    rejects(key, { product: { ...base, value: 100.5 } }, "must not exceed 100");
    rejects(key, { product: { ...base, type: "FIXED" } });
    rejects(key, { product: { ...base, minOrderSubtotal: -5 } });
    rejects(key, { product: { ...base, maxDiscountAmount: "x" } });
    rejects(key, { product: { ...base, startsAt: "2026-12-10" } }, "UTC instant");
    rejects(key, { product: { ...base, startsAt: "2026-12-10T00:00:00+02:00" } });
    rejects(key, { product: { ...base, endsAt: "not-a-date" } });
    rejects(
      key,
      {
        product: {
          ...base,
          startsAt: "2026-12-10T00:00:00Z",
          endsAt: "2026-12-10T00:00:00Z",
        },
      },
      "later than startsAt",
    );
    rejects(key, { product: { ...base, enabled: "yes" } });
    rejects(key, { product: { type: "PERCENTAGE", value: 10 } });
  });

  it("rejects unknown fields, an empty object and non-objects", () => {
    rejects(key, {});
    rejects(key, null);
    rejects(key, "text");
    rejects(key, [1]);
    rejects(key, { product: { ...validProduct, extra: 1 } });
    rejects(key, { product: validProduct, other: {} });
  });

  it("never accepts configVersion or version from the client", () => {
    rejects(key, { product: validProduct, configVersion: "client-chosen" });
    rejects(key, { product: validProduct, version: "1" });
    rejects(key, { product: { ...validProduct, configVersion: "x" } });
  });

  it("rejects empty or oversized selector ids", () => {
    rejects(key, { product: { ...validProduct, productIds: [""] } });
    rejects(key, { product: { ...validProduct, productIds: ["  "] } });
    rejects(key, {
      product: {
        ...validProduct,
        productIds: Array.from({ length: 201 }, (_, i) => `p${i}`),
      },
    });
    const deduped = parseIncentives({
      product: { ...validProduct, productIds: ["a", "a", " b "] },
    }) as { product: { productIds: string[] } };
    expect(deduped.product.productIds).toEqual(["a", "b"]);
  });
});

describe("G6a FREE_SHIPPING_THRESHOLD writer", () => {
  it("round-trips as OK and keeps a decimal string amount", () => {
    const canonical = parseManagedSettingValue("FREE_SHIPPING_THRESHOLD", {
      enabled: true,
      amount: 250,
    });
    expect(canonical).toEqual({ enabled: true, amount: "250.0000" });
    const read = parseShippingPricingConfig({
      threshold: canonical,
      productFreeShipping: undefined,
    });
    expect(read.thresholdAmount?.toFixed(4)).toBe("250.0000");
  });

  it("accepts an explicit zero amount (engine contract) but not a missing/negative one", () => {
    expect(
      parseManagedSettingValue("FREE_SHIPPING_THRESHOLD", {
        enabled: true,
        amount: "0",
      }),
    ).toEqual({ enabled: true, amount: "0.0000" });
    rejects("FREE_SHIPPING_THRESHOLD", { enabled: true }, "required when enabled");
    rejects("FREE_SHIPPING_THRESHOLD", { enabled: true, amount: -1 });
    rejects("FREE_SHIPPING_THRESHOLD", { enabled: true, amount: "x" });
    rejects("FREE_SHIPPING_THRESHOLD", { amount: 5 });
    rejects("FREE_SHIPPING_THRESHOLD", { enabled: true, amount: 5, extra: 1 });
  });

  it("stores a disabled threshold that the engine and public API ignore", () => {
    const canonical = parseManagedSettingValue("FREE_SHIPPING_THRESHOLD", {
      enabled: false,
      amount: 250,
    });
    expect(
      parseShippingPricingConfig({
        threshold: canonical,
        productFreeShipping: undefined,
      }).thresholdAmount,
    ).toBeNull();
  });
});

describe("G6a PRODUCT_FREE_SHIPPING writer", () => {
  it("round-trips an enabled rule and rejects the silent no-op", () => {
    const canonical = parseManagedSettingValue("PRODUCT_FREE_SHIPPING", {
      enabled: true,
      productPackageIds: ["pkg-1"],
      excludeCategoryIds: ["cat-9"],
    });
    const read = parseShippingPricingConfig({
      threshold: undefined,
      productFreeShipping: canonical,
    });
    expect(read.productFreeShipping?.productPackageIds).toEqual(["pkg-1"]);
    rejects("PRODUCT_FREE_SHIPPING", { enabled: true }, "at least one");
    rejects("PRODUCT_FREE_SHIPPING", {
      enabled: true,
      excludeProductIds: ["prod-1"],
    });
  });

  it("allows a disabled rule without selectors", () => {
    expect(
      parseManagedSettingValue("PRODUCT_FREE_SHIPPING", { enabled: false }),
    ).toMatchObject({ enabled: false, productIds: [] });
    rejects("PRODUCT_FREE_SHIPPING", { enabled: false, unknown: [] });
  });
});

describe("G6a derived state", () => {
  const row = (value: unknown) => ({
    id: "s1",
    key: "x",
    value: value as never,
    updatedAt: new Date("2026-12-10T10:00:00.000Z"),
  });

  it("reports MISSING for an absent row and an ENFORCED key", () => {
    const state = toMerchantSettingState("PRODUCT_FREE_SHIPPING", null);
    expect(state).toMatchObject({
      status: "MISSING",
      enforcement: "ENFORCED_IN_CHECKOUT",
      value: null,
      id: null,
    });
    expect(
      toMerchantSettingState("ONLINE_PAYMENT_INCENTIVES", null).parts,
    ).toEqual({ product: "MISSING", shipping: "MISSING" });
  });

  it("flags hand-written invalid data instead of calling it OK", () => {
    expect(
      toMerchantSettingState("FREE_SHIPPING_THRESHOLD", row({ enabled: true, amount: -5 }))
        .status,
    ).toBe("INVALID");
    expect(
      toMerchantSettingState("PRODUCT_FREE_SHIPPING", row({ enabled: true }))
        .status,
    ).toBe("INVALID");
    expect(
      toMerchantSettingState(
        "ONLINE_PAYMENT_INCENTIVES",
        row({ product: { enabled: true, type: "PERCENTAGE", value: 500 } }),
      ).status,
    ).toBe("INVALID");
    expect(
      toMerchantSettingState("FREE_SHIPPING_THRESHOLD", row({ enabled: false, amount: 5 }))
        .status,
    ).toBe("DISABLED");
  });

  it("uses the stored configVersion, else updatedAt", () => {
    const withVersion = toMerchantSettingState(
      "ONLINE_PAYMENT_INCENTIVES",
      row({ configVersion: "v-1", product: { enabled: false } }),
    );
    expect(withVersion.configVersion).toBe("v-1");
    const withoutVersion = toMerchantSettingState(
      "ONLINE_PAYMENT_INCENTIVES",
      row({ product: { enabled: false } }),
    );
    expect(withoutVersion.configVersion).toBe("2026-12-10T10:00:00.000Z");
  });
});
