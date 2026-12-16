import { z } from "zod";
import {
  PRODUCT_BRAND_MAX,
  PRODUCT_DESCRIPTION_MAX,
  PRODUCT_ID_PATTERN,
  PRODUCT_NAME_MAX,
  PRODUCT_SEARCH_MAX,
  PRODUCT_SLUG_MAX,
} from "./adminProductForm";

export const ADMIN_PRODUCT_SORT_BY_VALUES = [
  "id",
  "primarySubcategoryId",
  "nameAr",
  "nameEn",
  "slug",
  "descriptionAr",
  "descriptionEn",
  "productType",
  "status",
  "brand",
  "searchNameArNormalized",
  "searchNameEnNormalized",
  "searchKeywords",
  "searchText",
  "isFeatured",
  "publishedAt",
  "archivedAt",
  "createdAt",
  "updatedAt",
] as const;

export type TAdminProductSortBy = (typeof ADMIN_PRODUCT_SORT_BY_VALUES)[number];

export const adminProductIdSchema = z
  .string()
  .trim()
  .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat");

export const adminProductQuerySchema = z
  .object({
    q: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(PRODUCT_NAME_MAX, "dashboard.validation.tooLong")
      .optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sortBy: z.enum(ADMIN_PRODUCT_SORT_BY_VALUES).default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict();

export const adminPaginationMetaSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
});

const nullableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, "dashboard.validation.tooLong")
    .nullable();

export const adminProductRowSchema = z.object({
  id: z.string().trim().regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat"),
  primarySubcategoryId: z
    .string()
    .trim()
    .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat"),
  categoryIds: z.array(
    z.string().trim().regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat"),
  ),
  nameAr: z
    .string()
    .trim()
    .min(1, "dashboard.validation.required")
    .max(PRODUCT_NAME_MAX, "dashboard.validation.tooLong"),
  nameEn: nullableText(PRODUCT_NAME_MAX),
  slug: z
    .string()
    .trim()
    .min(1, "dashboard.validation.required")
    .max(PRODUCT_SLUG_MAX, "dashboard.validation.tooLong"),
  descriptionAr: nullableText(PRODUCT_DESCRIPTION_MAX),
  descriptionEn: nullableText(PRODUCT_DESCRIPTION_MAX),
  productType: z.enum(["FINISHED", "PREDEFINED_BUNDLE"]),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"]),
  brand: nullableText(PRODUCT_BRAND_MAX),
  searchNameArNormalized: nullableText(PRODUCT_SEARCH_MAX),
  searchNameEnNormalized: nullableText(PRODUCT_SEARCH_MAX),
  searchKeywords: nullableText(PRODUCT_SEARCH_MAX),
  searchText: nullableText(PRODUCT_SEARCH_MAX * 4),
  isFeatured: z.boolean(),
  publishedAt: z.string().datetime().nullable(),
  archivedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const adminProductListSchema = z.array(adminProductRowSchema);

export type TAdminProductQueryForm = z.infer<typeof adminProductQuerySchema>;
