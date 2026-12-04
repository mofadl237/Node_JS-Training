import { z } from "zod";

export const PACKAGE_SKU_MAX = 64;
export const PACKAGE_BARCODE_MAX = 64;
export const PACKAGE_NAME_MAX = 200;
export const POSITIVE_DECIMAL_STRING_PATTERN = /^(?!0+(?:\.0+)?$)\d{1,14}(?:\.\d{1,4})?$/;
export const PACKAGE_SKU_PATTERN = /^[A-Z0-9-]+$/;

export const positiveDecimalSchema = z
  .string()
  .trim()
  .regex(POSITIVE_DECIMAL_STRING_PATTERN, "dashboard.validation.decimalFormat");

export const skuSchema = z
  .string()
  .trim()
  .min(1, "dashboard.validation.required")
  .max(PACKAGE_SKU_MAX, "dashboard.validation.tooLong")
  .regex(PACKAGE_SKU_PATTERN, "dashboard.validation.skuFormat");

export const barcodeSchema = z
  .string()
  .trim()
  .min(1, "dashboard.validation.required")
  .max(PACKAGE_BARCODE_MAX, "dashboard.validation.tooLong");

export const nullableNameSchema = z
  .string()
  .trim()
  .min(1, "dashboard.validation.required")
  .max(PACKAGE_NAME_MAX, "dashboard.validation.tooLong")
  .nullable();

export const sizeUnitSchema = z.enum(["G", "KG", "ML", "L", "PIECE", "PACK", "OTHER"]);
export const stockStatusSchema = z.enum(["IN_STOCK", "OUT_OF_STOCK"]);
