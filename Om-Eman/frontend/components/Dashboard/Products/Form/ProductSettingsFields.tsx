"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { useFormState, type UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import type { IAdminSubcategory, TProductType } from "@/interface";
import type { TLocale } from "@/lib/locale";
import { resolveProductFieldKey } from "@/lib/productFormMessages";
import type { TProductForm } from "@/validation/adminProductForm";
import {
  FORM_CONTROL_INTERACTION_CLASS,
  FORM_SETTINGS_MOTION_CLASS,
} from "./formControlClass";
import { FormCheckbox } from "./FormCheckbox";
import FormFieldError from "./FormFieldError";
import { FormSelect } from "./FormSelect";
import { optionalTextValue } from "./optionalTextValue";
import type { IProductFormLabels } from "./productFormLabels";

const PRODUCT_TYPES: readonly TProductType[] = ["FINISHED", "PREDEFINED_BUNDLE"];

interface IProps {
  form: UseFormReturn<TProductForm>;
  isBusy: boolean;
  subcategories: readonly IAdminSubcategory[];
  locale: TLocale;
  labels: IProductFormLabels;
  isEdit: boolean;
}

const subcategoryLabel = (subcategory: IAdminSubcategory, locale: TLocale): string =>
  locale === "ar" ? subcategory.nameAr : (subcategory.nameEn ?? subcategory.nameAr);

const ProductSettingsFields = ({ form, isBusy, subcategories, locale, labels, isEdit }: IProps) => {
  const tRoot = useTranslations();
  const { errors, isSubmitted, touchedFields } = useFormState({ control: form.control });
  const showSubcategoryError = Boolean(
    (touchedFields.primarySubcategoryId || isSubmitted) && errors.primarySubcategoryId,
  );
  const showBrandError = Boolean((touchedFields.brand || isSubmitted) && errors.brand);
  const productTypeValue = form.getValues("productType") ?? "FINISHED";
  const statusValue = form.getValues("status") ?? "DRAFT";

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
          <FormFieldError
            id="product-subcategory-error"
            message={tRoot(resolveProductFieldKey(errors.primarySubcategoryId))}
          />
        ) : null}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="product-type" className="block text-sm font-semibold text-ink">
          {labels.fields.productType}
        </label>
        {isEdit ? (
          <p id="product-type" className="rounded-md border border-ink/10 bg-surface-2 px-3 py-2 text-sm text-ink">
            {labels.productType[productTypeValue]}
          </p>
        ) : (
          <FormSelect id="product-type" disabled={isBusy} {...form.register("productType")}>
            {PRODUCT_TYPES.map((value) => (
              <option key={value} value={value}>
                {labels.productType[value]}
              </option>
            ))}
          </FormSelect>
        )}
      </div>
      {isEdit ? (
        <div className="space-y-1.5">
          <label htmlFor="product-status" className="block text-sm font-semibold text-ink">
            {labels.fields.status}
          </label>
          <p id="product-status" className="rounded-md border border-ink/10 bg-surface-2 px-3 py-2 text-sm text-ink">
            {labels.status[statusValue]}
          </p>
        </div>
      ) : null}
      {isEdit ? <p className="text-xs text-ink-soft sm:col-span-2">{labels.readOnlyHint}</p> : null}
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
          <FormFieldError
            id="product-brand-error"
            message={tRoot(resolveProductFieldKey(errors.brand))}
          />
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
