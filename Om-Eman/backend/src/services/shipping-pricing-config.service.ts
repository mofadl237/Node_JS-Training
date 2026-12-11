import { Prisma } from "@prisma/client";
import type { ITransactionClient } from "./document-number.service.js";

export interface IProductFreeShippingConfig {
  productIds: readonly string[];
  productPackageIds: readonly string[];
  categoryIds: readonly string[];
  subcategoryIds: readonly string[];
  excludeProductIds: readonly string[];
  excludeProductPackageIds: readonly string[];
  excludeCategoryIds: readonly string[];
  excludeSubcategoryIds: readonly string[];
}

export interface IShippingPricingConfig {
  thresholdAmount: Prisma.Decimal | null;
  productFreeShipping: IProductFreeShippingConfig | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim())
    .filter((entry) => entry !== "");
}

function readDecimal(value: unknown): Prisma.Decimal | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return new Prisma.Decimal(value.toString());
  }
  if (typeof value === "string" && value.trim() !== "") {
    try {
      const parsed = new Prisma.Decimal(value.trim());
      return parsed.isFinite() ? parsed : null;
    } catch {
      return null;
    }
  }
  return null;
}

function parseThreshold(value: unknown): Prisma.Decimal | null {
  if (!isRecord(value) || value.enabled === false) return null;
  const amount = readDecimal(value.amount);
  if (!amount || amount.isNegative()) return null;
  return amount;
}

function parseProductFreeShipping(
  value: unknown,
): IProductFreeShippingConfig | null {
  if (!isRecord(value) || value.enabled !== true) return null;

  const config: IProductFreeShippingConfig = {
    productIds: readStringArray(value.productIds),
    productPackageIds: readStringArray(value.productPackageIds),
    categoryIds: readStringArray(value.categoryIds),
    subcategoryIds: readStringArray(value.subcategoryIds),
    excludeProductIds: readStringArray(value.excludeProductIds),
    excludeProductPackageIds: readStringArray(value.excludeProductPackageIds),
    excludeCategoryIds: readStringArray(value.excludeCategoryIds),
    excludeSubcategoryIds: readStringArray(value.excludeSubcategoryIds),
  };

  const hasInclude =
    config.productIds.length > 0 ||
    config.productPackageIds.length > 0 ||
    config.categoryIds.length > 0 ||
    config.subcategoryIds.length > 0;

  return hasInclude ? config : null;
}

export function parseShippingPricingConfig(values: {
  threshold: unknown;
  productFreeShipping: unknown;
}): IShippingPricingConfig {
  return {
    thresholdAmount: parseThreshold(values.threshold),
    productFreeShipping: parseProductFreeShipping(values.productFreeShipping),
  };
}

export async function loadShippingPricingConfig(
  tx: ITransactionClient,
): Promise<IShippingPricingConfig> {
  const rows = await tx.systemSetting.findMany({
    where: {
      key: { in: ["FREE_SHIPPING_THRESHOLD", "PRODUCT_FREE_SHIPPING"] },
    },
    select: { key: true, value: true },
  });
  const byKey = new Map(rows.map((row) => [row.key, row.value]));

  return parseShippingPricingConfig({
    threshold: byKey.get("FREE_SHIPPING_THRESHOLD"),
    productFreeShipping: byKey.get("PRODUCT_FREE_SHIPPING"),
  });
}
