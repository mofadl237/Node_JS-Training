import { Suspense } from "react";
import ProductFormGate from "@/components/Dashboard/Products/Form/ProductFormGate";
import ProductFormSkeleton from "@/components/Skelton/ProductFormSkeleton";
import { generateBundleMetadata as generateMetadata } from "../metadata";

export { generateMetadata };
interface IProps { params: Promise<{ locale: string }> }
export default function NewBundle({ params }: IProps) {
  return <Suspense fallback={<ProductFormSkeleton />}><ProductFormGate params={params} bundle /></Suspense>;
}
