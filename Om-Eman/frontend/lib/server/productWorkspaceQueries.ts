import "server-only";
import type { IProductWorkspaceFailure, TProductWorkspaceResult } from "@/interface";
import {
  getAdminCategories,
  getAdminProduct,
  getAdminProductHasImage,
  getAdminProductPackages,
  getAdminSubcategories,
} from "./adminQueries";

export const loadProductWorkspace = async (
  productId: string,
): Promise<TProductWorkspaceResult> => {
  const [product, packages, subcategories, categories, images] = await Promise.all([
    getAdminProduct(productId),
    getAdminProductPackages(productId),
    getAdminSubcategories(),
    getAdminCategories(),
    getAdminProductHasImage(productId),
  ]);

  const failure = (result: IProductWorkspaceFailure): IProductWorkspaceFailure => result;

  if (!product.ok) return failure(product);
  if (!packages.ok) return failure(packages);
  if (!subcategories.ok) return failure(subcategories);
  if (!categories.ok) return failure(categories);
  if (!images.ok) return failure(images);

  return {
    ok: true,
    data: {
      product: product.data,
      packages: packages.data.items,
      packagesTruncated: packages.data.isTruncated,
      subcategories: subcategories.data,
      categories: categories.data,
      hasImage: images.data,
    },
  };
};
