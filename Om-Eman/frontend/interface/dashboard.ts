import type { LucideIcon } from "lucide-react";
import type { Ref } from "react";

export type TAdminProxyMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type TEmployeeRole = "OWNER" | "ADMIN" | "STAFF";
export type TProductStatus = "DRAFT" | "ACTIVE" | "INACTIVE" | "ARCHIVED";
export type TProductType = "FINISHED" | "PREDEFINED_BUNDLE";
export type TProductStatusAction = "archive" | "restore" | "activate";

export interface IDashboardNavLink {
  id: string;
  href: string;
  labelKey: string;
  icon: LucideIcon;
  roles: readonly TEmployeeRole[];
  isAvailable: boolean;
}

export interface ISheetTriggerProps {
  ref: Ref<HTMLButtonElement>;
  onClick: () => void;
  "aria-expanded": boolean;
  "aria-controls"?: string;
}

export interface IEmployee {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: TEmployeeRole;
}

export interface IAdminLoginPayload {
  email: string;
  password: string;
}

export interface IAdminLoginResult {
  employee: IEmployee;
}

export interface IAdminLoginBackendResult extends IAdminLoginResult {
  token: string;
}

export interface IAdminListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface IProductRow {
  id: string;
  primarySubcategoryId: string;
  categoryIds: string[];
  nameAr: string;
  nameEn: string | null;
  slug: string;
  descriptionAr: string | null;
  descriptionEn: string | null;
  productType: TProductType;
  status: TProductStatus;
  brand: string | null;
  searchNameArNormalized: string | null;
  searchNameEnNormalized: string | null;
  searchKeywords: string | null;
  searchText: string | null;
  isFeatured: boolean;
  publishedAt: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IAdminSubcategory {
  id: string;
  categoryId: string;
  nameAr: string;
  nameEn: string | null;
  slug: string;
  descriptionAr: string | null;
  descriptionEn: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ICreateProductPayload {
  primarySubcategoryId: string;
  categoryIds: string[];
  nameAr: string;
  nameEn?: string | null;
  slug: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  productType?: TProductType;
  status?: TProductStatus;
  brand?: string | null;
  isFeatured?: boolean;
}

export interface IUpdateProductPayload {
  primarySubcategoryId?: string;
  categoryIds?: string[];
  nameAr?: string;
  nameEn?: string | null;
  slug?: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  productType?: TProductType;
  status?: TProductStatus;
  brand?: string | null;
  isFeatured?: boolean;
}

export interface IProductByIdArgs {
  id: string;
}

export interface IUpdateProductRequest {
  id: string;
  body: IUpdateProductPayload;
}

export interface IProductStatusChangeBody {
  status: Extract<TProductStatus, "ACTIVE" | "INACTIVE" | "ARCHIVED">;
  publishedAt?: string | null;
  archivedAt?: string | null;
}

export interface IProductStatusChangeRequest {
  id: string;
  body: IProductStatusChangeBody;
}

export interface IAdminProxyTarget {
  path: string;
  method: TAdminProxyMethod;
  body?: unknown;
}
