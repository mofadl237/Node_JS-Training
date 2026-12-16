import type { TProductStatus, TProductType } from "@/interface";

export interface IProductFormLabels {
  title: string;
  subtitle: string;
  submit: string;
  cancel: string;
  notice: string;
  selectSubcategory: string;
  categorySelectionHint: string;
  searchCategories: string;
  noCategoriesFound: string;
  categoriesRequired: string;
  removeCategory: string;
  primaryCategory: string;
  slugHint: string;
  slugChangeWarning: string;
  readOnlyHint: string;
  fields: {
    nameAr: string;
    nameEn: string;
    slug: string;
    descriptionAr: string;
    descriptionEn: string;
    primarySubcategoryId: string;
    categories: string;
    productType: string;
    status: string;
    brand: string;
    isFeatured: string;
  };
  status: Record<TProductStatus, string>;
  productType: Record<TProductType, string>;
}

type TTranslate = (key: string) => string;

export const buildProductFormLabels = (t: TTranslate, isEdit: boolean): IProductFormLabels => ({
  title: t(isEdit ? "dashboard.products.form.editTitle" : "dashboard.products.form.createTitle"),
  subtitle: t(
    isEdit ? "dashboard.products.form.editSubtitle" : "dashboard.products.form.createSubtitle",
  ),
  submit: t(isEdit ? "dashboard.products.form.submitEdit" : "dashboard.products.form.submitCreate"),
  cancel: t("dashboard.products.form.cancel"),
  notice: t("dashboard.products.form.notice"),
  selectSubcategory: t("dashboard.products.form.selectSubcategory"),
  categorySelectionHint: t("dashboard.products.form.categorySelectionHint"),
  searchCategories: t("dashboard.products.form.searchCategories"),
  noCategoriesFound: t("dashboard.products.form.noCategoriesFound"),
  categoriesRequired: t("dashboard.products.form.categoriesRequired"),
  removeCategory: t("dashboard.products.form.removeCategory"),
  primaryCategory: t("dashboard.products.form.primaryCategory"),
  slugHint: t("dashboard.products.form.slugHint"),
  slugChangeWarning: t("dashboard.products.form.slugChangeWarning"),
  readOnlyHint: t("dashboard.products.form.readOnlyHint"),
  fields: {
    nameAr: t("dashboard.products.fields.nameAr"),
    nameEn: t("dashboard.products.fields.nameEn"),
    slug: t("dashboard.products.fields.slug"),
    descriptionAr: t("dashboard.products.fields.descriptionAr"),
    descriptionEn: t("dashboard.products.fields.descriptionEn"),
    primarySubcategoryId: t("dashboard.products.fields.primarySubcategoryId"),
    categories: t("dashboard.products.fields.categories"),
    productType: t("dashboard.products.fields.productType"),
    status: t("dashboard.products.fields.status"),
    brand: t("dashboard.products.fields.brand"),
    isFeatured: t("dashboard.products.fields.isFeatured"),
  },
  status: {
    DRAFT: t("dashboard.products.status.DRAFT"),
    ACTIVE: t("dashboard.products.status.ACTIVE"),
    INACTIVE: t("dashboard.products.status.INACTIVE"),
    ARCHIVED: t("dashboard.products.status.ARCHIVED"),
  },
  productType: {
    FINISHED: t("dashboard.products.productType.FINISHED"),
    PREDEFINED_BUNDLE: t("dashboard.products.productType.PREDEFINED_BUNDLE"),
  },
});
