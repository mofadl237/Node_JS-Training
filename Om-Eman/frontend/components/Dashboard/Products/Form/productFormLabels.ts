import type { TProductStatus, TProductType } from "@/interface";

export interface IProductFormLabels {
  title: string;
  subtitle: string;
  submit: string;
  cancel: string;
  notice: string;
  selectSubcategory: string;
  slugHint: string;
  slugConflict: string;
  fields: {
    nameAr: string;
    nameEn: string;
    slug: string;
    descriptionAr: string;
    descriptionEn: string;
    primarySubcategoryId: string;
    productType: string;
    status: string;
    brand: string;
    isFeatured: string;
  };
  status: Record<TProductStatus, string>;
  productType: Record<TProductType, string>;
}
