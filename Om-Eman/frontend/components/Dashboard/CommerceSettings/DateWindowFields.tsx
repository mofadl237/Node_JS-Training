"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";
import type { IIncentiveFormValues } from "@/lib/commerceSettings/formTypes";
import FieldRow from "./FieldRow";

interface IProps {
  register: UseFormRegister<IIncentiveFormValues>;
  errors: FieldErrors<IIncentiveFormValues>;
  disabled: boolean;
}

const DateWindowFields = ({ register, errors, disabled }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.commerce.fields");
  const tRoot = useTranslations();
  const message = (key?: string): string | undefined => (key ? tRoot(key) : undefined);

  // 2- handlers

  // 3- render
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold text-ink">{t("windowTitle")}</legend>
      <p className="text-xs text-ink-soft">{t("windowHint")}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldRow label={t("startsAt")} error={message(errors.startsAt?.message)}>
          <Input type="datetime-local" dir="ltr" hasError={Boolean(errors.startsAt)} disabled={disabled} {...register("startsAt")} />
        </FieldRow>
        <FieldRow label={t("endsAt")} error={message(errors.endsAt?.message)}>
          <Input type="datetime-local" dir="ltr" hasError={Boolean(errors.endsAt)} disabled={disabled} {...register("endsAt")} />
        </FieldRow>
      </div>
    </fieldset>
  );
};

export default DateWindowFields;
