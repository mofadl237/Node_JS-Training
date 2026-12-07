"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { useFormState, type UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import type { IAdminCategory, IAdminSubcategory, TProductType } from "@/interface";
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
  categories?: readonly IAdminCategory[];
  locale: TLocale;
  labels: IProductFormLabels;
  isEdit: boolean;
}

const subcategoryLabel = (subcategory: IAdminSubcategory, locale: TLocale): string =>
  locale === "ar" ? subcategory.nameAr : (subcategory.nameEn ?? subcategory.nameAr);
const categoryLabel = (category: IAdminCategory, locale: TLocale): string =>
  locale === "ar" ? category.nameAr : (category.nameEn ?? category.nameAr);

const ProductSettingsFields = ({ form, isBusy, subcategories, categories = [], locale, labels, isEdit }: IProps) => {
  const tRoot = useTranslations();
  const { errors, isSubmitted, touchedFields } = useFormState({ control: form.control });
  const showSubcategoryError = Boolean(
    (touchedFields.primarySubcategoryId || isSubmitted) && errors.primarySubcategoryId,
  );
  const showBrandError = Boolean((touchedFields.brand || isSubmitted) && errors.brand);
  const productTypeValue = form.getValues("productType") ?? "FINISHED";
  const statusValue = form.getValues("status") ?? "DRAFT";
  const selectedSubcategoryId = form.watch("primarySubcategoryId");
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const grouped = categories.map((category) => ({
    category,
    items: subcategories.filter((s) => s.categoryId === category.id),
  })).filter((g) => g.items.length > 0);
  const uncategorized = subcategories.filter((s) => !categoryById.has(s.categoryId));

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
          {grouped.length > 0 ? grouped.map(({ category, items }) => (
            <optgroup key={category.id} label={`${categoryLabel(category, locale)}${category.isActive ? "" : tRoot("dashboard.products.form.inactiveCategory")}`}>
              {items.map((subcategory) => {
                const disabled = !category.isActive || !subcategory.isActive;
                const keepSelected = disabled && subcategory.id === selectedSubcategoryId;
                return (
                  <option key={subcategory.id} value={subcategory.id} disabled={disabled && !keepSelected}>
                    {subcategoryLabel(subcategory, locale)}{!subcategory.isActive ? tRoot("dashboard.products.form.inactiveSubcategory") : ""}
                  </option>
                );
              })}
            </optgroup>
          )) : subcategories.map((subcategory) => {
            const category = categoryById.get(subcategory.categoryId);
            const disabled = category ? !category.isActive || !subcategory.isActive : !subcategory.isActive;
            const keepSelected = disabled && subcategory.id === selectedSubcategoryId;
            return (
              <option key={subcategory.id} value={subcategory.id} disabled={disabled && !keepSelected}>
                {subcategoryLabel(subcategory, locale)}{disabled ? tRoot("dashboard.products.form.inactiveSubcategory") : ""}
              </option>
            );
          })}
          {uncategorized.length > 0 && grouped.length > 0 ? uncategorized.map((subcategory) => {
            const disabled = !subcategory.isActive;
            const keepSelected = disabled && subcategory.id === selectedSubcategoryId;
            return (
              <option key={subcategory.id} value={subcategory.id} disabled={disabled && !keepSelected}>
                {subcategoryLabel(subcategory, locale)}{disabled ? tRoot("dashboard.products.form.inactiveSubcategory") : ""}
              </option>
            );
          }) : null}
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
