import { Suspense } from "react";
import OrdersSectionGate from "@/components/Dashboard/Orders/OrdersSectionGate";
import OrdersTableSkeleton from "@/components/Skelton/OrdersTableSkeleton";
import { generateOrdersMetadata } from "./metadata";

export { generateOrdersMetadata as generateMetadata };

interface IProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const OrdersPage = ({ params, searchParams }: IProps) => (
  <Suspense fallback={<OrdersTableSkeleton />}>
    <OrdersSectionGate params={params} searchParams={searchParams} />
  </Suspense>
);

export default OrdersPage;
