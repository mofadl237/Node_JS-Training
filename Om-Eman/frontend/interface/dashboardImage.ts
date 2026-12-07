export type TAdminImageSortOrder = "asc" | "desc";
export type TAdminImageSortBy =
  | "id"
  | "productId"
  | "url"
  | "altAr"
  | "altEn"
  | "sortOrder"
  | "isPrimary"
  | "createdAt"
  | "updatedAt";

export interface IAdminProductImage {
  id: string;
  productId: string;
  url: string;
  altAr: string | null;
  altEn: string | null;
  sortOrder: number;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IAdminProductImageListArgs {
  q?: string;
  productId?: string;
  page?: number;
  limit?: number;
  sortBy?: TAdminImageSortBy;
  sortOrder?: TAdminImageSortOrder;
}

export interface IAdminProductImagesResult {
  items: IAdminProductImage[];
  total: number;
  isTruncated: boolean;
}

export interface IAdminProductImageCreatePayload {
  productId: string;
  url: string;
  altAr?: string | null;
  altEn?: string | null;
  sortOrder?: number;
  isPrimary?: boolean;
}

export interface IAdminProductImageUpdatePayload {
  url?: string;
  altAr?: string | null;
  altEn?: string | null;
  sortOrder?: number;
  isPrimary?: boolean;
}

export interface IProductImageByIdArgs {
  id: string;
}

export interface ICreateProductImageRequest {
  body: IAdminProductImageCreatePayload;
}

export interface IUpdateProductImageRequest {
  id: string;
  body: IAdminProductImageUpdatePayload;
}
