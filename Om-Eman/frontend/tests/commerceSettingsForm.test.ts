import { describe, expect, it } from "vitest";
import {
  buildIncentivePart,
  buildIncentivesPayload,
  buildProductFreeShippingPayload,
  buildThresholdPayload,
} from "@/lib/commerceSettings/buildPayloads";
import { EMPTY_SELECTORS, type IIncentiveFormValues } from "@/lib/commerceSettings/formTypes";
import { incentivePreview, productFreeShippingPreview, thresholdPreview } from "@/lib/commerceSettings/previewFromForm";
import {
  incentiveFormDefaults,
  productFreeShippingFormDefaults,
  thresholdFormDefaults,
} from "@/lib/commerceSettings/readStored";
import { createPayloadResolver } from "@/lib/commerceSettings/payloadResolver";
import { incentiveFormToCandidate } from "@/lib/commerceSettings/toPayload";
import { incentivePayloadSchema } from "@/validation/adminMerchantSettingsPayload";

const blank: IIncentiveFormValues = {
  enabled: false,
  type: "",
  value: "",
  minOrderSubtotal: "",
  maxDiscountAmount: "",
  startsAt: "",
  endsAt: "",
  ...EMPTY_SELECTORS,
};

const enabled = (extra: Partial<IIncentiveFormValues> = {}): IIncentiveFormValues => ({
  ...blank,
  enabled: true,
  type: "PERCENTAGE",
  value: "10",
  ...extra,
});

const format = (iso: string) => iso;

describe("G6b incentive form -> payload", () => {
  it("never invents a default: an enabled form without type/value is invalid", () => {
    expect(buildIncentivePart({ ...blank, enabled: true }).ok).toBe(false);
    expect(buildIncentivePart(enabled({ value: "" })).ok).toBe(false);
    expect(buildIncentivePart(enabled({ type: "" })).ok).toBe(false);
  });

  it("rejects value 0 while enabled but lets a disabled form keep zero", () => {
    expect(buildIncentivePart(enabled({ value: "0" })).ok).toBe(false);
    expect(buildIncentivePart(enabled({ value: "0.0000" })).ok).toBe(false);
    const disabled = buildIncentivePart({ ...blank, type: "FIXED_AMOUNT", value: "0" });
    expect(disabled).toMatchObject({ ok: true, payload: { enabled: false, value: "0.0000" } });
  });

  it("validates percentage bound, money format and the date order", () => {
    expect(buildIncentivePart(enabled({ value: "100.01" })).ok).toBe(false);
    expect(buildIncentivePart(enabled({ value: "100" })).ok).toBe(true);
    expect(buildIncentivePart(enabled({ value: "1.23456" })).ok).toBe(false);
    expect(buildIncentivePart(enabled({ value: "abc" })).ok).toBe(false);
    expect(buildIncentivePart(enabled({ minOrderSubtotal: "-5" })).ok).toBe(false);
    expect(
      buildIncentivePart(enabled({ startsAt: "2026-12-10T10:00", endsAt: "2026-12-10T10:00" })).ok,
    ).toBe(false);
    expect(buildIncentivePart(enabled({ startsAt: "garbage" })).ok).toBe(false);
  });

  it("accepts Arabic digits and converts Cairo time to UTC", () => {
    const built = buildIncentivePart(
      enabled({ value: "١٥٫٥", startsAt: "2026-12-10T12:00", endsAt: "2026-12-20T12:00" }),
    );
    expect(built).toMatchObject({
      ok: true,
      payload: {
        value: "15.5000",
        startsAt: "2026-12-10T10:00:00.000Z",
        endsAt: "2026-12-20T10:00:00.000Z",
      },
    });
  });

  it("omits empty optional inputs instead of defaulting them", () => {
    const built = buildIncentivePart(enabled());
    expect(built.ok && Object.keys(built.payload).sort()).toEqual(
      [
        "categoryIds", "enabled", "excludeCategoryIds", "excludeProductIds", "excludeProductPackageIds",
        "excludeSubcategoryIds", "productIds", "productPackageIds", "subcategoryIds", "type", "value",
      ].sort(),
    );
  });
});

describe("G6b stored value -> form defaults (tolerant)", () => {
  it("reads legacy numbers, the FIXED alias and missing selectors", () => {
    const defaults = incentiveFormDefaults({
      enabled: true,
      type: "FIXED",
      value: 20,
      minOrderSubtotal: "100.0000",
      startsAt: "2026-12-10T10:00:00.000Z",
    });
    expect(defaults).toMatchObject({
      enabled: true,
      type: "FIXED_AMOUNT",
      value: "20",
      minOrderSubtotal: "100.0000",
      startsAt: "2026-12-10T12:00",
      endsAt: "",
      productIds: [],
    });
  });

  it("starts blank (disabled, no values) when nothing is stored", () => {
    expect(incentiveFormDefaults(undefined)).toEqual(blank);
    expect(thresholdFormDefaults(null)).toEqual({ enabled: false, amount: "" });
    expect(productFreeShippingFormDefaults("junk")).toEqual({ enabled: false, ...EMPTY_SELECTORS });
  });
});

