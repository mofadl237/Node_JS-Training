import { Suspense } from "react";
import ImagesSectionGate from "@/components/Dashboard/Products/Images/ImagesSectionGate";
import ImagesGridSkeleton from "@/components/Skelton/ImagesGridSkeleton";
import { generateProductImagesMetadata as generateMetadata } from "../../metadata";

export { generateMetadata };

interface IProps {
  params: Promise<{ locale: string; id: string }>;
}

const ImagesPage = ({ params }: IProps) => (
  <Suspense fallback={<ImagesGridSkeleton />}>
    <ImagesSectionGate params={params} />
  </Suspense>
);

export default ImagesPage;
