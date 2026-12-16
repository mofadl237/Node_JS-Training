"use client";

import { useEffect, useState } from "react";
import { useFormState, useWatch, type UseFormReturn } from "react-hook-form";
import { FormCheckbox } from "./FormCheckbox";
import FormFieldError from "./FormFieldError";
import type { IAdminCategory, IAdminSubcategory } from "@/interface";
import type { TLocale } from "@/lib/locale";
import type { TProductForm } from "@/validation/adminProductForm";
import { Input } from "@/components/ui/Input";

interface IProps {
  form: UseFormReturn<TProductForm>;
  categories: readonly IAdminCategory[];
  subcategories: readonly IAdminSubcategory[];
  locale: TLocale;
  disabled: boolean;
  label: string;
  hint: string;
  searchLabel: string;
  emptyLabel: string;
  requiredError: string;
  removeLabel: string;
  primaryLabel: string;
  inactiveLabel: string;
}

const categoryLabel = (category: IAdminCategory, locale: TLocale): string =>
  locale === "ar" ? category.nameAr : (category.nameEn ?? category.nameAr);

export default function ProductCategoryMultiSelect({
  form,
  categories,
  subcategories,
  locale,
  disabled,
  label,
  hint,
  searchLabel,
  emptyLabel,
  requiredError,
  removeLabel,
  primaryLabel,
  inactiveLabel,
}: IProps) {
  const [search, setSearch] = useState("");
  const { errors, isSubmitted, touchedFields } = useFormState({ control: form.control });
  const [categoryIds, primarySubcategoryId] = useWatch({
    control: form.control,
    name: ["categoryIds", "primarySubcategoryId"],
  });
  const primaryCategoryId = subcategories.find(
    (subcategory) => subcategory.id === primarySubcategoryId,
  )?.categoryId;
  const categoryError = Boolean((touchedFields.categoryIds || isSubmitted) && errors.categoryIds);

  const normalizedSearch = search.trim().toLocaleLowerCase(locale);
  const visibleCategories = categories.filter((category) =>
    categoryLabel(category, locale).toLocaleLowerCase(locale).includes(normalizedSearch),
  );

  useEffect(() => {
    if (!primaryCategoryId || categoryIds.includes(primaryCategoryId)) return;
    form.setValue("categoryIds", [...categoryIds, primaryCategoryId], {
      shouldDirty: true,
      shouldValidate: true,
    });
  }, [categoryIds, form, primaryCategoryId]);

  const updateCategory = (categoryId: string, selected: boolean) => {
    const updated = selected ? [...categoryIds, categoryId] : categoryIds.filter((id) => id !== categoryId);
    form.setValue("categoryIds", updated, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <div className="space-y-2 sm:col-span-2">
      <label htmlFor="product-categories-search" className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <p className="text-xs text-ink-soft">{hint}</p>
      <Input
        id="product-categories-search"
        value={search}
        onChange={(event) => setSearch(event.currentTarget.value)}
        placeholder={searchLabel}
        aria-label={searchLabel}
        disabled={disabled}
      />
      <div
        role="group"
        aria-label={label}
        aria-describedby={categoryError ? "product-categories-error" : undefined}
        className="max-h-52 space-y-1 overflow-y-auto rounded-md border border-ink/10 p-2"
      >
        {visibleCategories.map((category) => {
          const checked = categoryIds.includes(category.id);
          const isPrimary = category.id === primaryCategoryId;
          return (
            <label key={category.id} className="flex items-center gap-3 rounded px-2 py-2 text-sm text-ink hover:bg-surface-2">
              <FormCheckbox
                checked={checked}
                disabled={disabled || isPrimary || (!category.isActive && !checked)}
                onChange={(event) => updateCategory(category.id, event.currentTarget.checked)}
              />
              <span>
                {categoryLabel(category, locale)}
                {!category.isActive ? inactiveLabel : ""}
                {isPrimary ? ` (${primaryLabel})` : ""}
              </span>
            </label>
          );
        })}
        {visibleCategories.length === 0 ? (
          <p className="px-2 py-3 text-sm text-ink-soft">{emptyLabel}</p>
        ) : null}
      </div>
      {categoryIds.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label={label}>
          {categoryIds.map((categoryId) => {
            const category = categories.find((item) => item.id === categoryId);
            if (!category) return null;
            const isPrimary = categoryId === primaryCategoryId;
            const name = categoryLabel(category, locale);
            return (
              <li key={categoryId} className="flex items-center gap-2 rounded-full bg-surface-2 px-3 py-1 text-xs text-ink">
                <span>{name}{isPrimary ? ` (${primaryLabel})` : ""}</span>
                <button
                  type="button"
                  aria-label={`${removeLabel}: ${name}`}
                  disabled={disabled || isPrimary}
                  onClick={() => updateCategory(categoryId, false)}
                  className="font-semibold text-primary disabled:opacity-40"
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
      {categoryError ? (
        <FormFieldError id="product-categories-error" message={requiredError} />
      ) : null}
    </div>
  );
}
