import { Suspense } from "react";
import InvoicePrintSection from "@/components/Dashboard/Orders/Invoice/Print/InvoicePrintSection";
import InvoicePrintSkeleton from "@/components/Skelton/InvoicePrintSkeleton";

export { generateInvoicePrintMetadata as generateMetadata } from "./metadata";

interface IProps {
  params: Promise<{ locale: string; id: string; invoiceId: string }>;
}

const InvoicePrintPage = ({ params }: IProps) => (
  <Suspense fallback={<InvoicePrintSkeleton />}>
    <InvoicePrintSection params={params} />
  </Suspense>
);

export default InvoicePrintPage;
