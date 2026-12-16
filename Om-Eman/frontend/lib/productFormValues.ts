import type { ICreateProductPayload, IProductRow } from "@/interface";
import type { FieldNamesMarkedBoolean } from "react-hook-form";
import type { TProductForm, TProductUpdateForm } from "@/validation/adminProductForm";

export type TProductFormDirtyFields = FieldNamesMarkedBoolean<TProductForm>;

export const EMPTY_PRODUCT_FORM: TProductForm = {
  primarySubcategoryId: "",
  categoryIds: [],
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
  categoryIds: product.categoryIds,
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

export const buildProductCreateBody = (values: TProductForm): ICreateProductPayload => ({
  primarySubcategoryId: values.primarySubcategoryId,
  categoryIds: values.categoryIds,
  nameAr: values.nameAr,
  nameEn: values.nameEn ?? null,
  slug: values.slug,
  descriptionAr: values.descriptionAr ?? null,
  descriptionEn: values.descriptionEn ?? null,
  productType: values.productType ?? "FINISHED",
  brand: values.brand ?? null,
  isFeatured: values.isFeatured ?? false,
});

export const buildProductUpdateBody = (
  values: TProductForm,
  dirtyFields: TProductFormDirtyFields,
): TProductUpdateForm => {
  const body: TProductUpdateForm = {};
  if (dirtyFields.primarySubcategoryId) body.primarySubcategoryId = values.primarySubcategoryId;
  if (dirtyFields.categoryIds) body.categoryIds = values.categoryIds;
  if (dirtyFields.nameAr) body.nameAr = values.nameAr;
  if (dirtyFields.nameEn) body.nameEn = values.nameEn ?? null;
  if (dirtyFields.slug) body.slug = values.slug;
  if (dirtyFields.descriptionAr) body.descriptionAr = values.descriptionAr ?? null;
  if (dirtyFields.descriptionEn) body.descriptionEn = values.descriptionEn ?? null;
  if (dirtyFields.brand) body.brand = values.brand ?? null;
  if (dirtyFields.isFeatured) body.isFeatured = values.isFeatured ?? false;
  return body;
};
