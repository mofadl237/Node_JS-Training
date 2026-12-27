"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { useFormState, type UseFormReturn } from "react-hook-form";
import { FORM_CONTROL_INTERACTION_CLASS, FORM_SETTINGS_MOTION_CLASS } from "@/components/Dashboard/Products/Form/formControlClass";
import FormFieldError from "@/components/Dashboard/Products/Form/FormFieldError";
import { FormSelect } from "@/components/Dashboard/Products/Form/FormSelect";
import { Input } from "@/components/ui/Input";
import { normalizeDecimalInput } from "@/lib/normalizeDigits";
import { resolvePackageFieldKey } from "@/lib/packageFormMessages";
import { toIsoDateTime } from "@/lib/packageFormValues";
import type { TPackageForm } from "@/validation/adminPackageForm";
import type { IPackageFormLabels } from "../packageFormLabels";
import MoneyInput from "./MoneyInput";
import PackageCostField from "./PackageCostField";
import { useGetEmployeeSessionQuery } from "@/store/dashboardApi";

interface IProps {
  form: UseFormReturn<TPackageForm>;
  isBusy: boolean;
  labels: IPackageFormLabels;
  currency: string;
}

type TPriceField = "sizeValue" | "sizeUnit" | "sellingPrice" | "compareAtPrice" | "saleEndsAt";

const FIELD_IDS: Record<TPriceField, string> = {
  sizeValue: "package-size-value",
  sizeUnit: "package-size-unit",
  sellingPrice: "package-selling-price",
  compareAtPrice: "package-compare-at-price",
  saleEndsAt: "package-sale-ends-at",
};

const SIZE_UNITS = ["G", "KG", "ML", "L", "PIECE", "PACK", "OTHER"] as const;

const PackagePriceFields = ({ form, isBusy, labels, currency }: IProps) => {
  const tRoot = useTranslations();
  const session = useGetEmployeeSessionQuery();
  const { errors, isSubmitted, touchedFields } = useFormState({ control: form.control });
  const showError = (field: TPriceField): boolean =>
    Boolean((touchedFields[field] || isSubmitted) && errors[field]);
  const errorId = (field: TPriceField): string => `${FIELD_IDS[field]}-error`;
  const describedBy = (field: TPriceField): string | undefined =>
    showError(field) ? errorId(field) : undefined;

  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${FORM_SETTINGS_MOTION_CLASS}`}>
      <div className="space-y-1.5">
        <label htmlFor={FIELD_IDS.sizeValue} className="block text-sm font-semibold text-ink" dir="ltr">
          {labels.fields.sizeValue}
        </label>
        <Input
          id={FIELD_IDS.sizeValue}
          dir="ltr"
          inputMode="decimal"
          className={FORM_CONTROL_INTERACTION_CLASS}
          hasError={showError("sizeValue")}
          aria-invalid={showError("sizeValue")}
          aria-describedby={describedBy("sizeValue")}
          disabled={isBusy}
          {...form.register("sizeValue", { setValueAs: normalizeDecimalInput })}
        />
        {showError("sizeValue") ? <FormFieldError id={errorId("sizeValue")} message={tRoot(resolvePackageFieldKey(errors.sizeValue))} /> : null}
      </div>
      <div className="space-y-1.5">
        <label htmlFor={FIELD_IDS.sizeUnit} className="block text-sm font-semibold text-ink">
          {labels.fields.sizeUnit}
        </label>
        <FormSelect
          id={FIELD_IDS.sizeUnit}
          hasError={showError("sizeUnit")}
          aria-invalid={showError("sizeUnit")}
          aria-describedby={describedBy("sizeUnit")}
          disabled={isBusy}
          {...form.register("sizeUnit")}
        >
          {SIZE_UNITS.map((unit) => (
            <option key={unit} value={unit}>
              {labels.sizeUnits[unit]}
            </option>
          ))}
        </FormSelect>
        {showError("sizeUnit") ? <FormFieldError id={errorId("sizeUnit")} message={tRoot(resolvePackageFieldKey(errors.sizeUnit))} /> : null}
      </div>
      <div className="space-y-1.5">
        <label htmlFor={FIELD_IDS.sellingPrice} className="block text-sm font-semibold text-ink">
          {labels.fields.sellingPrice}
        </label>
        <div className="flex items-center gap-2" dir="ltr">
          <MoneyInput
            id={FIELD_IDS.sellingPrice}
            className={FORM_CONTROL_INTERACTION_CLASS}
            hasError={showError("sellingPrice")}
            aria-invalid={showError("sellingPrice")}
            aria-describedby={describedBy("sellingPrice")}
            disabled={isBusy}
            {...form.register("sellingPrice", { setValueAs: normalizeDecimalInput })}
          />
          <span className="whitespace-nowrap rounded-sm bg-surface-2 px-2 py-1 text-sm font-semibold tabular-nums text-ink">{currency}</span>
        </div>
        {showError("sellingPrice") ? <FormFieldError id={errorId("sellingPrice")} message={tRoot(resolvePackageFieldKey(errors.sellingPrice))} /> : null}
      </div>
      <div className="space-y-1.5">
        <label htmlFor={FIELD_IDS.compareAtPrice} className="block text-sm font-semibold text-ink">
          {labels.fields.compareAtPrice}
        </label>
        <div className="flex items-center gap-2" dir="ltr">
          <MoneyInput
            id={FIELD_IDS.compareAtPrice}
            className={FORM_CONTROL_INTERACTION_CLASS}
            hasError={showError("compareAtPrice")}
            aria-invalid={showError("compareAtPrice")}
            aria-describedby={showError("compareAtPrice") ? errorId("compareAtPrice") : `${FIELD_IDS.compareAtPrice}-hint`}
            disabled={isBusy}
            {...form.register("compareAtPrice", { setValueAs: (value) => normalizeDecimalInput(value) || null })}
          />
          <span className="whitespace-nowrap rounded-sm bg-surface-2 px-2 py-1 text-sm font-semibold tabular-nums text-ink">{currency}</span>
        </div>
        {showError("compareAtPrice") ? null : (
          <p id={`${FIELD_IDS.compareAtPrice}-hint`} className="text-xs text-ink-soft">
            {labels.hints.compareAtPrice}
          </p>
        )}
        {showError("compareAtPrice") ? <FormFieldError id={errorId("compareAtPrice")} message={tRoot(resolvePackageFieldKey(errors.compareAtPrice))} /> : null}
      </div>
      {session.data?.data.role === "OWNER" && <PackageCostField form={form} isBusy={isBusy} currency={currency} />}
      <div className="space-y-1.5 sm:col-span-2">
        <label htmlFor={FIELD_IDS.saleEndsAt} className="block text-sm font-semibold text-ink" dir="ltr">
          {labels.fields.saleEndsAt}
        </label>
        <Input
          id={FIELD_IDS.saleEndsAt}
          type="datetime-local"
          dir="ltr"
          className={FORM_CONTROL_INTERACTION_CLASS}
          hasError={showError("saleEndsAt")}
          aria-invalid={showError("saleEndsAt")}
          aria-describedby={describedBy("saleEndsAt")}
          disabled={isBusy}
          {...form.register("saleEndsAt", { setValueAs: toIsoDateTime })}
        />
        {showError("saleEndsAt") ? <FormFieldError id={errorId("saleEndsAt")} message={tRoot(resolvePackageFieldKey(errors.saleEndsAt))} /> : null}
      </div>
    </div>
  );
};

export default memo(PackagePriceFields);
