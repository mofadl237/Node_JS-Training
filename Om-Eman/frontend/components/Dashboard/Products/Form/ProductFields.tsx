"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import type { IAdminCategory, IAdminSubcategory } from "@/interface";
import type { TLocale } from "@/lib/locale";
import type { TProductForm } from "@/validation/adminProductForm";
import { FORM_ERROR_ALERT_CLASS } from "./formControlClass";
import ProductIdentityFields from "./ProductIdentityFields";
import ProductNotice from "./ProductNotice";
import type { IProductFormLabels } from "./productFormLabels";
import ProductSettingsFields from "./ProductSettingsFields";

interface IProps {
  form: UseFormReturn<TProductForm>;
  isBusy: boolean;
  subcategories: readonly IAdminSubcategory[];
  categories?: readonly IAdminCategory[];
  locale: TLocale;
  labels: IProductFormLabels;
  errorKey: string | null;
  isEdit: boolean;
}

const ProductFields = ({
  form,
  isBusy,
  subcategories,
  categories = [],
  locale,
  labels,
  errorKey,
  isEdit,
}: IProps) => {
  const tRoot = useTranslations();

  return (
    <div className="space-y-6">
      {errorKey ? (
        <p role="alert" className={FORM_ERROR_ALERT_CLASS}>
          {tRoot(errorKey)}
        </p>
      ) : null}
      <ProductNotice />
      <ProductIdentityFields
        form={form}
        isBusy={isBusy}
        labels={labels.fields}
        slugHint={labels.slugHint}
        slugChangeWarning={labels.slugChangeWarning}
        isEdit={isEdit}
      />
      <ProductSettingsFields
        form={form}
        isBusy={isBusy}
        subcategories={subcategories}
        categories={categories}
        locale={locale}
        labels={labels}
        isEdit={isEdit}
      />
    </div>
  );
};

export default memo(ProductFields);
