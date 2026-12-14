"use client";

import type { UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";
import type { TCouponForm } from "@/validation/adminCouponForm";
import { FormCheckbox } from "../Products/Form/FormCheckbox";
import FormFieldError from "../Products/Form/FormFieldError";

interface IProps {
  form: UseFormReturn<TCouponForm>;
  isBusy: boolean;
}

const CouponFields = ({ form, isBusy }: IProps) => {
  const t = useTranslations();
  const errors = form.formState.errors;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block text-sm font-medium text-ink sm:col-span-2">
        {t("dashboard.promotions.fields.code")}
        <Input dir="ltr" className="mt-1 uppercase" disabled={isBusy} {...form.register("code")} />
        <span className="mt-1 block text-xs text-ink-soft">{t("dashboard.promotions.hints.code")}</span>
        {errors.code ? (
          <FormFieldError id="coupon-code-error" message={t(errors.code.message ?? "dashboard.validation.required")} />
        ) : null}
      </label>

      <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.couponUsageLimit")}
        <Input type="number" min={1} dir="ltr" className="mt-1" disabled={isBusy} {...form.register("usageLimit")} />
        {errors.usageLimit ? (
          <FormFieldError id="coupon-usageLimit-error" message={t(errors.usageLimit.message ?? "dashboard.validation.integerFormat")} />
        ) : null}
      </label>

      <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.usageLimitPerCustomer")}
        <Input type="number" min={1} dir="ltr" className="mt-1" disabled={isBusy} {...form.register("perCustomerLimit")} />
        {errors.perCustomerLimit ? (
          <FormFieldError id="coupon-perCustomerLimit-error" message={t(errors.perCustomerLimit.message ?? "dashboard.validation.integerFormat")} />
        ) : null}
      </label>

      <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.startsAt")}
        <Input type="datetime-local" dir="ltr" className="mt-1" disabled={isBusy} {...form.register("startsAt")} />
        {errors.startsAt ? (
          <FormFieldError id="coupon-startsAt-error" message={t(errors.startsAt.message ?? "dashboard.validation.dateTime")} />
        ) : null}
      </label>

      <label className="block text-sm font-medium text-ink">
        {t("dashboard.promotions.fields.endsAt")}
        <Input type="datetime-local" dir="ltr" className="mt-1" disabled={isBusy} {...form.register("endsAt")} />
        {errors.endsAt ? (
          <FormFieldError id="coupon-endsAt-error" message={t(errors.endsAt.message ?? "dashboard.validation.dateTime")} />
        ) : null}
      </label>

      <p className="text-xs text-ink-soft sm:col-span-2">{t("dashboard.promotions.hints.couponLimits")}</p>

      <label className="flex items-center gap-2 self-end text-sm font-medium text-ink">
        <FormCheckbox disabled={isBusy} {...form.register("isActive")} />
        {t("dashboard.promotions.fields.isActive")}
      </label>
    </div>
  );
};

export default CouponFields;
