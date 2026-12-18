import { z } from "zod";
import { PRODUCT_ID_PATTERN } from "./adminProductForm";
import {
  barcodeSchema,
  nullableNameSchema,
  positiveDecimalSchema,
  sizeUnitSchema,
  skuSchema,
  stockStatusSchema,
} from "./adminPackageFormFields";
import { validatePriceOrder } from "./adminPackagePriceOrder";

export {
  PACKAGE_BARCODE_MAX,
  PACKAGE_NAME_MAX,
  PACKAGE_SKU_MAX,
  PACKAGE_SKU_PATTERN,
  POSITIVE_DECIMAL_STRING_PATTERN,
} from "./adminPackageFormFields";

export const ADMIN_PACKAGE_SORT_BY_VALUES = [
  "id",
  "productId",
  "sku",
  "barcode",
  "nameAr",
  "nameEn",
  "sizeValue",
  "sizeUnit",
  "sellingPrice",
  "compareAtPrice",
  "saleEndsAt",
  "stockStatus",
  "isActive",
  "isPublished",
  "sortOrder",
  "createdAt",
  "updatedAt",
] as const;

export type TAdminPackageSortBy = (typeof ADMIN_PACKAGE_SORT_BY_VALUES)[number];

const costPrice = z.string().trim().regex(/^\d{1,14}(?:\.\d{1,4})?$/, "dashboard.validation.decimalFormat").nullish();

export const packageFormSchema = z
  .object({
    productId: z
      .string()
      .trim()
      .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat"),
    sku: skuSchema,
    barcode: barcodeSchema.optional().nullable(),
    nameAr: nullableNameSchema.optional().nullable(),
    nameEn: nullableNameSchema.optional().nullable(),
    sizeValue: positiveDecimalSchema,
    sizeUnit: sizeUnitSchema,
    sellingPrice: positiveDecimalSchema,
    costPrice,
    compareAtPrice: positiveDecimalSchema.optional().nullable(),
    saleEndsAt: z.string().datetime().optional().nullable(),
    stockStatus: stockStatusSchema,
    isActive: z.boolean(),
    isPublished: z.boolean(),
    sortOrder: z.number().int().nonnegative(),
  })
  .strict()
  .superRefine(validatePriceOrder);

export const packageCreatePayloadSchema = packageFormSchema;

export const packageUpdateFormSchema = z
  .object({
    sku: skuSchema,
    barcode: barcodeSchema.optional().nullable(),
    nameAr: nullableNameSchema.optional().nullable(),
    nameEn: nullableNameSchema.optional().nullable(),
    sizeValue: positiveDecimalSchema,
    sizeUnit: sizeUnitSchema,
    sellingPrice: positiveDecimalSchema,
    costPrice,
    compareAtPrice: positiveDecimalSchema.nullable(),
    saleEndsAt: z.string().datetime().nullable(),
    stockStatus: stockStatusSchema,
    isActive: z.boolean(),
    isPublished: z.boolean(),
    sortOrder: z.number().int().nonnegative(),
  })
  .strict()
  .superRefine(validatePriceOrder);

export const packageStockQuickActionSchema = z
  .object({
    stockStatus: stockStatusSchema,
  })
  .strict();

export const packageVisibilityQuickActionSchema = z
  .object({
    isActive: z.boolean(),
    isPublished: z.boolean(),
  })
  .strict();

export const packageQuickActionSchema = z.union([
  packageStockQuickActionSchema,
  packageVisibilityQuickActionSchema,
]);

export const packageUpdateBodySchema = z.union([
  packageUpdateFormSchema,
  packageQuickActionSchema,
]);

export type TPackageForm = z.infer<typeof packageFormSchema>;
export type TPackageCreatePayload = z.infer<typeof packageCreatePayloadSchema>;
export type TPackageUpdateForm = z.infer<typeof packageUpdateFormSchema>;
export type TPackageQuickAction = z.infer<typeof packageQuickActionSchema>;
export type TPackageUpdateBody = z.infer<typeof packageUpdateBodySchema>;
