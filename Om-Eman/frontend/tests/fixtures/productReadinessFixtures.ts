import type {
  IAdminCategory,
  IAdminPackageRow,
  IAdminSubcategory,
  IProductRow,
} from "@/interface";
import { buildProductReadiness } from "@/lib/productReadiness";

export const product = (overrides: Partial<IProductRow> = {}): IProductRow => ({
  id: "prod-123",
  primarySubcategoryId: "sub-123",
  categoryIds: ["cat-123"],
  nameAr: "منتج",
  nameEn: "Product",
  slug: "product",
  descriptionAr: null,
  descriptionEn: null,
  productType: "FINISHED",
  status: "ACTIVE",
  brand: null,
  searchNameArNormalized: null,
  searchNameEnNormalized: null,
  searchKeywords: null,
  searchText: null,
  isFeatured: false,
  publishedAt: "2025-01-01T00:00:00.000Z",
  archivedAt: null,
  createdAt: "2025-01-01T00:00:00.000Z",
  updatedAt: "2025-01-01T00:00:00.000Z",
  ...overrides,
});

export const packageRow = (
  overrides: Partial<IAdminPackageRow> = {},
): IAdminPackageRow => ({
  id: "pkg-123",
  productId: "prod-123",
  sku: "SKU-1",
  barcode: null,
  nameAr: null,
  nameEn: null,
  sizeValue: "100",
  sizeUnit: "G",
  sellingPrice: "120.00",
  compareAtPrice: "150.00",
  saleEndsAt: null,
  stockStatus: "IN_STOCK",
  isActive: true,
  isPublished: true,
  sortOrder: 0,
  createdAt: "2025-01-01T00:00:00.000Z",
  updatedAt: "2025-01-01T00:00:00.000Z",
  ...overrides,
});

export const subcategory = (
  overrides: Partial<IAdminSubcategory> = {},
): IAdminSubcategory => ({
  id: "sub-123",
  categoryId: "cat-123",
  nameAr: "قسم فرعي",
  nameEn: "Subcategory",
  slug: "subcategory",
  descriptionAr: null,
  descriptionEn: null,
  imageUrl: null,
  sortOrder: 0,
  isActive: true,
  createdAt: "2025-01-01T00:00:00.000Z",
  updatedAt: "2025-01-01T00:00:00.000Z",
  ...overrides,
});

export const category = (overrides: Partial<IAdminCategory> = {}): IAdminCategory => ({
  id: "cat-123",
  nameAr: "قسم",
  nameEn: "Category",
  slug: "category",
  descriptionAr: null,
  descriptionEn: null,
  imageUrl: null,
  sortOrder: 0,
  isActive: true,
  createdAt: "2025-01-01T00:00:00.000Z",
  updatedAt: "2025-01-01T00:00:00.000Z",
  ...overrides,
});

export const now = new Date("2026-01-01T00:00:00.000Z");

export const buildReadiness = (overrides: {
  product?: Partial<IProductRow>;
  packages?: IAdminPackageRow[];
  subcategory?: Partial<IAdminSubcategory>;
  category?: Partial<IAdminCategory>;
  hasImage?: boolean;
}) =>
  buildProductReadiness({
    product: product(overrides.product),
    packages: overrides.packages ?? [packageRow()],
    subcategories: [subcategory(overrides.subcategory)],
    categories: [category(overrides.category)],
    hasImage: overrides.hasImage ?? true,
    now,
  });
