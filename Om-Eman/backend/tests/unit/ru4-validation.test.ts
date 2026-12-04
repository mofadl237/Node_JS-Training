import { describe, expect, it } from "vitest";
import {
  productImportRowSchema,
  productPackageImportSchema,
} from "../../src/modules/productImport/validation.js";
import {
  createProductPackageSchema,
  refineProductPackageValues,
  updateProductPackageBaseSchema,
} from "../../src/modules/productPackage/validation.js";
import {
  createShippingTariffSchema,
  refineShippingTariffValues,
  updateShippingTariffBaseSchema,
} from "../../src/modules/shippingTariff/validation.js";

const validPackage = {
  productId: "product_1",
  sku: "SKU-1",
  sizeValue: 1,
  sizeUnit: "PIECE" as const,
  sellingPrice: 10,
  compareAtPrice: 20,
};

function parsePackageUpdate(
  existing: Record<string, unknown>,
  patch: Record<string, unknown>,
) {
  const merged = { ...existing, ...patch };
  return updateProductPackageBaseSchema
    .superRefine((_value, ctx) => {
      refineProductPackageValues(merged, ctx);
    })
    .safeParse(patch);
}

function parseTariffUpdate(
  existing: Record<string, unknown>,
  patch: Record<string, unknown>,
) {
  const merged = { ...existing, ...patch };
  return updateShippingTariffBaseSchema
    .superRefine((_value, ctx) => {
      refineShippingTariffValues(merged, ctx);
    })
    .safeParse(patch);
}

describe("RU4 ProductPackage validation", () => {
  it("accepts valid create values including zero selling price and null compareAtPrice", () => {
    expect(createProductPackageSchema.safeParse(validPackage).success).toBe(true);
    expect(
      createProductPackageSchema.safeParse({
        ...validPackage,
        sellingPrice: 0,
        compareAtPrice: null,
      }).success,
    ).toBe(true);
  });

  it("rejects negative sellingPrice, non-positive sizeValue, and compareAtPrice <= sellingPrice", () => {
    expect(
      createProductPackageSchema.safeParse({
        ...validPackage,
        sellingPrice: -0.01,
      }).success,
    ).toBe(false);
    expect(
      createProductPackageSchema.safeParse({
        ...validPackage,
        sizeValue: 0,
      }).success,
    ).toBe(false);
    expect(
      createProductPackageSchema.safeParse({
        ...validPackage,
        sellingPrice: 10,
        compareAtPrice: 10,
      }).success,
    ).toBe(false);
  });

  it("validates package updates against merged existing and patch values", () => {
    const existing = {
      sellingPrice: 10,
      sizeValue: 1,
      compareAtPrice: 20,
    };

    expect(parsePackageUpdate(existing, { sellingPrice: 25 }).success).toBe(false);
    expect(parsePackageUpdate(existing, { compareAtPrice: 5 }).success).toBe(false);
    expect(parsePackageUpdate(existing, { sizeValue: 0 }).success).toBe(false);
    expect(parsePackageUpdate(existing, { sellingPrice: 15 }).success).toBe(true);
    expect(parsePackageUpdate(existing, { compareAtPrice: null }).success).toBe(true);
  });
});

describe("RU4 ShippingTariff validation", () => {
  const validTariff = {
    carrierId: "carrier_1",
    governorate: "Cairo",
    city: "Cairo",
    baseCost: "10",
    etaMinDays: "1",
    etaMaxDays: "1",
  };

  it("accepts valid create values and equal ETA bounds", () => {
    const parsed = createShippingTariffSchema.safeParse(validTariff);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.etaMinDays).toBe(1);
      expect(parsed.data.etaMaxDays).toBe(1);
    }
  });

  it("rejects negative baseCost and etaMaxDays < etaMinDays", () => {
    expect(
      createShippingTariffSchema.safeParse({
        ...validTariff,
        baseCost: -1,
      }).success,
    ).toBe(false);
    expect(
      createShippingTariffSchema.safeParse({
        ...validTariff,
        etaMinDays: 3,
        etaMaxDays: 2,
      }).success,
    ).toBe(false);
  });

  it("validates tariff updates against merged existing and patch values", () => {
    const existing = {
      carrierId: "carrier_1",
      governorate: "Cairo",
      city: "Cairo",
      baseCost: 10,
      etaMinDays: 1,
      etaMaxDays: 2,
    };

    expect(parseTariffUpdate(existing, { baseCost: -1 }).success).toBe(false);
    expect(parseTariffUpdate(existing, { etaMinDays: "3" }).success).toBe(false);
    expect(parseTariffUpdate(existing, { etaMinDays: 2 }).success).toBe(true);
    expect(parseTariffUpdate(existing, { baseCost: 0 }).success).toBe(true);
  });
});

describe("RU4 Product Import validation compatibility", () => {
  const validImportRow = {
    primarySubcategoryId: "subcategory_1",
    nameAr: "منتج",
    slug: "valid-product-slug",
    sku: "SKU-1",
    sizeValue: "1",
    sizeUnit: "KG",
    sellingPrice: "10",
    compareAtPrice: "20",
  };

  it("accepts valid package data in import schemas", () => {
    expect(productImportRowSchema.safeParse(validImportRow).success).toBe(true);
    expect(
      productPackageImportSchema.safeParse({
        sku: validImportRow.sku,
        sizeValue: validImportRow.sizeValue,
        sizeUnit: validImportRow.sizeUnit,
        sellingPrice: validImportRow.sellingPrice,
        compareAtPrice: validImportRow.compareAtPrice,
      }).success,
    ).toBe(true);
  });

  it("applies the same package rules to import rows and package import schema", () => {
    expect(
      productImportRowSchema.safeParse({
        ...validImportRow,
        sellingPrice: "-1",
      }).success,
    ).toBe(false);
    expect(
      productImportRowSchema.safeParse({
        ...validImportRow,
        sizeValue: "0",
      }).success,
    ).toBe(false);
    expect(
      productImportRowSchema.safeParse({
        ...validImportRow,
        sellingPrice: "10",
        compareAtPrice: "10",
      }).success,
    ).toBe(false);

    expect(
      productPackageImportSchema.safeParse({
        sku: validImportRow.sku,
        sizeValue: validImportRow.sizeValue,
        sizeUnit: validImportRow.sizeUnit,
        sellingPrice: "-1",
      }).success,
    ).toBe(false);
    expect(
      productPackageImportSchema.safeParse({
        sku: validImportRow.sku,
        sizeValue: validImportRow.sizeValue,
        sizeUnit: validImportRow.sizeUnit,
        sellingPrice: "10",
        compareAtPrice: "10",
      }).success,
    ).toBe(false);
  });
});
