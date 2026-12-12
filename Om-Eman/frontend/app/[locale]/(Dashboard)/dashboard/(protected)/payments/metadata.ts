import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { isLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";

interface IProps {
  params: Promise<{ locale: string }>;
}

export const generatePaymentsMetadata = async ({ params }: IProps): Promise<Metadata> => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "dashboard.paymentQueue" });
  return buildMetadata({
    title: t("title"), description: t("subtitle"), path: "/dashboard/payments", locale: safeLocale, isNoIndex: true,
  });
};
