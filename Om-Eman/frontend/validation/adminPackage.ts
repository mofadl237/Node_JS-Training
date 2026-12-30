import { z } from "zod";
import {
  PACKAGE_BARCODE_MAX,
  PACKAGE_NAME_MAX,
  PACKAGE_SKU_MAX,
  ADMIN_PACKAGE_SORT_BY_VALUES,
} from "./adminPackageForm";
import { PRODUCT_ID_PATTERN } from "./adminProductForm";

const decimalStringSchema = z.string().regex(/^\d{1,14}(?:\.\d{1,4})?$/);
const nullableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, "dashboard.validation.tooLong")
    .nullable();

export const adminPackageIdSchema = z
  .string()
  .trim()
  .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat");

export const adminPackageQuerySchema = z
  .object({
    q: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(200, "dashboard.validation.tooLong")
      .optional(),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sortBy: z.enum(ADMIN_PACKAGE_SORT_BY_VALUES).default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict();

export const adminPackageRowSchema = z.object({
  bundleSlot: z.number().int().optional(),
  id: adminPackageIdSchema,
  productId: adminPackageIdSchema,
  sku: z
    .string()
    .trim()
    .min(1, "dashboard.validation.required")
    .max(PACKAGE_SKU_MAX, "dashboard.validation.tooLong"),
  barcode: nullableText(PACKAGE_BARCODE_MAX),
  nameAr: nullableText(PACKAGE_NAME_MAX),
  nameEn: nullableText(PACKAGE_NAME_MAX),
  sizeValue: decimalStringSchema,
  sizeUnit: z.enum(["G", "KG", "ML", "L", "PIECE", "PACK", "OTHER"]),
  sellingPrice: decimalStringSchema,
  costPrice: decimalStringSchema.nullish(),
  compareAtPrice: decimalStringSchema.nullable(),
  saleEndsAt: z.string().datetime().nullable(),
  stockStatus: z.enum(["IN_STOCK", "OUT_OF_STOCK"]),
  isActive: z.boolean(),
  isPublished: z.boolean(),
  sortOrder: z.number().int().nonnegative(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const adminPackageListSchema = z.array(adminPackageRowSchema);

export type TAdminPackageQueryForm = z.infer<typeof adminPackageQuerySchema>;
