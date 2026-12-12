import { Suspense } from "react";
import PaymentsSectionGate from "@/components/Dashboard/Payments/PaymentsSectionGate";
import PaymentsQueueSkeleton from "@/components/Skelton/PaymentsQueueSkeleton";

export { generatePaymentsMetadata as generateMetadata } from "./metadata";

interface IProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const PaymentsPage = (props: IProps) => (
  <Suspense fallback={<PaymentsQueueSkeleton />}>
    <PaymentsSectionGate {...props} />
  </Suspense>
);

export default PaymentsPage;
