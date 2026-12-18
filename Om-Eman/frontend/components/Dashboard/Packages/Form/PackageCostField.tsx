"use client";

import { useTranslations } from "next-intl";
import { useWatch, type UseFormReturn } from "react-hook-form";
import FormFieldError from "@/components/Dashboard/Products/Form/FormFieldError";
import { normalizeDecimalInput } from "@/lib/normalizeDigits";
import { packageMargin } from "@/lib/packageMargin";
import type { TPackageForm } from "@/validation/adminPackageForm";
import MoneyInput from "./MoneyInput";

interface IProps {
  form: UseFormReturn<TPackageForm>;
  isBusy: boolean;
  currency: string;
}

const PackageCostField = ({ form, isBusy, currency }: IProps) => {
  const t = useTranslations("dashboard.profit");
  const [sale, cost, list] = useWatch({ control: form.control, name: ["sellingPrice", "costPrice", "compareAtPrice"] });
  const preview = packageMargin(sale, cost, list);
  const error = form.formState.errors.costPrice;
  return (
    <div className="space-y-3 rounded-md border border-primary/20 bg-primary/5 p-4 sm:col-span-2">
      <label className="block space-y-1 text-sm font-semibold">
        <span>{t("unitCost")} ({currency})</span>
        <MoneyInput disabled={isBusy} hasError={Boolean(error)} aria-invalid={Boolean(error)}
          {...form.register("costPrice", { setValueAs: (value) => normalizeDecimalInput(value) || null })} />
      </label>
      {error && <FormFieldError id="package-cost-error" message={t("invalidCost")} />}
      <p className="text-xs text-ink-soft">{t(preview ? "preview" : "costHint")}</p>
      {preview && (
        <dl className="grid grid-cols-2 gap-3 motion-safe:animate-page-in md:grid-cols-4">
          {(["discount", "profit", "partner", "owner"] as const).map((key) => (
            <div key={key}>
              <dt className="text-xs text-ink-soft">{t(key)}</dt>
              <dd className="font-semibold tabular-nums"><bdi>{preview[key]}</bdi> {currency}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
};

export default PackageCostField;
