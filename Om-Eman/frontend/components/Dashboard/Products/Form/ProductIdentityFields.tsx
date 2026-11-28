"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { useFormState, type UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import type { TProductForm } from "@/validation/adminProductForm";
import {
  FIELD_ERROR_CLASS,
  FORM_CONTROL_INTERACTION_CLASS,
  FORM_IDENTITY_MOTION_CLASS,
} from "./formControlClass";
import { FormTextarea } from "./FormTextarea";
import { optionalTextValue } from "./optionalTextValue";
import type { IProductFormLabels } from "./productFormLabels";

interface IProps {
  form: UseFormReturn<TProductForm>;
  isBusy: boolean;
  labels: IProductFormLabels["fields"];
  slugHint: string;
  slugErrorKey: string | null;
}

const describedBy = (...ids: Array<string | null | undefined>): string | undefined => {
  const values = ids.filter((id): id is string => Boolean(id));
  return values.length > 0 ? values.join(" ") : undefined;
};

const ProductIdentityFields = ({ form, isBusy, labels, slugHint, slugErrorKey }: IProps) => {
  const tRoot = useTranslations();
  const { errors, isSubmitted, touchedFields } = useFormState({ control: form.control });
  const genericError = tRoot("dashboard.errors.validation");
  const showNameArError = Boolean((touchedFields.nameAr || isSubmitted) && errors.nameAr);
  const showNameEnError = Boolean((touchedFields.nameEn || isSubmitted) && errors.nameEn);
  const showSlugError = Boolean(
    (touchedFields.slug || isSubmitted) && (errors.slug || slugErrorKey),
  );
  const showDescriptionArError = Boolean(
    (touchedFields.descriptionAr || isSubmitted) && errors.descriptionAr,
  );
  const showDescriptionEnError = Boolean(
    (touchedFields.descriptionEn || isSubmitted) && errors.descriptionEn,
  );
  const slugMessage = slugErrorKey ? tRoot(slugErrorKey) : genericError;

  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${FORM_IDENTITY_MOTION_CLASS}`}>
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
          <p id="product-name-ar-error" role="alert" className={FIELD_ERROR_CLASS}>
            {genericError}
          </p>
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
          <p id="product-name-en-error" role="alert" className={FIELD_ERROR_CLASS}>
            {genericError}
          </p>
        ) : null}
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <label htmlFor="product-slug" className="block text-sm font-semibold text-ink">
          {labels.slug}
        </label>
        <Input
          id="product-slug"
          dir="ltr"
          className={FORM_CONTROL_INTERACTION_CLASS}
          hasError={showSlugError}
          aria-invalid={showSlugError}
          aria-describedby={describedBy("product-slug-hint", showSlugError ? "product-slug-error" : null)}
          disabled={isBusy}
          {...form.register("slug")}
        />
        <p id="product-slug-hint" className="text-xs text-ink-soft">
          {slugHint}
        </p>
        {showSlugError ? (
          <p id="product-slug-error" role="alert" className={FIELD_ERROR_CLASS}>
            {slugMessage}
          </p>
        ) : null}
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <label htmlFor="product-description-ar" className="block text-sm font-semibold text-ink">
          {labels.descriptionAr}
        </label>
        <FormTextarea
          id="product-description-ar"
          hasError={showDescriptionArError}
          aria-invalid={showDescriptionArError}
          aria-describedby={showDescriptionArError ? "product-description-ar-error" : undefined}
          disabled={isBusy}
          {...form.register("descriptionAr", { setValueAs: optionalTextValue })}
        />
        {showDescriptionArError ? (
          <p id="product-description-ar-error" role="alert" className={FIELD_ERROR_CLASS}>
            {genericError}
          </p>
        ) : null}
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <label htmlFor="product-description-en" className="block text-sm font-semibold text-ink">
          {labels.descriptionEn}
        </label>
        <FormTextarea
          id="product-description-en"
          hasError={showDescriptionEnError}
          aria-invalid={showDescriptionEnError}
          aria-describedby={showDescriptionEnError ? "product-description-en-error" : undefined}
          disabled={isBusy}
          {...form.register("descriptionEn", { setValueAs: optionalTextValue })}
        />
        {showDescriptionEnError ? (
          <p id="product-description-en-error" role="alert" className={FIELD_ERROR_CLASS}>
            {genericError}
          </p>
        ) : null}
      </div>
    </div>
  );
};

export default memo(ProductIdentityFields);
