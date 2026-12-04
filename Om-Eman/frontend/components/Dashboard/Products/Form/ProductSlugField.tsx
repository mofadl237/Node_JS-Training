"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { useFormState, type UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import { resolveProductFieldKey } from "@/lib/productFormMessages";
import type { TProductForm } from "@/validation/adminProductForm";
import { FORM_CONTROL_INTERACTION_CLASS } from "./formControlClass";
import FormFieldError from "./FormFieldError";

interface IProps {
  form: UseFormReturn<TProductForm>;
  isBusy: boolean;
  label: string;
  hint: string;
  changeWarning: string;
  isEdit: boolean;
}

const describedBy = (...ids: Array<string | null | undefined>): string | undefined => {
  const values = ids.filter((id): id is string => Boolean(id));
  return values.length > 0 ? values.join(" ") : undefined;
};

const ProductSlugField = ({ form, isBusy, label, hint, changeWarning, isEdit }: IProps) => {
  const tRoot = useTranslations();
  const { dirtyFields, errors, isSubmitted, touchedFields } = useFormState({ control: form.control });
  const hasError = Boolean((touchedFields.slug || isSubmitted) && errors.slug);
  const showWarning = isEdit && Boolean(dirtyFields.slug) && !hasError;

  return (
    <div className="space-y-1.5 sm:col-span-2">
      <label htmlFor="product-slug" className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <Input
        id="product-slug"
        dir="ltr"
        className={FORM_CONTROL_INTERACTION_CLASS}
        hasError={hasError}
        aria-invalid={hasError}
        aria-describedby={describedBy(
          "product-slug-hint",
          showWarning ? "product-slug-warning" : null,
          hasError ? "product-slug-error" : null,
        )}
        disabled={isBusy}
        {...form.register("slug")}
      />
      <p id="product-slug-hint" className="text-xs text-ink-soft">
        {hint}
      </p>
      {showWarning ? (
        <p id="product-slug-warning" role="note" className="text-xs text-ink-soft">
          {changeWarning}
        </p>
      ) : null}
      {hasError ? (
        <FormFieldError
          id="product-slug-error"
          message={tRoot(resolveProductFieldKey(errors.slug))}
        />
      ) : null}
    </div>
  );
};

export default memo(ProductSlugField);
