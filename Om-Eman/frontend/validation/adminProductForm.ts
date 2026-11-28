import { z } from "zod";

const optionalNullableText = z.string().trim().min(1, "must not be empty").optional().nullable();

export const productFormSchema = z
  .object({
    primarySubcategoryId: z.string().trim().min(1, "must not be empty"),
    nameAr: z.string().trim().min(1, "must not be empty"),
    nameEn: optionalNullableText,
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be lowercase letters, numbers and hyphens only"),
    descriptionAr: optionalNullableText,
    descriptionEn: optionalNullableText,
    productType: z.enum(["FINISHED", "PREDEFINED_BUNDLE"]).optional(),
    status: z.enum(["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"]).optional(),
    brand: optionalNullableText,
    isFeatured: z.boolean().optional(),
  })
  .strict();

export const productUpdateFormSchema = productFormSchema.partial().strict();

export type TProductForm = z.infer<typeof productFormSchema>;
export type TProductUpdateForm = z.infer<typeof productUpdateFormSchema>;
