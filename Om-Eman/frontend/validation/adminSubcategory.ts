import { z } from "zod";
import { PRODUCT_ID_PATTERN } from "./adminProductForm";

export const adminSubcategoryIdSchema = z
  .string()
  .trim()
  .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat");

export const adminSubcategoryQuerySchema = z
  .object({
    q: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(200, "dashboard.validation.tooLong")
      .optional(),
    categoryId: adminSubcategoryIdSchema.optional(),
    isActive: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sortBy: z
      .enum([
        "id",
        "categoryId",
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

export const adminSubcategorySchema = z.object({
  id: z.string().trim().min(1),
  categoryId: z.string().trim().min(1),
  nameAr: z.string().trim().min(1),
  nameEn: z.string().nullable(),
  slug: z.string().trim().min(1),
  descriptionAr: z.string().nullable(),
  descriptionEn: z.string().nullable(),
  imageUrl: z.string().nullable(),
  sortOrder: z.number(),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const adminSubcategoryListSchema = z.array(adminSubcategorySchema);

export type TAdminSubcategory = z.infer<typeof adminSubcategorySchema>;
