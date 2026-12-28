"use client";

import { useWatch, type UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";
import { SHIPPING_MODES } from "@/validation/adminPromotion";
import { normalizeDecimalInput } from "@/lib/normalizeDigits";
import type { TPromotionForm } from "@/validation/adminPromotionForm";
import { FormCheckbox } from "../Products/Form/FormCheckbox";
import FormFieldError from "../Products/Form/FormFieldError";
import { FormSelect } from "../Products/Form/FormSelect";
import { FormTextarea } from "../Products/Form/FormTextarea";

interface IProps {
  form: UseFormReturn<TPromotionForm>;
  isBusy: boolean;
  shippingOnly?: boolean;
}

const PromotionFields = ({ form, isBusy, shippingOnly = false }: IProps) => {
  const t = useTranslations();
  const errors = form.formState.errors;
  const discountType = useWatch({ control: form.control, name: "discountType" });
  const shipping = discountType !== "PERCENTAGE" && discountType !== "FIXED";
  const fixedPrice = discountType === "SET_PRICE";

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block text-sm font-medium text-ink sm:col-span-2">
        {t("dashboard.promotions.fields.name")}
        <Input className="mt-1" disabled={isBusy} {...form.register("name")} />
        {errors.name ? (
          <FormFieldError id="promotion-name-error" message={t(errors.name.message ?? "dashboard.validation.required")} />
        ) : null}
      </label>

      <label className="block text-sm font-medium text-ink sm:col-span-2">
        {t("dashboard.promotions.fields.description")}
        <FormTextarea className="mt-1" disabled={isBusy} {...form.register("description")} />
        {errors.description ? (
          <FormFieldError id="promotion-description-error" message={t(errors.description.message ?? "dashboard.validation.required")} />
        ) : null}
      </label>

      <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.discountType")}
        <FormSelect className="mt-1" disabled={isBusy} {...form.register("discountType", {
          onChange: (event) => { if (event.target.value === "SET_PRICE") form.setValue("maxDiscountAmount", ""); },
        })}>
          {!shippingOnly ? (
            <optgroup label={t("dashboard.promotions.shipping.products")}>
              <option value="PERCENTAGE">{t("dashboard.promotions.discountTypes.percentage")}</option>
              <option value="FIXED">{t("dashboard.promotions.discountTypes.fixed")}</option>
            </optgroup>
          ) : null}
          <optgroup label={t("dashboard.promotions.shipping.title")}>
            {SHIPPING_MODES.map((mode) => <option key={mode} value={mode}>{t(`dashboard.promotions.shipping.${mode}`)}</option>)}
          </optgroup>
        </FormSelect>
      </label>

      <label className="block text-sm font-medium text-ink">
        {t(fixedPrice ? "dashboard.promotions.shipping.finalPrice" : "dashboard.promotions.fields.value")}
        <Input inputMode="decimal" dir="ltr" className="mt-1" disabled={isBusy} {...form.register("value", { setValueAs: normalizeDecimalInput })} />
        <span className="mt-1 block text-xs text-ink-soft">
          {shipping ? t(`dashboard.promotions.shipping.hints.${discountType}`) :
            t(discountType === "PERCENTAGE" ? "dashboard.promotions.hints.percentValue" : "dashboard.promotions.hints.fixedValue")}
        </span>
        {errors.value ? (
          <FormFieldError id="promotion-value-error" message={t(errors.value.message ?? "dashboard.validation.decimalFormat")} />
        ) : null}
      </label>

      <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.minOrderValue")}
        <Input inputMode="decimal" dir="ltr" className="mt-1" disabled={isBusy} {...form.register("minOrderValue", { setValueAs: normalizeDecimalInput })} />
        {errors.minOrderValue && <FormFieldError id="promotion-min-error" message={t("dashboard.validation.decimalFormat")} />}
        <span className="mt-1 block text-xs text-ink-soft">{t("dashboard.promotions.hints.optional")}</span>
      </label>

      {shipping && <p className="rounded-md bg-card-2 p-3 text-sm leading-6 sm:col-span-2">{t("dashboard.promotions.shipping.rule")}</p>}
      {!fixedPrice && <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.maxDiscountAmount")}
        <Input inputMode="decimal" dir="ltr" className="mt-1" disabled={isBusy} {...form.register("maxDiscountAmount", { setValueAs: normalizeDecimalInput })} />
        <span className="mt-1 block text-xs text-ink-soft">{t("dashboard.promotions.hints.optional")}</span>
        {errors.maxDiscountAmount && <FormFieldError id="promotion-max-error" message={t("dashboard.validation.decimalFormat")} />}
      </label>}

      <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.startsAt")}
        <Input type="datetime-local" dir="ltr" className="mt-1" disabled={isBusy} {...form.register("startsAt")} />
        {errors.startsAt ? (
          <FormFieldError id="promotion-startsAt-error" message={t(errors.startsAt.message ?? "dashboard.validation.dateTime")} />
        ) : null}
      </label>

      <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.endsAt")}
        <Input type="datetime-local" dir="ltr" className="mt-1" disabled={isBusy} {...form.register("endsAt")} />
        {errors.endsAt ? (
          <FormFieldError id="promotion-endsAt-error" message={t(errors.endsAt.message ?? "dashboard.validation.dateTime")} />
        ) : null}
      </label>

      <p className="text-xs text-ink-soft sm:col-span-2">{t("dashboard.promotions.hints.cairoTime")}</p>

      <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.usageLimitTotal")}
        <Input type="number" min={1} dir="ltr" className="mt-1" disabled={isBusy} {...form.register("usageLimitTotal")} />
        {errors.usageLimitTotal ? (
          <FormFieldError id="promotion-usageLimitTotal-error" message={t(errors.usageLimitTotal.message ?? "dashboard.validation.integerFormat")} />
        ) : null}
      </label>

      <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.usageLimitPerCustomer")}
        <Input type="number" min={1} dir="ltr" className="mt-1" disabled={isBusy} {...form.register("usageLimitPerCustomer")} />
        {errors.usageLimitPerCustomer ? (
          <FormFieldError id="promotion-usageLimitPerCustomer-error" message={t(errors.usageLimitPerCustomer.message ?? "dashboard.validation.integerFormat")} />
        ) : null}
      </label>

      <label className="flex items-center gap-2 self-end text-sm font-medium text-ink">
        <FormCheckbox disabled={isBusy} {...form.register("isActive")} />
        {t("dashboard.promotions.fields.isActive")}
      </label>
    </div>
  );
};

export default PromotionFields;
