import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { invoicePrintPath } from "@/lib/invoicePrintPath";
import { isLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";

interface IProps {
  params: Promise<{ locale: string; id: string; invoiceId: string }>;
}

export const generateInvoicePrintMetadata = async ({ params }: IProps): Promise<Metadata> => {
  const { locale, id, invoiceId } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "dashboard.orders.invoice.print" });

  return buildMetadata({
    title: t("preview"),
    description: t("description"),
    path: invoicePrintPath(id, invoiceId),
    locale: safeLocale,
    isNoIndex: true,
  });
};
