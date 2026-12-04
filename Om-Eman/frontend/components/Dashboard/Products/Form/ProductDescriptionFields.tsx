"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { useFormState, type UseFormReturn } from "react-hook-form";
import { resolveProductFieldKey } from "@/lib/productFormMessages";
import type { TProductForm } from "@/validation/adminProductForm";
import FormFieldError from "./FormFieldError";
import { FormTextarea } from "./FormTextarea";
import { optionalTextValue } from "./optionalTextValue";
import type { IProductFormLabels } from "./productFormLabels";

interface IProps {
  form: UseFormReturn<TProductForm>;
  isBusy: boolean;
  labels: IProductFormLabels["fields"];
}

const ProductDescriptionFields = ({ form, isBusy, labels }: IProps) => {
  const tRoot = useTranslations();
  const { errors, isSubmitted, touchedFields } = useFormState({ control: form.control });
  const showArError = Boolean((touchedFields.descriptionAr || isSubmitted) && errors.descriptionAr);
  const showEnError = Boolean((touchedFields.descriptionEn || isSubmitted) && errors.descriptionEn);

  return (
    <>
      <div className="space-y-1.5 sm:col-span-2">
        <label htmlFor="product-description-ar" className="block text-sm font-semibold text-ink">
          {labels.descriptionAr}
        </label>
        <FormTextarea
          id="product-description-ar"
          hasError={showArError}
          aria-invalid={showArError}
          aria-describedby={showArError ? "product-description-ar-error" : undefined}
          disabled={isBusy}
          {...form.register("descriptionAr", { setValueAs: optionalTextValue })}
        />
        {showArError ? (
          <FormFieldError
            id="product-description-ar-error"
            message={tRoot(resolveProductFieldKey(errors.descriptionAr))}
          />
        ) : null}
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <label htmlFor="product-description-en" className="block text-sm font-semibold text-ink">
          {labels.descriptionEn}
        </label>
        <FormTextarea
          id="product-description-en"
          hasError={showEnError}
          aria-invalid={showEnError}
          aria-describedby={showEnError ? "product-description-en-error" : undefined}
          disabled={isBusy}
          {...form.register("descriptionEn", { setValueAs: optionalTextValue })}
        />
        {showEnError ? (
          <FormFieldError
            id="product-description-en-error"
            message={tRoot(resolveProductFieldKey(errors.descriptionEn))}
          />
        ) : null}
      </div>
    </>
  );
};

export default memo(ProductDescriptionFields);
