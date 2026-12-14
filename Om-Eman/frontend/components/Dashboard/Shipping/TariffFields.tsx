"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import { FormCheckbox } from "@/components/Dashboard/Products/Form/FormCheckbox";
import FormFieldError from "@/components/Dashboard/Products/Form/FormFieldError";
import { FormSelect } from "@/components/Dashboard/Products/Form/FormSelect";
import { Input } from "@/components/ui/Input";
import type { IShippingCarrierRow } from "@/interface";
import { SELECT_CLASS, FORM_CONTROL_INTERACTION_CLASS } from "@/components/Dashboard/Products/Form/formControlClass";
import { formatDecimalText } from "@/lib/formatDecimalText";
import type { TShippingTariffForm } from "@/validation/adminShippingTariffForm";

interface IProps {
  form: UseFormReturn<TShippingTariffForm>;
  carriers: IShippingCarrierRow[];
  isBusy: boolean;
}

const TariffFields = ({ form, carriers, isBusy }: IProps) => {
  const t = useTranslations();
  const { register, control, formState } = form;
  const errors = formState.errors;
  const label = "text-sm font-medium text-ink";
  const controlClass = (hasError: boolean) => [SELECT_CLASS, FORM_CONTROL_INTERACTION_CLASS, "mt-1", hasError ? "border-danger" : ""].join(" ");

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className={label}>
        {t("dashboard.shipping.fields.carrier")}
        <FormSelect {...register("carrierId")} disabled={isBusy} hasError={Boolean(errors.carrierId)} className={controlClass(Boolean(errors.carrierId))}>
          <option value="">{t("dashboard.shipping.fields.carrierPlaceholder")}</option>
          {carriers.map((carrier) => (
            <option key={carrier.id} value={carrier.id}>
              {carrier.name} ({carrier.code})
            </option>
          ))}
        </FormSelect>
        {errors.carrierId ? <FormFieldError id="tariff-carrier-error" message={t(errors.carrierId.message ?? "dashboard.validation.required")} /> : null}
      </label>

      <label className={label}>
        {t("dashboard.shipping.fields.governorate")}
        <Input {...register("governorate")} disabled={isBusy} hasError={Boolean(errors.governorate)} className="mt-1" />
        {errors.governorate ? <FormFieldError id="tariff-governorate-error" message={t(errors.governorate.message ?? "dashboard.validation.required")} /> : null}
      </label>

      <label className={label}>
        {t("dashboard.shipping.fields.city")}
        <Input {...register("city")} disabled={isBusy} hasError={Boolean(errors.city)} className="mt-1" placeholder={t("dashboard.shipping.fields.cityPlaceholder")} />
        {errors.city ? <FormFieldError id="tariff-city-error" message={t(errors.city.message ?? "dashboard.validation.tooLong")} /> : null}
        <p className="mt-1 text-xs text-ink-soft">{t("dashboard.shipping.hints.city")}</p>
      </label>

      <label className={label}>
        {t("dashboard.shipping.fields.baseCost")}
        <Input {...register("baseCost")} disabled={isBusy} hasError={Boolean(errors.baseCost)} className="mt-1" inputMode="decimal" placeholder="0.00" />
        {errors.baseCost ? <FormFieldError id="tariff-baseCost-error" message={t(errors.baseCost.message ?? "dashboard.validation.decimalFormat")} /> : null}
        <p className="mt-1 text-xs text-ink-soft">{t("dashboard.shipping.hints.baseCost")}</p>
      </label>

      <label className={label}>
        {t("dashboard.shipping.fields.etaMinDays")}
        <Input {...register("etaMinDays")} disabled={isBusy} hasError={Boolean(errors.etaMinDays)} className="mt-1" inputMode="numeric" />
        {errors.etaMinDays ? <FormFieldError id="tariff-etaMinDays-error" message={t(errors.etaMinDays.message ?? "dashboard.validation.integerFormat")} /> : null}
      </label>

      <label className={label}>
        {t("dashboard.shipping.fields.etaMaxDays")}
        <Input {...register("etaMaxDays")} disabled={isBusy} hasError={Boolean(errors.etaMaxDays)} className="mt-1" inputMode="numeric" />
        {errors.etaMaxDays ? <FormFieldError id="tariff-etaMaxDays-error" message={t(errors.etaMaxDays.message ?? "dashboard.validation.integerFormat")} /> : null}
      </label>

      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <label className="flex items-center gap-2 text-sm font-medium text-ink">
              <FormCheckbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} disabled={isBusy} />
              {t("dashboard.shipping.fields.isActive")}
            </label>
          )}
        />
      </div>
      <p className="sm:col-span-2 text-xs text-ink-soft">
        {t("dashboard.shipping.hints.previewCost", { amount: formatDecimalText(form.watch("baseCost")) || "0" })}
      </p>
    </div>
  );
};

export default TariffFields;
