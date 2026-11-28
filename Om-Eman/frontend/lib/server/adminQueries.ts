import "server-only";
import type { IAdminSubcategory, IProductRow } from "@/interface";
import { buildAdminProductsPath, type TAdminProductsQuery } from "@/lib/adminProductsQuery";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import {
  adminPaginationMetaSchema,
  adminProductIdSchema,
  adminProductListSchema,
  adminProductRowSchema,
} from "@/validation/adminProduct";
import { adminSubcategoryListSchema } from "@/validation/adminSubcategory";

export const getAdminProducts = (
  query: TAdminProductsQuery,
): Promise<TAdminResult<IProductRow[]>> =>
  adminFetch<IProductRow[]>(
    buildAdminProductsPath(query),
    adminProductListSchema,
    adminPaginationMetaSchema,
  );

export const getAdminSubcategories = (): Promise<TAdminResult<IAdminSubcategory[]>> =>
  adminFetch<IAdminSubcategory[]>(
    "subcategories?limit=100&sortBy=nameAr&sortOrder=asc",
    adminSubcategoryListSchema,
  );

export const getAdminProduct = (id: string): Promise<TAdminResult<IProductRow>> => {
  const parsed = adminProductIdSchema.safeParse(id);
  if (!parsed.success) {
    return Promise.resolve({
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
      unauthenticated: false,
    });
  }
  return adminFetch<IProductRow>(
    `products/${encodeURIComponent(parsed.data)}`,
    adminProductRowSchema,
  );
};
