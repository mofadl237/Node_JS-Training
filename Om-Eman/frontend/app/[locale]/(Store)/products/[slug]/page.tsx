import { Suspense } from "react";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ProductDetails } from "@/components/ECommerce/Product/ProductDetails";
import { ProductDetailsSkeleton } from "@/components/Skelton/ProductDetailsSkeleton";
import { isStoreProductSlug } from "@/lib/storeSlug";

export { generateMetadata } from "./metadata";

interface IProps {
  params: Promise<{ locale: string; slug: string }>;
}

export default function ProductPage({ params }: IProps) {
  return (
    <Suspense fallback={<ProductDetailsSkeleton />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}

const ProductPageContent = async ({ params }: IProps) => {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  if (!isStoreProductSlug(slug)) notFound();

  return <ProductDetails locale={locale} slug={slug} />;
};
