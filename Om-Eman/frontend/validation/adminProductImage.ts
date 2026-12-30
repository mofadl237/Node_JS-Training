import { z } from "zod";
import { PRODUCT_ID_PATTERN } from "./adminProductForm";
import { cloudinaryImageUrlSchema } from "./cloudinaryImageUrl";

const IMAGE_ALT_MAX = 200;
const IMAGE_URL_ROW_MAX = 2000;
const IMAGE_SORT_BY = [
  "id",
  "productId",
  "url",
  "altAr",
  "altEn",
  "sortOrder",
  "isPrimary",
  "createdAt",
  "updatedAt",
] as const;

export const adminProductImageIdSchema = z
  .string()
  .trim()
  .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat");

const productIdSchema = z
  .string()
  .trim()
  .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat");

const nullableAltSchema = z
  .string()
  .trim()
  .min(1, "dashboard.validation.required")
  .max(IMAGE_ALT_MAX, "dashboard.validation.tooLong")
  .nullable();

export const adminProductImageRowSchema = z.object({
  id: z.string().trim().min(1),
  productId: productIdSchema,
  url: z.string().trim().min(1).max(IMAGE_URL_ROW_MAX),
  altAr: nullableAltSchema,
  altEn: nullableAltSchema,
  sortOrder: z.number().int(),
  isPrimary: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const adminProductImageListSchema = z.array(adminProductImageRowSchema);
export const imageSyncBody = z.strictObject({ productId: productIdSchema });
export const imageSyncResult = z.object({ removed: z.number().int().nonnegative(), remainingIds: z.array(z.string()).optional() });

export const adminProductImageQuerySchema = z
  .object({
    q: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(200, "dashboard.validation.tooLong")
      .optional(),
    productId: productIdSchema.optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(100),
    sortBy: z.enum(IMAGE_SORT_BY).default("sortOrder"),
    sortOrder: z.enum(["asc", "desc"]).default("asc"),
  })
  .strict();

export const adminProductImageCreateSchema = z
  .object({
    productId: productIdSchema,
    url: cloudinaryImageUrlSchema,
    altAr: nullableAltSchema.optional(),
    altEn: nullableAltSchema.optional(),
    sortOrder: z.coerce.number().int().nonnegative().optional(),
    isPrimary: z.boolean().optional(),
  })
  .strict();

export const adminProductImageUpdateSchema = z
  .object({
    url: cloudinaryImageUrlSchema.optional(),
    altAr: nullableAltSchema.optional(),
    altEn: nullableAltSchema.optional(),
    sortOrder: z.coerce.number().int().nonnegative().optional(),
    isPrimary: z.boolean().optional(),
  })
  .strict();

export const adminProductImageReorderSchema = z
  .object({
    imageIdA: productIdSchema,
    imageIdB: productIdSchema,
  })
  .strict()
  .refine((v) => v.imageIdA !== v.imageIdB, {
    message: "dashboard.validation.invalidValue",
    path: ["imageIdB"],
  });

export type TAdminProductImageQueryForm = z.infer<typeof adminProductImageQuerySchema>;
export type TAdminProductImageCreateForm = z.infer<typeof adminProductImageCreateSchema>;
export type TAdminProductImageUpdateForm = z.infer<typeof adminProductImageUpdateSchema>;
export type TAdminProductImageReorderForm = z.infer<typeof adminProductImageReorderSchema>;
