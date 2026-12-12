import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { isLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";

interface IListProps {
  params: Promise<{ locale: string }>;
}

interface IDetailProps {
  params: Promise<{ locale: string; id: string }>;
}

export const generateOrdersMetadata = async ({ params }: IListProps): Promise<Metadata> => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "dashboard.orders.meta" });
  return buildMetadata({
    title: t("title"),
    description: t("description"),
    path: "/dashboard/orders",
    locale: safeLocale,
    isNoIndex: true,
  });
};

export const generateOrderDetailMetadata = async ({ params }: IDetailProps): Promise<Metadata> => {
  const { locale, id } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "dashboard.orders.meta" });
  return buildMetadata({
    title: t("detailTitle"),
    description: t("detailDescription"),
    path: `/dashboard/orders/${encodeURIComponent(id)}`,
    locale: safeLocale,
    isNoIndex: true,
  });
};
