import "server-only";
import type {
  IAdminCategory,
  IAdminProductPackagesResult,
  IAdminSubcategory,
  IProductRow,
} from "@/interface";
import { buildAdminProductsPath, type TAdminProductsQuery } from "@/lib/adminProductsQuery";
import { getAdminProductImages } from "@/lib/server/adminImageQueries";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import {
  adminPaginationMetaSchema,
  adminProductIdSchema,
  adminProductListSchema,
  adminProductRowSchema,
} from "@/validation/adminProduct";
import { adminCategoryListSchema } from "@/validation/adminCategory";
import { adminPackageListSchema } from "@/validation/adminPackage";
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

export const getAdminProductPackages = async (
  productId: string,
): Promise<TAdminResult<IAdminProductPackagesResult>> => {
  const parsed = adminProductIdSchema.safeParse(productId);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
      unauthenticated: false,
    };
  }

  const query = new URLSearchParams({
    q: parsed.data,
    limit: "100",
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const result = await adminFetch(
    `product-packages?${query.toString()}`,
    adminPackageListSchema,
    adminPaginationMetaSchema,
  );
  if (!result.ok) return result;

  const items = result.data.filter((item) => item.productId === parsed.data);
  const total = result.meta?.total ?? items.length;
  return {
    ok: true,
    data: { items, total, isTruncated: items.length < total },
  };
};

export const getAdminProductHasImage = async (
  productId: string,
): Promise<TAdminResult<boolean>> => {
  const result = await getAdminProductImages(productId);
  if (!result.ok) return result;
  return { ok: true, data: result.data.items.length > 0 };
};

export const getAdminCategories = async (): Promise<TAdminResult<IAdminCategory[]>> => {
  const categories: IAdminCategory[] = [];
  let page = 1;

  while (true) {
    const result = await adminFetch(
      `categories?page=${page}&limit=100&sortBy=nameAr&sortOrder=asc`,
      adminCategoryListSchema,
      adminPaginationMetaSchema,
    );
    if (!result.ok) return result;

    categories.push(...result.data);
    if (!result.meta?.hasNextPage) return { ok: true, data: categories };
    page += 1;
  }
};
