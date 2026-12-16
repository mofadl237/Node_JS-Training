"use client";

import { useTranslations } from "next-intl";
import { FormCheckbox } from "@/components/Dashboard/Products/Form/FormCheckbox";
import FormFieldError from "@/components/Dashboard/Products/Form/FormFieldError";
import { Input } from "@/components/ui/Input";

export interface IPricingFieldValues {
  baseCost: string;
  etaMinDays: string;
  etaMaxDays: string;
  isActive: boolean;
  notes: string;
}

interface IProps {
  values: IPricingFieldValues;
  onChange: (values: IPricingFieldValues) => void;
  errors?: Partial<Record<keyof IPricingFieldValues, string>>;
  disabled?: boolean;
  includeNotes?: boolean;
}

const PricingFormFields = ({
  values,
  onChange,
  errors,
  disabled,
  includeNotes,
}: IProps) => {
  const t = useTranslations();
  const label = "block text-sm font-medium text-ink";
  const field = (key: keyof IPricingFieldValues, value: string) =>
    onChange({ ...values, [key]: value });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className={label}>
        {t("dashboard.shipping.fields.baseCost")}
        <Input
          className="mt-1"
          value={values.baseCost}
          onChange={(event) => field("baseCost", event.target.value)}
          inputMode="decimal"
          disabled={disabled}
          hasError={Boolean(errors?.baseCost)}
          placeholder="0.00"
        />
        {errors?.baseCost ? <FormFieldError id="pricing-cost-error" message={errors.baseCost} /> : null}
      </label>
      <label className={label}>
        {t("dashboard.shipping.fields.etaMinDays")}
        <Input
          className="mt-1"
          value={values.etaMinDays}
          onChange={(event) => field("etaMinDays", event.target.value)}
          inputMode="numeric"
          disabled={disabled}
          hasError={Boolean(errors?.etaMinDays)}
        />
        {errors?.etaMinDays ? <FormFieldError id="pricing-eta-min-error" message={errors.etaMinDays} /> : null}
      </label>
      <label className={label}>
        {t("dashboard.shipping.fields.etaMaxDays")}
        <Input
          className="mt-1"
          value={values.etaMaxDays}
          onChange={(event) => field("etaMaxDays", event.target.value)}
          inputMode="numeric"
          disabled={disabled}
          hasError={Boolean(errors?.etaMaxDays)}
        />
        {errors?.etaMaxDays ? <FormFieldError id="pricing-eta-max-error" message={errors.etaMaxDays} /> : null}
      </label>
      <label className="flex items-center gap-2 self-end text-sm font-medium text-ink">
        <FormCheckbox
          checked={values.isActive}
          onChange={(event) => onChange({ ...values, isActive: event.target.checked })}
          disabled={disabled}
        />
        {t(includeNotes ? "dashboard.shipping.pricing.enableBase" : "dashboard.shipping.pricing.enableOverride")}
      </label>
      <p className="text-xs text-ink-soft sm:col-span-2">{t("dashboard.shipping.pricing.etaHint")}</p>
      {includeNotes ? (
        <label className={`${label} sm:col-span-2`}>
          {t("dashboard.shipping.pricing.notes")}
          <Input
            className="mt-1"
            value={values.notes}
            onChange={(event) => field("notes", event.target.value)}
            disabled={disabled}
            maxLength={500}
          />
        </label>
      ) : null}
    </div>
  );
};

export default PricingFormFields;
