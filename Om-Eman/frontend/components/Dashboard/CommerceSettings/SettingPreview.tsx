"use client";

import { useTranslations } from "next-intl";
import type { IPreviewLine } from "@/lib/commerceSettings/preview";

interface IProps {
  lines: IPreviewLine[] | null;
}

const SettingPreview = ({ lines }: IProps) => {
  // 1- state
  const t = useTranslations();
  const currency = t("common.currencyEgp");

  // 2- handlers

  // 3- render
  return (
    <div className="rounded-sm bg-surface-2 p-3 text-sm text-ink" aria-live="polite">
      <p className="font-medium">{t("dashboard.commerce.preview.title")}</p>
      {lines === null ? (
        <p className="mt-1 text-ink-soft">{t("dashboard.commerce.preview.incomplete")}</p>
      ) : (
        <ul className="mt-1 list-disc space-y-1 ps-5 text-ink-soft">
          {lines.map((line) => (
            <li key={line.key}>
              {t(`dashboard.commerce.preview.${line.key}`, { ...line.values, currency })}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SettingPreview;
