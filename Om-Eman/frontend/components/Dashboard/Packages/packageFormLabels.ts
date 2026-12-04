import type { TPackageSizeUnit } from "@/interface";

export interface IPackageFormLabels {
  title: string;
  subtitle: string;
  submit: string;
  cancel: string;
  back: string;
  sections: {
    identity: string;
    pricing: string;
    visibility: string;
  };
  fields: {
    sku: string;
    barcode: string;
    nameAr: string;
    nameEn: string;
    sizeValue: string;
    sizeUnit: string;
    sellingPrice: string;
    compareAtPrice: string;
    saleEndsAt: string;
    stockStatus: string;
    visibleInStore: string;
    sortOrder: string;
  };
  sizeUnits: Record<TPackageSizeUnit, string>;
  hints: {
    sku: string;
    barcode: string;
    compareAtPrice: string;
    visibility: string;
  };
  stockStatuses: {
    inStock: string;
    outOfStock: string;
  };
  errorTitle: string;
  notFoundTitle: string;
  notFoundBody: string;
}

type TTranslate = (key: string) => string;

export const buildPackageFormLabels = (t: TTranslate, isEdit: boolean): IPackageFormLabels => ({
  title: t(isEdit ? "dashboard.packages.form.editTitle" : "dashboard.packages.form.newTitle"),
  subtitle: t(
    isEdit ? "dashboard.packages.form.editSubtitle" : "dashboard.packages.form.newSubtitle",
  ),
  submit: t(isEdit ? "dashboard.packages.form.save" : "dashboard.packages.form.create"),
  cancel: t("dashboard.packages.form.cancel"),
  back: t("dashboard.packages.backToList"),
  sections: {
    identity: t("dashboard.packages.form.sections.identity"),
    pricing: t("dashboard.packages.form.sections.pricing"),
    visibility: t("dashboard.packages.form.sections.visibility"),
  },
  fields: {
    sku: t("dashboard.packages.form.fields.sku"),
    barcode: t("dashboard.packages.form.fields.barcode"),
    nameAr: t("dashboard.packages.form.fields.nameAr"),
    nameEn: t("dashboard.packages.form.fields.nameEn"),
    sizeValue: t("dashboard.packages.form.fields.sizeValue"),
    sizeUnit: t("dashboard.packages.form.fields.sizeUnit"),
    sellingPrice: t("dashboard.packages.form.fields.sellingPrice"),
    compareAtPrice: t("dashboard.packages.form.fields.compareAtPrice"),
    saleEndsAt: t("dashboard.packages.form.fields.saleEndsAt"),
    stockStatus: t("dashboard.packages.form.fields.stockStatus"),
    visibleInStore: t("dashboard.packages.form.fields.visibleInStore"),
    sortOrder: t("dashboard.packages.form.fields.sortOrder"),
  },
  sizeUnits: {
    G: t("dashboard.packages.sizeUnits.G"),
    KG: t("dashboard.packages.sizeUnits.KG"),
    ML: t("dashboard.packages.sizeUnits.ML"),
    L: t("dashboard.packages.sizeUnits.L"),
    PIECE: t("dashboard.packages.sizeUnits.PIECE"),
    PACK: t("dashboard.packages.sizeUnits.PACK"),
    OTHER: t("dashboard.packages.sizeUnits.OTHER"),
  },
  hints: {
    sku: t("dashboard.packages.form.hints.sku"),
    barcode: t("dashboard.packages.form.hints.barcode"),
    compareAtPrice: t("dashboard.packages.form.hints.compareAtPrice"),
    visibility: t("dashboard.packages.form.hints.visibility"),
  },
  stockStatuses: {
    inStock: t("dashboard.packages.states.inStock"),
    outOfStock: t("dashboard.packages.states.outOfStock"),
  },
  errorTitle: t("dashboard.packages.errorTitle"),
  notFoundTitle: t("dashboard.packages.notFoundTitle"),
  notFoundBody: t("dashboard.packages.form.packageNotFoundBody"),
});
