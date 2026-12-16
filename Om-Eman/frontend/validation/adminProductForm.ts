import { z } from "zod";

export const PRODUCT_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;
export const PRODUCT_NAME_MAX = 200;
export const PRODUCT_SLUG_MAX = 200;
export const PRODUCT_BRAND_MAX = 120;
export const PRODUCT_DESCRIPTION_MAX = 4000;
export const PRODUCT_SEARCH_MAX = 2000;

const optionalNullableText = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "dashboard.validation.required")
    .max(max, "dashboard.validation.tooLong")
    .optional()
    .nullable();

export const productFormSchema = z
  .object({
    primarySubcategoryId: z
      .string()
      .trim()
      .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat"),
    categoryIds: z
      .array(z.string().trim().regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat"))
      .min(1, "dashboard.validation.required"),
    nameAr: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(PRODUCT_NAME_MAX, "dashboard.validation.tooLong"),
    nameEn: optionalNullableText(PRODUCT_NAME_MAX),
    slug: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(PRODUCT_SLUG_MAX, "dashboard.validation.tooLong")
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "dashboard.validation.slugFormat"),
    descriptionAr: optionalNullableText(PRODUCT_DESCRIPTION_MAX),
    descriptionEn: optionalNullableText(PRODUCT_DESCRIPTION_MAX),
    productType: z.enum(["FINISHED", "PREDEFINED_BUNDLE"]).optional(),
    status: z.enum(["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"]).optional(),
    brand: optionalNullableText(PRODUCT_BRAND_MAX),
    isFeatured: z.boolean().optional(),
  })
  .strict();

export const productCreatePayloadSchema = productFormSchema.omit({ status: true });

export const productUpdateFormSchema = productFormSchema
  .omit({ productType: true, status: true })
  .partial()
  .strict();

export type TProductForm = z.infer<typeof productFormSchema>;
export type TProductCreatePayload = z.infer<typeof productCreatePayloadSchema>;
export type TProductUpdateForm = z.infer<typeof productUpdateFormSchema>;
