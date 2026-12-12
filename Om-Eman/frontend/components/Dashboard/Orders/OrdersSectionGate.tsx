import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { normalizeAdminOrdersQuery } from "@/lib/adminOrdersQuery";
import { isLocale } from "@/lib/locale";
import OrdersSection from "./OrdersSection";

interface IProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const OrdersSectionGate = async ({ params, searchParams }: IProps) => {
  const [{ locale }, rawQuery] = await Promise.all([params, searchParams]);
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const query = normalizeAdminOrdersQuery(rawQuery);
  return <OrdersSection locale={safeLocale} query={query} />;
};

export default OrdersSectionGate;
