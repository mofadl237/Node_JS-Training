import { z } from "zod";
import { PRODUCT_ID_PATTERN } from "./adminProductForm";
import {
  CATALOG_DESCRIPTION_MAX,
  catalogNameSchema,
  catalogNullableTextSchema,
  catalogSlugSchema,
} from "./catalogFormFields";
import { nullableCloudinaryImageUrlSchema } from "./cloudinaryImageUrl";

const categoryIdSchema = z
  .string()
  .trim()
  .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat");

const subcategoryFields = {
  categoryId: categoryIdSchema,
  nameAr: catalogNameSchema,
  nameEn: catalogNullableTextSchema(200).optional(),
  slug: catalogSlugSchema,
  descriptionAr: catalogNullableTextSchema(CATALOG_DESCRIPTION_MAX).optional(),
  descriptionEn: catalogNullableTextSchema(CATALOG_DESCRIPTION_MAX).optional(),
  imageUrl: nullableCloudinaryImageUrlSchema.optional(),
  sortOrder: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
};

export const adminSubcategoryCreateSchema = z.object(subcategoryFields).strict();

export const adminSubcategoryUpdateSchema = z
  .object({
    ...subcategoryFields,
    categoryId: categoryIdSchema.optional(),
    nameAr: catalogNameSchema.optional(),
    slug: catalogSlugSchema.optional(),
  })
  .strict();

export type TAdminSubcategoryCreateForm = z.infer<typeof adminSubcategoryCreateSchema>;
export type TAdminSubcategoryUpdateForm = z.infer<typeof adminSubcategoryUpdateSchema>;
