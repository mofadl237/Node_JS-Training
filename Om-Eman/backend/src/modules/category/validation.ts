import { z } from "zod";
import { cloudinaryUrlSchemaOptional } from "../../shared/cloudinary-url.js";

export const createCategorySchema = z.object({
  nameAr: z.string().trim().min(1, "must not be empty"),
  nameEn: z.string().trim().min(1, "must not be empty").optional().nullable(),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be lowercase letters, numbers and hyphens only"),
  descriptionAr: z.string().trim().min(1, "must not be empty").optional().nullable(),
  descriptionEn: z.string().trim().min(1, "must not be empty").optional().nullable(),
  imageUrl: cloudinaryUrlSchemaOptional.optional().nullable(),
  sortOrder: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
});

export const updateCategorySchema = z.object({
  nameAr: z.string().trim().min(1, "must not be empty").optional(),
  nameEn: z.string().trim().min(1, "must not be empty").optional().nullable(),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be lowercase letters, numbers and hyphens only").optional(),
  descriptionAr: z.string().trim().min(1, "must not be empty").optional().nullable(),
  descriptionEn: z.string().trim().min(1, "must not be empty").optional().nullable(),
  imageUrl: cloudinaryUrlSchemaOptional.optional().nullable(),
  sortOrder: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
});

export const categoryIdParamSchema = z.object({
  id: z.string("id is required").trim().min(1, "id is required"),
});

export const listCategoryQuerySchema = z.object({
  q: z.string().trim().min(1).max(200).optional(),
  isActive: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.enum(["id", "nameAr", "nameEn", "slug", "descriptionAr", "descriptionEn", "imageUrl", "sortOrder", "isActive", "createdAt", "updatedAt"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type ICreateCategoryInput = z.infer<typeof createCategorySchema>;
export type IUpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type ICategoryIdParam = z.infer<typeof categoryIdParamSchema>;
export type IListCategoryQuery = z.infer<typeof listCategoryQuerySchema>;
