import { z } from "zod";
import { PRODUCT_ID_PATTERN } from "./adminProductForm";

const CATEGORY_NAME_MAX = 200;
const CATEGORY_SLUG_MAX = 200;
const CATEGORY_DESCRIPTION_MAX = 4000;
const CATEGORY_IMAGE_URL_MAX = 2000;

export const adminCategoryIdSchema = z
  .string()
  .trim()
  .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat");

export const adminCategoryQuerySchema = z
  .object({
    q: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(200, "dashboard.validation.tooLong")
      .optional(),
    isActive: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sortBy: z
      .enum([
        "id",
        "nameAr",
        "nameEn",
        "slug",
        "descriptionAr",
        "descriptionEn",
        "imageUrl",
        "sortOrder",
        "isActive",
        "createdAt",
        "updatedAt",
      ])
      .default("sortOrder"),
    sortOrder: z.enum(["asc", "desc"]).default("asc"),
  })
  .strict();

export const adminCategoryRowSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat"),
  nameAr: z
    .string()
    .trim()
    .min(1, "dashboard.validation.required")
    .max(CATEGORY_NAME_MAX, "dashboard.validation.tooLong"),
  nameEn: z
    .string()
    .trim()
    .max(CATEGORY_NAME_MAX, "dashboard.validation.tooLong")
    .nullable(),
  slug: z
    .string()
    .trim()
    .min(1, "dashboard.validation.required")
    .max(CATEGORY_SLUG_MAX, "dashboard.validation.tooLong"),
  descriptionAr: z
    .string()
    .trim()
    .max(CATEGORY_DESCRIPTION_MAX, "dashboard.validation.tooLong")
    .nullable(),
  descriptionEn: z
    .string()
    .trim()
    .max(CATEGORY_DESCRIPTION_MAX, "dashboard.validation.tooLong")
    .nullable(),
  imageUrl: z
    .string()
    .trim()
    .max(CATEGORY_IMAGE_URL_MAX, "dashboard.validation.tooLong")
    .nullable(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const adminCategoryListSchema = z.array(adminCategoryRowSchema);

export type TAdminCategoryQueryForm = z.infer<typeof adminCategoryQuerySchema>;
