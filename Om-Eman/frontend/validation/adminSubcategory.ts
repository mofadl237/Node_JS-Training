import { z } from "zod";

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
