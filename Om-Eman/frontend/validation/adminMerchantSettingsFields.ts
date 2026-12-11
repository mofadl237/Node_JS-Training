import { z } from "zod";

const MONEY_PATTERN = /^\d{1,8}(?:\.\d{1,4})?$/;
const UTC_INSTANT_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
export const MAX_SELECTOR_IDS = 200;

export const normalizeMoneyText = (text: string): string => {
  const [integer = "0", fraction = ""] = text.split(".");
  return `${integer}.${fraction.padEnd(4, "0")}`;
};

export const isZeroMoney = (text: string): boolean => /^0+(?:\.0+)?$/.test(text);

export const merchantMoneySchema = z
  .string()
  .trim()
  .regex(MONEY_PATTERN, "dashboard.commerce.validation.money")
  .transform(normalizeMoneyText);

export const merchantUtcInstantSchema = z
  .string()
  .trim()
  .refine(
    (value) => UTC_INSTANT_PATTERN.test(value) && !Number.isNaN(new Date(value).getTime()),
    "dashboard.commerce.validation.dateInvalid",
  )
  .transform((value) => new Date(value).toISOString());

const selectorList = z
  .array(z.string().trim().min(1, "dashboard.validation.required"))
  .max(MAX_SELECTOR_IDS, "dashboard.commerce.validation.tooManyIds")
  .default([])
  .transform((ids) => [...new Set(ids)]);

export const merchantSelectorShape = {
  productIds: selectorList,
  productPackageIds: selectorList,
  categoryIds: selectorList,
  subcategoryIds: selectorList,
  excludeProductIds: selectorList,
  excludeProductPackageIds: selectorList,
  excludeCategoryIds: selectorList,
  excludeSubcategoryIds: selectorList,
};

export const INCLUDE_SELECTOR_FIELDS = [
  "productIds",
  "productPackageIds",
  "categoryIds",
  "subcategoryIds",
] as const;

export const SELECTOR_FIELDS = [
  ...INCLUDE_SELECTOR_FIELDS,
  "excludeProductIds",
  "excludeProductPackageIds",
  "excludeCategoryIds",
  "excludeSubcategoryIds",
] as const;

export type TSelectorField = (typeof SELECTOR_FIELDS)[number];
