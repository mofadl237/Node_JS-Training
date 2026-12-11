import { z } from "zod";
import { productStatusValues, productTypeValues } from "./common.js";

export const adminProductListItemSchema = z.object({
  id: z.string(),
  nameAr: z.string(),
  nameEn: z.string().nullable(),
  slug: z.string(),
  productType: z.enum(productTypeValues),
  status: z.enum(productStatusValues),
  brand: z.string().nullable(),
  isFeatured: z.boolean(),
  primaryImage: z
    .object({
      id: z.string(),
      url: z.string(),
      altAr: z.string().nullable(),
      altEn: z.string().nullable(),
    })
    .nullable(),
  minPackagePrice: z.string().nullable(),
  packageCount: z.number().int().nonnegative(),
  subcategory: z.object({
    id: z.string(),
    nameAr: z.string(),
    nameEn: z.string().nullable(),
  }),
});

export type IAdminProductListItem = z.infer<
  typeof adminProductListItemSchema
>;
