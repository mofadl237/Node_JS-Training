import { describe, expect, it } from "vitest";
import {
  buildProductFreeShippingPayload,
  buildThresholdPayload,
} from "@/lib/commerceSettings/buildPayloads";
import {
  incentiveFormDefaults,
  productFreeShippingFormDefaults,
  thresholdFormDefaults,
} from "@/lib/commerceSettings/readStored";
import { blank, EMPTY_SELECTORS } from "./support/commerceSettingsFixtures";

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
