"use client";

import { useFormState, useWatch, type UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import type { IAdminCategory, IAdminSubcategory } from "@/interface";
import type { TLocale } from "@/lib/locale";
import { resolveProductFieldKey } from "@/lib/productFormMessages";
import type { TProductForm } from "@/validation/adminProductForm";
import { FormSelect } from "./FormSelect";
import FormFieldError from "./FormFieldError";

interface IProps {
  form: UseFormReturn<TProductForm>;
  isBusy: boolean;
  subcategories: readonly IAdminSubcategory[];
  categories: readonly IAdminCategory[];
  locale: TLocale;
  label: string;
  placeholder: string;
}

const subcategoryLabel = (subcategory: IAdminSubcategory, locale: TLocale): string =>
  locale === "ar" ? subcategory.nameAr : (subcategory.nameEn ?? subcategory.nameAr);
const categoryLabel = (category: IAdminCategory, locale: TLocale): string =>
  locale === "ar" ? category.nameAr : (category.nameEn ?? category.nameAr);

export default function ProductSubcategorySelect({
  form,
  isBusy,
  subcategories,
  categories,
  locale,
  label,
  placeholder,
}: IProps) {
  const tRoot = useTranslations();
  const { errors, isSubmitted, touchedFields } = useFormState({ control: form.control });
  const selectedSubcategoryId = useWatch({ control: form.control, name: "primarySubcategoryId" });
  const showError = Boolean(
    (touchedFields.primarySubcategoryId || isSubmitted) && errors.primarySubcategoryId,
  );
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const grouped = categories
    .map((category) => ({
      category,
      items: subcategories.filter((subcategory) => subcategory.categoryId === category.id),
    }))
    .filter((group) => group.items.length > 0);
  const uncategorized = subcategories.filter(
    (subcategory) => !categoryById.has(subcategory.categoryId),
  );

  return (
    <div className="space-y-1.5 sm:col-span-2">
      <label htmlFor="product-subcategory" className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <FormSelect
        id="product-subcategory"
        hasError={showError}
        aria-invalid={showError}
        aria-describedby={showError ? "product-subcategory-error" : undefined}
        disabled={isBusy}
        {...form.register("primarySubcategoryId")}
      >
        <option value="">{placeholder}</option>
        {grouped.length > 0 ? grouped.map(({ category, items }) => (
          <optgroup
            key={category.id}
            label={`${categoryLabel(category, locale)}${category.isActive ? "" : tRoot("dashboard.products.form.inactiveCategory")}`}
          >
            {items.map((subcategory) => {
              const disabled = !category.isActive || !subcategory.isActive;
              const keepSelected = disabled && subcategory.id === selectedSubcategoryId;
              return (
                <option key={subcategory.id} value={subcategory.id} disabled={disabled && !keepSelected}>
                  {subcategoryLabel(subcategory, locale)}
                  {!subcategory.isActive ? tRoot("dashboard.products.form.inactiveSubcategory") : ""}
                </option>
              );
            })}
          </optgroup>
        )) : subcategories.map((subcategory) => {
          const category = categoryById.get(subcategory.categoryId);
          const disabled = category
            ? !category.isActive || !subcategory.isActive
            : !subcategory.isActive;
          const keepSelected = disabled && subcategory.id === selectedSubcategoryId;
          return (
            <option key={subcategory.id} value={subcategory.id} disabled={disabled && !keepSelected}>
              {subcategoryLabel(subcategory, locale)}
              {disabled ? tRoot("dashboard.products.form.inactiveSubcategory") : ""}
            </option>
          );
        })}
        {uncategorized.length > 0 && grouped.length > 0
          ? uncategorized.map((subcategory) => (
              <option
                key={subcategory.id}
                value={subcategory.id}
                disabled={!subcategory.isActive && subcategory.id !== selectedSubcategoryId}
              >
                {subcategoryLabel(subcategory, locale)}
                {!subcategory.isActive ? tRoot("dashboard.products.form.inactiveSubcategory") : ""}
              </option>
            ))
          : null}
      </FormSelect>
      {showError ? (
        <FormFieldError
          id="product-subcategory-error"
          message={tRoot(resolveProductFieldKey(errors.primarySubcategoryId))}
        />
      ) : null}
    </div>
  );
}
