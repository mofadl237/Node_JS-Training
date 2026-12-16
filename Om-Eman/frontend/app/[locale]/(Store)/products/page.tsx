import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { CatalogSection } from "@/components/ECommerce/Catalog/CatalogSection";
import { CatalogSkeleton } from "@/components/Skelton/CatalogSkeleton";
import { catalogParams, normalizeCatalogSearchParams } from "@/lib/catalogQuery";

export { generateMetadata } from "./metadata";

interface IProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function ProductsPage({ params, searchParams }: IProps) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <ProductsPageContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

const ProductsPageContent = async ({ params, searchParams }: IProps) => {
  const [{ locale }, rawSearchParams] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const query = normalizeCatalogSearchParams(rawSearchParams);
  const queryKey = catalogParams(query).toString();

  return <CatalogSection key={queryKey} locale={locale} query={query} />;
};
