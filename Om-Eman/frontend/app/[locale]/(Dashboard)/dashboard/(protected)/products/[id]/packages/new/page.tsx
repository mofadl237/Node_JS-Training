import { Suspense } from "react";
import PackageFormGate from "@/components/Dashboard/Packages/PackageFormGate";
import PackageFormSkeleton from "@/components/Skelton/PackageFormSkeleton";
import { generatePackageNewMetadata as generateMetadata } from "../../../metadata";

export { generateMetadata };

interface IProps {
  params: Promise<{ locale: string; id: string }>;
}

const NewPackagePage = ({ params }: IProps) => (
  <Suspense fallback={<PackageFormSkeleton />}>
    <PackageFormGate params={params} />
  </Suspense>
);

export default NewPackagePage;
