import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { normalizeAdminProductsQuery } from "@/lib/adminProductsQuery";
import { isLocale } from "@/lib/locale";
import ProductsSection from "./ProductsSection";

interface IProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const ProductsSectionGate = async ({ params, searchParams }: IProps) => {
  const [{ locale }, rawQuery] = await Promise.all([params, searchParams]);
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const query = normalizeAdminProductsQuery(rawQuery);
  return <ProductsSection locale={safeLocale} query={query} />;
};

export default ProductsSectionGate;
