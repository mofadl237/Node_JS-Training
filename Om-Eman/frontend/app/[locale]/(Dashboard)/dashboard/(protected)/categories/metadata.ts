import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { isLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";

export const generateCategoriesMetadata = async ({ params }: { params: Promise<{ locale: string }>; }): Promise<Metadata> => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale });
  return buildMetadata({ locale: safeLocale, path: "/dashboard/categories", title: t("dashboard.meta.categoriesTitle"), description: t("dashboard.meta.categoriesDescription"), isNoIndex: true });
};
