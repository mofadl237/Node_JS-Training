import { Suspense } from "react";
import ProductsSectionGate from "@/components/Dashboard/Products/ProductsSectionGate";
import ProductsTableSkeleton from "@/components/Skelton/ProductsTableSkeleton";
import { generateProductsMetadata } from "./metadata";

export { generateProductsMetadata as generateMetadata };

interface IProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const ProductsPage = ({ params, searchParams }: IProps) => (
  <Suspense fallback={<ProductsTableSkeleton />}>
    <ProductsSectionGate params={params} searchParams={searchParams} />
  </Suspense>
);

export default ProductsPage;
