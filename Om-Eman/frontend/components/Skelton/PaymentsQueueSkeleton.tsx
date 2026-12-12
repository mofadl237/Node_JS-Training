import { Skeleton } from "@/components/ui/Skeleton";

const CARDS = [1, 2, 3, 4];

const PaymentsQueueSkeleton = () => (
  <div className="space-y-6" aria-hidden="true">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="space-y-2">
        <Skeleton className="h-9 w-52" />
        <Skeleton className="h-5 w-56 sm:w-80" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-11 w-36" />
        <Skeleton className="h-11 w-24" />
      </div>
    </div>
    <div className="grid gap-3 lg:grid-cols-2">
      {CARDS.map((card) => <Skeleton key={card} className="h-36 rounded-md" />)}
    </div>
  </div>
);

export default PaymentsQueueSkeleton;
