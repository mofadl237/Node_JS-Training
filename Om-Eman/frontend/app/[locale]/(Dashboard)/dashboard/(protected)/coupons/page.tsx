import { Suspense } from "react";
import PromotionsSectionGate from "@/components/Dashboard/Promotions/PromotionsSectionGate";
import { CategoriesSkeleton } from "@/components/Skelton/CategoriesSkeleton";
import { generatePromotionsMetadata } from "./metadata";

export { generatePromotionsMetadata as generateMetadata };

interface IProps {
  params: Promise<{ locale: string }>;
}

const CouponsPage = ({ params }: IProps) => (
  <Suspense fallback={<CategoriesSkeleton />}>
    <PromotionsSectionGate params={params} />
  </Suspense>
);

export default CouponsPage;
