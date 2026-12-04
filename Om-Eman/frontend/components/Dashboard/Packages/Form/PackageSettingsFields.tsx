"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { useFormState, type UseFormReturn } from "react-hook-form";
import {
  FORM_CONTROL_INTERACTION_CLASS,
  FORM_SETTINGS_MOTION_CLASS,
} from "@/components/Dashboard/Products/Form/formControlClass";
import FormFieldError from "@/components/Dashboard/Products/Form/FormFieldError";
import { FormCheckbox } from "@/components/Dashboard/Products/Form/FormCheckbox";
import { FormSelect } from "@/components/Dashboard/Products/Form/FormSelect";
import { Input } from "@/components/ui/Input";
import { resolvePackageFieldKey } from "@/lib/packageFormMessages";
import { sortOrderValue } from "@/lib/packageFormValues";
import type { TPackageForm } from "@/validation/adminPackageForm";
import type { IPackageFormLabels } from "../packageFormLabels";

interface IProps {
  form: UseFormReturn<TPackageForm>;
  isBusy: boolean;
  labels: IPackageFormLabels;
}

const STOCK_STATUSES = ["IN_STOCK", "OUT_OF_STOCK"] as const;

const PackageSettingsFields = ({ form, isBusy, labels }: IProps) => {
  const tRoot = useTranslations();
  const { errors, isSubmitted, touchedFields } = useFormState({ control: form.control });
  const showStockError = Boolean((touchedFields.stockStatus || isSubmitted) && errors.stockStatus);
  const showSortError = Boolean((touchedFields.sortOrder || isSubmitted) && errors.sortOrder);
  const visibilityRegister = form.register("isPublished");

  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${FORM_SETTINGS_MOTION_CLASS}`}>
      <div className="space-y-1.5">
        <label htmlFor="package-stock-status" className="block text-sm font-semibold text-ink">
          {labels.fields.stockStatus}
        </label>
        <FormSelect
          id="package-stock-status"
          hasError={showStockError}
          aria-invalid={showStockError}
          aria-describedby={showStockError ? "package-stock-status-error" : undefined}
          disabled={isBusy}
          {...form.register("stockStatus")}
        >
          {STOCK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status === "IN_STOCK" ? labels.stockStatuses.inStock : labels.stockStatuses.outOfStock}
            </option>
          ))}
        </FormSelect>
        {showStockError ? (
          <FormFieldError
            id="package-stock-status-error"
            message={tRoot(resolvePackageFieldKey(errors.stockStatus))}
          />
        ) : null}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="package-sort-order" className="block text-sm font-semibold text-ink" dir="ltr">
          {labels.fields.sortOrder}
        </label>
        <Input
          id="package-sort-order"
          type="number"
          min={0}
          dir="ltr"
          className={FORM_CONTROL_INTERACTION_CLASS}
          hasError={showSortError}
          aria-invalid={showSortError}
          aria-describedby={showSortError ? "package-sort-order-error" : undefined}
          disabled={isBusy}
          {...form.register("sortOrder", { setValueAs: sortOrderValue })}
        />
        {showSortError ? (
          <FormFieldError
            id="package-sort-order-error"
            message={tRoot(resolvePackageFieldKey(errors.sortOrder))}
          />
        ) : null}
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <div className="flex items-center gap-3">
          <FormCheckbox
            id="package-visible"
            aria-describedby="package-visible-hint"
            disabled={isBusy}
            {...visibilityRegister}
            onChange={(event) => {
              void visibilityRegister.onChange(event);
              form.setValue("isActive", event.target.checked, { shouldDirty: true });
            }}
          />
          <label htmlFor="package-visible" className="text-sm font-semibold text-ink">
            {labels.fields.visibleInStore}
          </label>
        </div>
        <p id="package-visible-hint" className="text-xs text-ink-soft">
          {labels.hints.visibility}
        </p>
      </div>
    </div>
  );
};

export default memo(PackageSettingsFields);
