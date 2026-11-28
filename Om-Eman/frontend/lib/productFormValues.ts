import type { IProductRow } from "@/interface";
import type { TProductForm } from "@/validation/adminProductForm";

export const EMPTY_PRODUCT_FORM: TProductForm = {
  primarySubcategoryId: "",
  nameAr: "",
  nameEn: null,
  slug: "",
  descriptionAr: null,
  descriptionEn: null,
  productType: "FINISHED",
  status: "DRAFT",
  brand: null,
  isFeatured: false,
};

export const productToFormValues = (product: IProductRow): TProductForm => ({
  primarySubcategoryId: product.primarySubcategoryId,
  nameAr: product.nameAr,
  nameEn: product.nameEn,
  slug: product.slug,
  descriptionAr: product.descriptionAr,
  descriptionEn: product.descriptionEn,
  productType: product.productType,
  status: product.status,
  brand: product.brand,
  isFeatured: product.isFeatured,
});
