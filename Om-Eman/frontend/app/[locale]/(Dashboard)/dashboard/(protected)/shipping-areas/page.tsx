import { Suspense } from "react";
import ShippingSectionGate from "@/components/Dashboard/Shipping/ShippingSectionGate";
import { CategoriesSkeleton } from "@/components/Skelton/CategoriesSkeleton";
import { generateShippingAreasMetadata } from "./metadata";

export { generateShippingAreasMetadata as generateMetadata };

interface IProps {
  params: Promise<{ locale: string }>;
}

const ShippingAreasPage = ({ params }: IProps) => (
  <Suspense fallback={<CategoriesSkeleton />}>
    <ShippingSectionGate params={params} />
  </Suspense>
);

export default ShippingAreasPage;
