export type TPackageSizeUnit = "G" | "KG" | "ML" | "L" | "PIECE" | "PACK" | "OTHER";
export type TPackageStockStatus = "IN_STOCK" | "OUT_OF_STOCK";
export type TPackageSortOrder = "asc" | "desc";

export interface IAdminPackageRow {
  bundleSlot?: number;
  id: string;
  productId: string;
  sku: string;
  barcode: string | null;
  nameAr: string | null;
  nameEn: string | null;
  sizeValue: string;
  sizeUnit: TPackageSizeUnit;
  sellingPrice: string;
  costPrice?: string | null;
  compareAtPrice: string | null;
  saleEndsAt: string | null;
  stockStatus: TPackageStockStatus;
  isActive: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface IAdminCategory {
  id: string;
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

export interface IAdminProductPackagesResult {
  items: IAdminPackageRow[];
  total: number;
  isTruncated: boolean;
}

export interface IAdminPackageListArgs {
  q?: string;
  limit?: number;
  sortBy?: string;
  sortOrder?: TPackageSortOrder;
}

export interface IAdminCategoryListArgs {
  q?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: TPackageSortOrder;
}

export interface IPackageByIdArgs {
  id: string;
}

export interface ICreatePackagePayload {
  productId: string;
  sku: string;
  barcode?: string | null;
  nameAr?: string | null;
  nameEn?: string | null;
  sizeValue: string;
  sizeUnit: TPackageSizeUnit;
  sellingPrice: string;
  costPrice?: string | null;
  compareAtPrice?: string | null;
  saleEndsAt?: string | null;
  stockStatus: TPackageStockStatus;
  isActive: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface IUpdatePackagePayload {
  sku: string;
  barcode?: string | null;
  nameAr?: string | null;
  nameEn?: string | null;
  sizeValue: string;
  sizeUnit: TPackageSizeUnit;
  sellingPrice: string;
  costPrice?: string | null;
  compareAtPrice: string | null;
  saleEndsAt: string | null;
  stockStatus: TPackageStockStatus;
  isActive: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export type TPackageQuickActionBody =
  | { stockStatus: TPackageStockStatus }
  | { isActive: boolean; isPublished: boolean };

export interface ICreatePackageRequest {
  body: ICreatePackagePayload;
}

export interface IUpdatePackageRequest {
  id: string;
  body: IUpdatePackagePayload;
}

export interface IPackageQuickActionRequest {
  id: string;
  body: TPackageQuickActionBody;
}
