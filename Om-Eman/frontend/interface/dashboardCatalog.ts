import type { IAdminSubcategory } from "./dashboard";
import type { IAdminCategory } from "./dashboardPackage";

export type TAdminCatalogSortOrder = "asc" | "desc";

export interface IAdminSubcategoryListArgs {
  q?: string;
  categoryId?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: TAdminCatalogSortOrder;
}

export interface IAdminCategoryCreatePayload {
  nameAr: string;
  nameEn?: string | null;
  slug: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  imageUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface IAdminCategoryUpdatePayload {
  nameAr?: string;
  nameEn?: string | null;
  slug?: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  imageUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface IAdminSubcategoryCreatePayload {
  categoryId: string;
  nameAr: string;
  nameEn?: string | null;
  slug: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  imageUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface IAdminSubcategoryUpdatePayload {
  categoryId?: string;
  nameAr?: string;
  nameEn?: string | null;
  slug?: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  imageUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface IAdminCatalogTree {
  categories: IAdminCategory[];
  subcategories: IAdminSubcategory[];
}

export interface ICreateCategoryRequest {
  body: IAdminCategoryCreatePayload;
}

export interface IUpdateCategoryRequest {
  id: string;
  body: IAdminCategoryUpdatePayload;
}

export interface ICreateSubcategoryRequest {
  body: IAdminSubcategoryCreatePayload;
}

export interface IUpdateSubcategoryRequest {
  id: string;
  body: IAdminSubcategoryUpdatePayload;
}
