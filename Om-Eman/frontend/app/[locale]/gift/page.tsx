import { setRequestLocale, getTranslations } from "next-intl/server";
import { isLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";
import GiftPage from "@/components/ECommerce/Gift/GiftPage";
import "@/styles/gift.css";

interface IProps { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: IProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "gift" });
  return { ...buildMetadata({ title: t("title"), description: t("intro"), path: "/gift", isNoIndex: true,
    locale: isLocale(locale) ? locale : "ar" }), referrer: "no-referrer" as const };
}

export default async function Page({ params }: IProps) {
  setRequestLocale((await params).locale);
  return <GiftPage />;
}
