"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";
import type { IIncentiveFormValues } from "@/lib/commerceSettings/formTypes";
import { FormCheckbox } from "../Products/Form/FormCheckbox";
import { FormSelect } from "../Products/Form/FormSelect";
import FieldRow from "./FieldRow";

interface IProps {
  register: UseFormRegister<IIncentiveFormValues>;
  errors: FieldErrors<IIncentiveFormValues>;
  isPercentage: boolean;
  disabled: boolean;
}

const IncentiveFields = ({ register, errors, isPercentage, disabled }: IProps) => {
  // 1- state
  const t = useTranslations();
  const message = (key?: string): string | undefined => (key ? t(key) : undefined);
  const c = (key: string) => t(`dashboard.commerce.fields.${key}`);

  // 2- handlers

  // 3- render
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="flex items-center gap-2 text-sm font-medium text-ink sm:col-span-2">
        <FormCheckbox disabled={disabled} {...register("enabled")} />
        {c("enabled")}
      </label>
      <FieldRow label={c("type")} error={message(errors.type?.message)}>
        <FormSelect hasError={Boolean(errors.type)} disabled={disabled} {...register("type")}>
          <option value="">{c("typePlaceholder")}</option>
          <option value="PERCENTAGE">{c("typePercentage")}</option>
          <option value="FIXED_AMOUNT">{c("typeFixed")}</option>
        </FormSelect>
      </FieldRow>
      <FieldRow
        label={c("value")}
        hint={c(isPercentage ? "valuePercentHint" : "valueFixedHint")}
        error={message(errors.value?.message)}
      >
        <Input dir="ltr" inputMode="decimal" hasError={Boolean(errors.value)} disabled={disabled} {...register("value")} />
      </FieldRow>
      <FieldRow label={c("minOrder")} hint={c("minOrderHint")} error={message(errors.minOrderSubtotal?.message)}>
        <Input dir="ltr" inputMode="decimal" hasError={Boolean(errors.minOrderSubtotal)} disabled={disabled} {...register("minOrderSubtotal")} />
      </FieldRow>
      <FieldRow label={c("maxDiscount")} hint={c("maxDiscountHint")} error={message(errors.maxDiscountAmount?.message)}>
        <Input dir="ltr" inputMode="decimal" hasError={Boolean(errors.maxDiscountAmount)} disabled={disabled} {...register("maxDiscountAmount")} />
      </FieldRow>
    </div>
  );
};

export default IncentiveFields;
