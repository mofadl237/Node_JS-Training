import { Suspense } from "react";
import PackagesSectionGate from "@/components/Dashboard/Products/Packages/PackagesSectionGate";
import PackagesTableSkeleton from "@/components/Skelton/PackagesTableSkeleton";
import { generateProductPackagesMetadata as generateMetadata } from "../../metadata";

export { generateMetadata };

interface IProps {
  params: Promise<{ locale: string; id: string }>;
}

const PackagesPage = ({ params }: IProps) => (
  <Suspense fallback={<PackagesTableSkeleton />}>
    <PackagesSectionGate params={params} />
  </Suspense>
);

export default PackagesPage;
