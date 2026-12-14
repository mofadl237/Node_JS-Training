import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { isLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";

export const generatePromotionsMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale });
  return buildMetadata({
    locale: safeLocale,
    path: "/dashboard/coupons",
    title: t("dashboard.meta.couponsTitle"),
    description: t("dashboard.meta.couponsDescription"),
    isNoIndex: true,
  });
};
