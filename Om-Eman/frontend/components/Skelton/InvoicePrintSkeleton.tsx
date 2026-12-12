import { Skeleton } from "@/components/ui/Skeleton";

const InvoicePrintSkeleton = () => (
  <div className="mx-auto max-w-4xl space-y-4 p-4 print:hidden sm:p-8" aria-hidden="true">
    <div className="flex justify-between gap-4">
      <Skeleton className="h-11 w-36" />
      <Skeleton className="h-11 w-36" />
    </div>
    <Skeleton className="h-96 w-full rounded-md" />
  </div>
);

export default InvoicePrintSkeleton;
