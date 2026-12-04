"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { useFormState, type UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import {
  FORM_CONTROL_INTERACTION_CLASS,
  FORM_IDENTITY_MOTION_CLASS,
} from "@/components/Dashboard/Products/Form/formControlClass";
import FormFieldError from "@/components/Dashboard/Products/Form/FormFieldError";
import {
  normalizeBarcode,
  normalizeSku,
  nullableText,
} from "@/lib/packageFormValues";
import { resolvePackageFieldKey } from "@/lib/packageFormMessages";
import type { TPackageForm } from "@/validation/adminPackageForm";
import type { IPackageFormLabels } from "../packageFormLabels";

interface IProps {
  form: UseFormReturn<TPackageForm>;
  isBusy: boolean;
  labels: IPackageFormLabels;
}

type TTextField = "sku" | "barcode" | "nameAr" | "nameEn";

const FIELD_IDS: Record<TTextField, string> = {
  sku: "package-sku",
  barcode: "package-barcode",
  nameAr: "package-name-ar",
  nameEn: "package-name-en",
};

const PackageIdentityFields = ({ form, isBusy, labels }: IProps) => {
  const tRoot = useTranslations();
  const { errors, isSubmitted, touchedFields } = useFormState({ control: form.control });
  const showError = (field: TTextField): boolean =>
    Boolean((touchedFields[field] || isSubmitted) && errors[field]);

  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${FORM_IDENTITY_MOTION_CLASS}`}>
      <div className="space-y-1.5">
        <label htmlFor={FIELD_IDS.sku} className="block text-sm font-semibold text-ink" dir="ltr">
          {labels.fields.sku}
        </label>
        <Input
          id={FIELD_IDS.sku}
          dir="ltr"
          className={FORM_CONTROL_INTERACTION_CLASS}
          hasError={showError("sku")}
          aria-invalid={showError("sku")}
          aria-describedby={showError("sku") ? `${FIELD_IDS.sku}-error` : `${FIELD_IDS.sku}-hint`}
          disabled={isBusy}
          {...form.register("sku", { setValueAs: normalizeSku })}
        />
        <p id={`${FIELD_IDS.sku}-hint`} className="text-xs text-ink-soft" dir="ltr">
          {labels.hints.sku}
        </p>
        {showError("sku") ? (
          <FormFieldError
            id={`${FIELD_IDS.sku}-error`}
            message={tRoot(resolvePackageFieldKey(errors.sku))}
          />
        ) : null}
      </div>
      <div className="space-y-1.5">
        <label htmlFor={FIELD_IDS.barcode} className="block text-sm font-semibold text-ink" dir="ltr">
          {labels.fields.barcode}
        </label>
        <Input
          id={FIELD_IDS.barcode}
          dir="ltr"
          className={FORM_CONTROL_INTERACTION_CLASS}
          hasError={showError("barcode")}
          aria-invalid={showError("barcode")}
          aria-describedby={showError("barcode") ? `${FIELD_IDS.barcode}-error` : undefined}
          disabled={isBusy}
          {...form.register("barcode", {
            setValueAs: (value) => nullableText(normalizeBarcode(value)),
          })}
        />
        {showError("barcode") ? (
          <FormFieldError
            id={`${FIELD_IDS.barcode}-error`}
            message={tRoot(resolvePackageFieldKey(errors.barcode))}
          />
        ) : null}
      </div>
      {(["nameAr", "nameEn"] as const).map((field) => (
        <div className="space-y-1.5" key={field}>
          <label htmlFor={FIELD_IDS[field]} className="block text-sm font-semibold text-ink">
            {labels.fields[field]}
          </label>
          <Input
            id={FIELD_IDS[field]}
            className={FORM_CONTROL_INTERACTION_CLASS}
            hasError={showError(field)}
            aria-invalid={showError(field)}
            aria-describedby={showError(field) ? `${FIELD_IDS[field]}-error` : undefined}
            disabled={isBusy}
            {...form.register(field, { setValueAs: nullableText })}
          />
          {showError(field) ? (
            <FormFieldError
              id={`${FIELD_IDS[field]}-error`}
              message={tRoot(resolvePackageFieldKey(errors[field]))}
            />
          ) : null}
        </div>
      ))}
    </div>
  );
};

export default memo(PackageIdentityFields);
