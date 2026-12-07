import { z } from "zod";
import {
  CATALOG_DESCRIPTION_MAX,
  catalogNameSchema,
  catalogNullableTextSchema,
  catalogSlugSchema,
} from "./catalogFormFields";
import { nullableCloudinaryImageUrlSchema } from "./cloudinaryImageUrl";

const categoryFields = {
  nameAr: catalogNameSchema,
  nameEn: catalogNullableTextSchema(200).optional(),
  slug: catalogSlugSchema,
  descriptionAr: catalogNullableTextSchema(CATALOG_DESCRIPTION_MAX).optional(),
  descriptionEn: catalogNullableTextSchema(CATALOG_DESCRIPTION_MAX).optional(),
  imageUrl: nullableCloudinaryImageUrlSchema.optional(),
  sortOrder: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
};

export const adminCategoryCreateSchema = z.object(categoryFields).strict();

export const adminCategoryUpdateSchema = z
  .object({
    ...categoryFields,
    nameAr: catalogNameSchema.optional(),
    slug: catalogSlugSchema.optional(),
  })
  .strict();

export type TAdminCategoryCreateForm = z.infer<typeof adminCategoryCreateSchema>;
export type TAdminCategoryUpdateForm = z.infer<typeof adminCategoryUpdateSchema>;
