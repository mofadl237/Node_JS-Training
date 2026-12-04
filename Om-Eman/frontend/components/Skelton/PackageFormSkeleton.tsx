import { Skeleton } from "@/components/ui/Skeleton";

const PackageFormSkeleton = () => (
  <div className="space-y-6 rounded-md border border-ink/10 bg-surface p-5 sm:p-6" aria-hidden="true">
    <div className="space-y-2">
      <Skeleton className="h-9 w-1/3" />
      <Skeleton className="h-4 w-2/3" />
    </div>
    <Skeleton className="h-16 w-full" />
    <div className="grid gap-4 sm:grid-cols-2">
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full sm:col-span-2" />
    </div>
    <Skeleton className="h-11 w-full sm:w-40" />
  </div>
);

export default PackageFormSkeleton;
