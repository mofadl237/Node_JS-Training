"use client";

import { useTranslations } from "next-intl";
import type { IMerchantSelectors, TSelectorKind } from "@/interface";
import type { TLocale } from "@/lib/locale";
import type { TSelectorField } from "@/validation/adminMerchantSettingsFields";
import SelectorPicker from "./SelectorPicker";

interface IProps {
  values: IMerchantSelectors;
  locale: TLocale;
  disabled: boolean;
  hint: string;
  onChange: (field: TSelectorField, ids: string[]) => void;
}

interface IRow {
  kind: TSelectorKind;
  include: TSelectorField;
  exclude: TSelectorField;
}

const ROWS: readonly IRow[] = [
  { kind: "product", include: "productIds", exclude: "excludeProductIds" },
  { kind: "package", include: "productPackageIds", exclude: "excludeProductPackageIds" },
  { kind: "category", include: "categoryIds", exclude: "excludeCategoryIds" },
  { kind: "subcategory", include: "subcategoryIds", exclude: "excludeSubcategoryIds" },
];

const EligibilityFields = ({ values, locale, disabled, hint, onChange }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.commerce.eligibility");

  // 2- handlers

  // 3- render
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-ink">{t("title")}</legend>
      <p className="text-xs text-ink-soft">{hint}</p>
      <div className="grid gap-3 lg:grid-cols-2">
        {ROWS.map((row) => (
          <SelectorPicker
            key={row.include}
            kind={row.kind}
            label={t(`include.${row.kind}`)}
            selected={values[row.include]}
            locale={locale}
            disabled={disabled}
            onChange={(ids) => onChange(row.include, ids)}
          />
        ))}
        {ROWS.map((row) => (
          <SelectorPicker
            key={row.exclude}
            kind={row.kind}
            label={t(`exclude.${row.kind}`)}
            selected={values[row.exclude]}
            locale={locale}
            disabled={disabled}
            onChange={(ids) => onChange(row.exclude, ids)}
          />
        ))}
      </div>
    </fieldset>
  );
};

export default EligibilityFields;
