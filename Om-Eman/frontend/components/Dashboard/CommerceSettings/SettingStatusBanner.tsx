"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/Badge";
import type { TMerchantSettingStatus } from "@/interface";
import { formatCairoDateTime } from "@/lib/cairoTime";
import type { TLocale } from "@/lib/locale";

interface IProps {
  status: TMerchantSettingStatus;
  configVersion: string | null;
  updatedAt: string | null;
  locale: TLocale;
}

const VARIANT = {
  OK: "primary",
  DISABLED: "neutral",
  MISSING: "outline",
  INVALID: "accent",
} as const;

const SettingStatusBanner = ({ status, configVersion, updatedAt, locale }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.commerce");

  // 2- handlers

  // 3- render
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
      <Badge variant={VARIANT[status]}>{t(`status.${status}`)}</Badge>
      <Badge variant="outline">{t("enforced")}</Badge>
      {status === "INVALID" ? (
        <span role="alert" className="text-danger">{t("statusInvalidHint")}</span>
      ) : null}
      {updatedAt ? (
        <span>
          {t("updatedAt", { date: formatCairoDateTime(updatedAt, locale) })}
          {configVersion ? ` · ${t("configVersion", { version: configVersion })}` : ""}
        </span>
      ) : (
        <span>{t("neverSaved")}</span>
      )}
    </div>
  );
};

export default SettingStatusBanner;
