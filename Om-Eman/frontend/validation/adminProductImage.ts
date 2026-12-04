import { z } from "zod";
import { PRODUCT_ID_PATTERN } from "./adminProductForm";

export const adminProductImageRowSchema = z.object({
  id: z.string().trim().min(1),
  productId: z.string().trim().regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat"),
  url: z.string().trim().min(1).max(2000),
  altAr: z.string().trim().max(2000).nullable(),
  altEn: z.string().trim().max(2000).nullable(),
  sortOrder: z.number().int(),
  isPrimary: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const adminProductImageListSchema = z.array(adminProductImageRowSchema);
