import { Suspense } from "react";
import CategoriesSectionGate from "@/components/Dashboard/Categories/CategoriesSectionGate";
import ImagesGridSkeleton from "@/components/Skelton/ImagesGridSkeleton";
import { generateCategoriesMetadata } from "./metadata";

export { generateCategoriesMetadata as generateMetadata };

interface IProps { params: Promise<{ locale: string }>; }
const CategoriesPage = ({ params }: IProps) => (
  <Suspense fallback={<ImagesGridSkeleton />}>
    <CategoriesSectionGate params={params} />
  </Suspense>
);
export default CategoriesPage;
