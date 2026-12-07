import "server-only";
import type { IAdminCatalogTree, IAdminCategory, IAdminSubcategory } from "@/interface";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import { adminPaginationMetaSchema } from "@/validation/adminProduct";
import { adminCategoryListSchema } from "@/validation/adminCategory";
import { adminSubcategoryListSchema } from "@/validation/adminSubcategory";

export const getAdminCategoryTree = async (): Promise<TAdminResult<IAdminCatalogTree>> => {
  const categories = await adminFetch<IAdminCategory[]>(
    "categories?limit=100&sortBy=sortOrder&sortOrder=asc",
    adminCategoryListSchema,
    adminPaginationMetaSchema,
  );
  if (!categories.ok) return categories;

  const subcategories = await adminFetch<IAdminSubcategory[]>(
    "subcategories?limit=100&sortBy=sortOrder&sortOrder=asc",
    adminSubcategoryListSchema,
    adminPaginationMetaSchema,
  );
  if (!subcategories.ok) return subcategories;

  return {
    ok: true,
    data: {
      categories: categories.data,
      subcategories: subcategories.data,
    },
  };
};
