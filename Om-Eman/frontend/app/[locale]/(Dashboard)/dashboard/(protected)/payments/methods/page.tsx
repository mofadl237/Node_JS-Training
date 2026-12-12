import { Suspense } from "react";
import PaymentMethodsSection from "@/components/Dashboard/Payments/Methods/PaymentMethodsSection";
import { Skeleton } from "@/components/ui/Skeleton";

export { generatePaymentMethodsMetadata as generateMetadata } from "./metadata";

interface IProps {
  params: Promise<{ locale: string }>;
}

const PaymentMethodsPage = ({ params }: IProps) => (
  <Suspense fallback={<Skeleton className="h-48 w-full rounded-md" />}>
    <PaymentMethodsSection params={params} />
  </Suspense>
);

export default PaymentMethodsPage;
