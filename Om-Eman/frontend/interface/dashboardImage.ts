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
