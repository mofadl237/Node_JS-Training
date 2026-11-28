import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import DashboardOverviewSection from "@/components/Dashboard/Shell/DashboardOverviewSection";
import { routing } from "@/i18n/routing";
import { isLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";

interface IProps {
  params: Promise<{ locale: string }>;
}

const resolveLocale = async ({ params }: IProps) => {
  const { locale } = await params;
  return isLocale(locale) ? locale : routing.defaultLocale;
};

export async function generateMetadata({ params }: IProps): Promise<Metadata> {
  const locale = await resolveLocale({ params });
  const t = await getTranslations({ locale, namespace: "dashboard.overview.meta" });
  return buildMetadata({ title: t("title"), description: t("description"), path: "/dashboard", locale, isNoIndex: true });
}

const DashboardPage = async ({ params }: IProps) => {
  const locale = await resolveLocale({ params });
  setRequestLocale(locale);
  return <DashboardOverviewSection />;
};
export default DashboardPage;
