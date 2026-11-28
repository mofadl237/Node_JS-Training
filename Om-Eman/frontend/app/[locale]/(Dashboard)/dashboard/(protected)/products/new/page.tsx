import { Suspense } from "react";
import ProductFormGate from "@/components/Dashboard/Products/Form/ProductFormGate";
import ProductFormSkeleton from "@/components/Skelton/ProductFormSkeleton";
import { generateProductNewMetadata as generateMetadata } from "../metadata";

export { generateMetadata };

interface IProps {
  params: Promise<{ locale: string }>;
}

const NewProductPage = ({ params }: IProps) => (
  <Suspense fallback={<ProductFormSkeleton />}>
    <ProductFormGate params={params} />
  </Suspense>
);

export default NewProductPage;
