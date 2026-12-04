"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { useFormState, type UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import { resolveProductFieldKey } from "@/lib/productFormMessages";
import type { TProductForm } from "@/validation/adminProductForm";
import { FORM_CONTROL_INTERACTION_CLASS } from "./formControlClass";
import FormFieldError from "./FormFieldError";
import { optionalTextValue } from "./optionalTextValue";
import type { IProductFormLabels } from "./productFormLabels";

interface IProps {
  form: UseFormReturn<TProductForm>;
  isBusy: boolean;
  labels: IProductFormLabels["fields"];
}

const ProductNameFields = ({ form, isBusy, labels }: IProps) => {
  const tRoot = useTranslations();
  const { errors, isSubmitted, touchedFields } = useFormState({ control: form.control });
  const showNameArError = Boolean((touchedFields.nameAr || isSubmitted) && errors.nameAr);
  const showNameEnError = Boolean((touchedFields.nameEn || isSubmitted) && errors.nameEn);

  return (
    <>
      <div className="space-y-1.5">
        <label htmlFor="product-name-ar" className="block text-sm font-semibold text-ink">
          {labels.nameAr}
        </label>
        <Input
          id="product-name-ar"
          className={FORM_CONTROL_INTERACTION_CLASS}
          hasError={showNameArError}
          aria-invalid={showNameArError}
          aria-describedby={showNameArError ? "product-name-ar-error" : undefined}
          disabled={isBusy}
          {...form.register("nameAr")}
        />
        {showNameArError ? (
          <FormFieldError
            id="product-name-ar-error"
            message={tRoot(resolveProductFieldKey(errors.nameAr))}
          />
        ) : null}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="product-name-en" className="block text-sm font-semibold text-ink">
          {labels.nameEn}
        </label>
        <Input
          id="product-name-en"
          className={FORM_CONTROL_INTERACTION_CLASS}
          hasError={showNameEnError}
          aria-invalid={showNameEnError}
          aria-describedby={showNameEnError ? "product-name-en-error" : undefined}
          disabled={isBusy}
          {...form.register("nameEn", { setValueAs: optionalTextValue })}
        />
        {showNameEnError ? (
          <FormFieldError
            id="product-name-en-error"
            message={tRoot(resolveProductFieldKey(errors.nameEn))}
          />
        ) : null}
      </div>
    </>
  );
};

export default memo(ProductNameFields);