describe("G6b ONLINE_PAYMENT_INCENTIVES keeps the other incentive", () => {
  const stored = {
    configVersion: "v1",
    product: { enabled: true, type: "PERCENTAGE", value: "5.0000", startsAt: "2026-12-10T10:00:30.000Z", productIds: ["p1"] },
    shipping: { enabled: true, type: "FIXED", value: 20 },
  };

  it("re-sends the untouched half as stored (no Cairo round trip, FIXED normalized)", () => {
    const built = buildIncentivesPayload("product", enabled({ value: "12" }), stored);
    expect(built.ok).toBe(true);
    if (built.ok) {
      expect(built.payload.product?.value).toBe("12.0000");
      expect(built.payload.shipping).toMatchObject({ enabled: true, type: "FIXED_AMOUNT", value: "20.0000" });
      expect(Object.keys(built.payload).sort()).toEqual(["product", "shipping"]);
    }
    const other = buildIncentivesPayload("shipping", enabled({ type: "FIXED_AMOUNT", value: "9" }), stored);
    expect(other.ok && other.payload.product?.startsAt).toBe("2026-12-10T10:00:30.000Z");
  });

  it("omits an absent half and never sends configVersion", () => {
    const built = buildIncentivesPayload("shipping", enabled(), { configVersion: "v1" });
    expect(built.ok && Object.keys(built.payload)).toEqual(["shipping"]);
  });

  it("refuses to save over an invalid stored half", () => {
    const built = buildIncentivesPayload("product", enabled(), {
      shipping: { enabled: true, type: "PERCENTAGE", value: 500 },
    });
    expect(built).toEqual({ ok: false, reason: "OTHER_PART_INVALID" });
  });
});

describe("G6b threshold and product free shipping", () => {
  it("requires an amount only when enabled (explicit zero allowed)", () => {
    expect(buildThresholdPayload({ enabled: true, amount: "" }).ok).toBe(false);
    expect(buildThresholdPayload({ enabled: true, amount: "0" })).toMatchObject({ ok: true, payload: { amount: "0.0000" } });
    expect(buildThresholdPayload({ enabled: false, amount: "" })).toMatchObject({ ok: true, payload: { enabled: false } });
    expect(buildThresholdPayload({ enabled: true, amount: "-1" }).ok).toBe(false);
  });

  it("requires an include selector when enabled", () => {
    expect(buildProductFreeShippingPayload({ enabled: true, ...EMPTY_SELECTORS }).ok).toBe(false);
    expect(
      buildProductFreeShippingPayload({ enabled: true, ...EMPTY_SELECTORS, excludeProductIds: ["x"] }).ok,
    ).toBe(false);
    expect(
      buildProductFreeShippingPayload({ enabled: true, ...EMPTY_SELECTORS, categoryIds: ["c"] }).ok,
    ).toBe(true);
    expect(buildProductFreeShippingPayload({ enabled: false, ...EMPTY_SELECTORS }).ok).toBe(true);
  });
});

describe("G6b preview is descriptive text only", () => {
  it("is null until the form is valid", () => {
    expect(incentivePreview("product", { ...blank, enabled: true }, format)).toBeNull();
    expect(thresholdPreview({ enabled: true, amount: "" })).toBeNull();
    expect(productFreeShippingPreview({ enabled: true, ...EMPTY_SELECTORS })).toBeNull();
  });

  it("restates the configuration without computing any total", () => {
    const keys = (lines: ReturnType<typeof incentivePreview>) => lines?.map((line) => line.key);
    expect(keys(incentivePreview("product", enabled(), format))).toEqual([
      "productPercent", "windowOpen", "scopeAll", "codNever",
    ]);
    expect(
      keys(
        incentivePreview(
          "shipping",
          enabled({ type: "FIXED_AMOUNT", categoryIds: ["c1"], excludeProductIds: ["p1"], minOrderSubtotal: "100", endsAt: "2026-12-30T10:00" }),
          format,
        ),
      ),
    ).toEqual(["shippingFixed", "windowEnd", "scopeIncluded", "scopeExcluded", "shippingAllItems", "minOrder", "codNever"]);
    expect(incentivePreview("product", blank, format)).toEqual([{ key: "disabled", values: {} }]);
    expect(thresholdPreview({ enabled: true, amount: "250" })).toEqual([
      { key: "thresholdLine", values: { amount: 250 } },
    ]);
  });
});

describe("G6b form resolver", () => {
  it("maps payload issues to the form field names", async () => {
    const resolver = createPayloadResolver(incentiveFormToCandidate, incentivePayloadSchema);
    const result = await resolver(enabled({ value: "0" }), undefined, {
      fields: {},
      shouldUseNativeValidation: false,
    });
    expect(result.errors).toHaveProperty("value");
    expect(result.errors).toMatchObject({ value: { message: "dashboard.commerce.validation.valuePositive" } });
    const ok = await resolver(enabled(), undefined, { fields: {}, shouldUseNativeValidation: false });
    expect(ok.errors).toEqual({});
  });
});
