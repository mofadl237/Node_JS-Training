import { Prisma } from "@prisma/client";
import { z } from "zod";

// Money is validated as a decimal with at most 4 fraction digits and stored as
// a normalized decimal string ("10.0000"). The 1e8 ceiling only protects the
// Decimal columns/JSON round-trip; it is not a business limit.
const MONEY_PATTERN = /^\d+(\.\d{1,4})?$/;
const MAX_MONEY = new Prisma.Decimal("99999999.9999");
const MAX_SELECTOR_IDS = 200;
const UTC_INSTANT_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;

export const moneySchema = z
  .union([z.string().trim(), z.number()])
  .transform((raw, ctx) => {
    const text = typeof raw === "number" ? String(raw) : raw;
    if (!MONEY_PATTERN.test(text)) {
      ctx.addIssue({
        code: "custom",
        message:
          "must be a non-negative decimal with at most 4 fraction digits",
      });
      return z.NEVER;
    }
    const parsed = new Prisma.Decimal(text);
    if (parsed.greaterThan(MAX_MONEY)) {
      ctx.addIssue({ code: "custom", message: "is too large" });
      return z.NEVER;
    }
    return parsed.toFixed(4);
  });

// UTC instants only (trailing "Z"); stored canonically as toISOString().
export const utcInstantSchema = z.string().trim().transform((raw, ctx) => {
  const parsed = new Date(raw);
  if (!UTC_INSTANT_PATTERN.test(raw) || Number.isNaN(parsed.getTime())) {
    ctx.addIssue({
      code: "custom",
      message: "must be an ISO-8601 UTC instant ending with Z",
    });
    return z.NEVER;
  }
  return parsed.toISOString();
});

const selectorList = z
  .array(z.string().trim().min(1, "ids must not be empty"))
  .max(MAX_SELECTOR_IDS, `at most ${MAX_SELECTOR_IDS} ids`)
  .default([])
  .transform((ids) => [...new Set(ids)]);

export const selectorShape = {
  productIds: selectorList,
  productPackageIds: selectorList,
  categoryIds: selectorList,
  subcategoryIds: selectorList,
  excludeProductIds: selectorList,
  excludeProductPackageIds: selectorList,
  excludeCategoryIds: selectorList,
  excludeSubcategoryIds: selectorList,
};

export const SELECTOR_KEYS = Object.keys(selectorShape) as ReadonlyArray<
  keyof typeof selectorShape
>;

export const INCLUDE_SELECTOR_KEYS = [
  "productIds",
  "productPackageIds",
  "categoryIds",
  "subcategoryIds",
] as const;

export type TSelectorKey = (typeof SELECTOR_KEYS)[number];
export type TSelectors = Record<TSelectorKey, string[]>;

export function pickSelectors(source: TSelectors): TSelectors {
  return {
    productIds: source.productIds,
    productPackageIds: source.productPackageIds,
    categoryIds: source.categoryIds,
    subcategoryIds: source.subcategoryIds,
    excludeProductIds: source.excludeProductIds,
    excludeProductPackageIds: source.excludeProductPackageIds,
    excludeCategoryIds: source.excludeCategoryIds,
    excludeSubcategoryIds: source.excludeSubcategoryIds,
  };
}
