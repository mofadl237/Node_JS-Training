import { Skeleton } from "@/components/ui/Skeleton";

const OrderDetailSkeleton = () => (
  <div className="space-y-6" aria-hidden="true">
    <div className="space-y-3">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-4 w-40" />
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      {[0, 1].map((item) => (
        <Skeleton key={item} className="h-44 w-full rounded-md" />
      ))}
    </div>
    <Skeleton className="h-72 w-full rounded-md" />
    <div className="grid gap-4 lg:grid-cols-2">
      <Skeleton className="h-64 w-full rounded-md" />
      <Skeleton className="h-64 w-full rounded-md" />
    </div>
    <Skeleton className="h-56 w-full rounded-md" />
  </div>
);

export default OrderDetailSkeleton;
