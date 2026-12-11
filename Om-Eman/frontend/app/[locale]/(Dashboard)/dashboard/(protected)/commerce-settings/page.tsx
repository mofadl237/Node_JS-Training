import { Suspense } from "react";
import CommerceSettingsGate from "@/components/Dashboard/CommerceSettings/CommerceSettingsGate";
import ImagesGridSkeleton from "@/components/Skelton/ImagesGridSkeleton";
import { generateCommerceSettingsMetadata } from "./metadata";

export { generateCommerceSettingsMetadata as generateMetadata };

interface IProps { params: Promise<{ locale: string }>; }
const CommerceSettingsPage = ({ params }: IProps) => (
  <Suspense fallback={<ImagesGridSkeleton />}>
    <CommerceSettingsGate params={params} />
  </Suspense>
);
export default CommerceSettingsPage;
