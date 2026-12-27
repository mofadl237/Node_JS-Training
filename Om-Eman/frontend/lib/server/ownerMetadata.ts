import { getTranslations } from "next-intl/server";
import { isLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";

export type TOwnerPage = "employees" | "inventory" | "expenses" | "campaigns";
export interface IOwnerParams { params: Promise<{ locale: string }> }

export const ownerMetadata = (page: TOwnerPage) => async ({ params }: IOwnerParams) => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : "ar";
  const t = await getTranslations({ locale: safeLocale, namespace: "dashboard" });
  return buildMetadata({ title: t(`nav.${page}`), description: t(`operations.${page}.intro`),
    locale: safeLocale, path: `/dashboard/${page}`, isNoIndex: true });
};
