"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { useFormState, type UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import type { IAdminSubcategory, TProductStatus, TProductType } from "@/interface";
import type { TLocale } from "@/lib/locale";
import type { TProductForm } from "@/validation/adminProductForm";
import {
  FIELD_ERROR_CLASS,
  FORM_CONTROL_INTERACTION_CLASS,
  FORM_SETTINGS_MOTION_CLASS,
} from "./formControlClass";
import { FormCheckbox } from "./FormCheckbox";
import { FormSelect } from "./FormSelect";
import { optionalTextValue } from "./optionalTextValue";
import type { IProductFormLabels } from "./productFormLabels";

const STATUSES: readonly TProductStatus[] = ["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"];
const PRODUCT_TYPES: readonly TProductType[] = ["FINISHED", "PREDEFINED_BUNDLE"];

interface IProps {
  form: UseFormReturn<TProductForm>;
  isBusy: boolean;
  subcategories: readonly IAdminSubcategory[];
  locale: TLocale;
  labels: IProductFormLabels;
}

const subcategoryLabel = (subcategory: IAdminSubcategory, locale: TLocale): string =>
  locale === "ar" ? subcategory.nameAr : (subcategory.nameEn ?? subcategory.nameAr);

const ProductSettingsFields = ({ form, isBusy, subcategories, locale, labels }: IProps) => {
  const tRoot = useTranslations();
  const { errors, isSubmitted, touchedFields } = useFormState({ control: form.control });
  const genericError = tRoot("dashboard.errors.validation");
  const showSubcategoryError = Boolean(
    (touchedFields.primarySubcategoryId || isSubmitted) && errors.primarySubcategoryId,
  );
  const showTypeError = Boolean((touchedFields.productType || isSubmitted) && errors.productType);
  const showStatusError = Boolean((touchedFields.status || isSubmitted) && errors.status);
  const showBrandError = Boolean((touchedFields.brand || isSubmitted) && errors.brand);

  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${FORM_SETTINGS_MOTION_CLASS}`}>
      <div className="space-y-1.5 sm:col-span-2">
        <label htmlFor="product-subcategory" className="block text-sm font-semibold text-ink">
          {labels.fields.primarySubcategoryId}
        </label>
        <FormSelect
          id="product-subcategory"
          hasError={showSubcategoryError}
          aria-invalid={showSubcategoryError}
          aria-describedby={showSubcategoryError ? "product-subcategory-error" : undefined}
          disabled={isBusy}
          {...form.register("primarySubcategoryId")}
        >
          <option value="">{labels.selectSubcategory}</option>
          {subcategories.map((subcategory) => (
            <option key={subcategory.id} value={subcategory.id}>
              {subcategoryLabel(subcategory, locale)}
            </option>
          ))}
        </FormSelect>
        {showSubcategoryError ? (
          <p id="product-subcategory-error" role="alert" className={FIELD_ERROR_CLASS}>
            {genericError}
          </p>
        ) : null}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="product-type" className="block text-sm font-semibold text-ink">
          {labels.fields.productType}
        </label>
        <FormSelect
          id="product-type"
          hasError={showTypeError}
          aria-invalid={showTypeError}
          disabled={isBusy}
          {...form.register("productType")}
        >
          {PRODUCT_TYPES.map((value) => (
            <option key={value} value={value}>
              {labels.productType[value]}
            </option>
          ))}
        </FormSelect>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="product-status" className="block text-sm font-semibold text-ink">
          {labels.fields.status}
        </label>
        <FormSelect
          id="product-status"
          hasError={showStatusError}
          aria-invalid={showStatusError}
          disabled={isBusy}
          {...form.register("status")}
        >
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {labels.status[value]}
            </option>
          ))}
        </FormSelect>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="product-brand" className="block text-sm font-semibold text-ink">
          {labels.fields.brand}
        </label>
        <Input
          id="product-brand"
          className={FORM_CONTROL_INTERACTION_CLASS}
          hasError={showBrandError}
          aria-invalid={showBrandError}
          aria-describedby={showBrandError ? "product-brand-error" : undefined}
          disabled={isBusy}
          {...form.register("brand", { setValueAs: optionalTextValue })}
        />
        {showBrandError ? (
          <p id="product-brand-error" role="alert" className={FIELD_ERROR_CLASS}>
            {genericError}
          </p>
        ) : null}
      </div>
      <div className="flex items-center gap-3 self-end">
        <FormCheckbox id="product-featured" disabled={isBusy} {...form.register("isFeatured")} />
        <label htmlFor="product-featured" className="text-sm font-semibold text-ink">
          {labels.fields.isFeatured}
        </label>
      </div>
    </div>
  );
};

export default memo(ProductSettingsFields);
