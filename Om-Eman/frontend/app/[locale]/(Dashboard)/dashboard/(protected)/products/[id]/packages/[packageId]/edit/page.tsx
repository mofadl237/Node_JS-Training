import { Suspense } from "react";
import PackageFormGate from "@/components/Dashboard/Packages/PackageFormGate";
import PackageFormSkeleton from "@/components/Skelton/PackageFormSkeleton";
import { generatePackageEditMetadata as generateMetadata } from "../../../../metadata";

export { generateMetadata };

interface IProps {
  params: Promise<{ locale: string; id: string; packageId: string }>;
}

const EditPackagePage = ({ params }: IProps) => (
  <Suspense fallback={<PackageFormSkeleton />}>
    <PackageFormGate params={params} />
  </Suspense>
);

export default EditPackagePage;
