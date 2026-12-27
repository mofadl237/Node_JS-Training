import { setRequestLocale, getTranslations } from "next-intl/server";
import { isLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";
import Unsubscribe from "@/components/ECommerce/Account/Unsubscribe";

interface IProps { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: IProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "account.offers" });
  return buildMetadata({ title: t("unsubscribe"), description: t("note"), path: "/unsubscribe", isNoIndex: true,
    locale: isLocale(locale) ? locale : "ar" });
}

export default async function Page({ params }: IProps) {
  setRequestLocale((await params).locale);
  return <Unsubscribe />;
}
