import { Suspense } from "react";
import OrderDetailSection from "@/components/Dashboard/Orders/OrderDetailSection";
import OrderDetailSkeleton from "@/components/Skelton/OrderDetailSkeleton";
import { generateOrderDetailMetadata } from "../metadata";

export { generateOrderDetailMetadata as generateMetadata };

interface IProps {
  params: Promise<{ locale: string; id: string }>;
}

const OrderDetailPage = ({ params }: IProps) => (
  <Suspense fallback={<OrderDetailSkeleton />}>
    <OrderDetailSection params={params} />
  </Suspense>
);

export default OrderDetailPage;
