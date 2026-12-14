"use client";

import type { UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";
import type { TPromotionForm } from "@/validation/adminPromotionForm";
import { FormCheckbox } from "../Products/Form/FormCheckbox";
import FormFieldError from "../Products/Form/FormFieldError";
import { FormSelect } from "../Products/Form/FormSelect";
import { FormTextarea } from "../Products/Form/FormTextarea";

interface IProps {
  form: UseFormReturn<TPromotionForm>;
  isBusy: boolean;
}

const PromotionFields = ({ form, isBusy }: IProps) => {
  const t = useTranslations();
  const errors = form.formState.errors;
  const discountType = form.watch("discountType");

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
        <FormSelect className="mt-1" disabled={isBusy} {...form.register("discountType")}>
          <option value="PERCENTAGE">{t("dashboard.promotions.discountTypes.percentage")}</option>
          <option value="FIXED">{t("dashboard.promotions.discountTypes.fixed")}</option>
        </FormSelect>
      </label>

      <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.value")}
        <Input inputMode="decimal" dir="ltr" className="mt-1" disabled={isBusy} {...form.register("value")} />
        <span className="mt-1 block text-xs text-ink-soft">
          {t(discountType === "PERCENTAGE" ? "dashboard.promotions.hints.percentValue" : "dashboard.promotions.hints.fixedValue")}
        </span>
        {errors.value ? (
          <FormFieldError id="promotion-value-error" message={t(errors.value.message ?? "dashboard.validation.decimalFormat")} />
        ) : null}
      </label>

      <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.minOrderValue")}
        <Input inputMode="decimal" dir="ltr" className="mt-1" disabled={isBusy} {...form.register("minOrderValue")} />
        <span className="mt-1 block text-xs text-ink-soft">{t("dashboard.promotions.hints.optional")}</span>
      </label>

      <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.maxDiscountAmount")}
        <Input inputMode="decimal" dir="ltr" className="mt-1" disabled={isBusy} {...form.register("maxDiscountAmount")} />
        <span className="mt-1 block text-xs text-ink-soft">{t("dashboard.promotions.hints.optional")}</span>
      </label>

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
