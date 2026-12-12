import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { isLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";

interface IProps {
  params: Promise<{ locale: string }>;
}

export const generatePaymentMethodsMetadata = async ({ params }: IProps): Promise<Metadata> => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "dashboard.paymentDestinations" });
  return buildMetadata({ title: t("title"), description: t("description"), path: "/dashboard/payments/methods", locale: safeLocale, isNoIndex: true });
};
