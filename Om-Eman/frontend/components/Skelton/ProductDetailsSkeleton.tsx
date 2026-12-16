import { Skeleton } from "@/components/ui/Skeleton";

export const ProductDetailsSkeleton = () => (
  <div className="mx-auto max-w-6xl space-y-8 px-4 pb-16 pt-8">
    <Skeleton className="h-4 w-48" />
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-3">
        <Skeleton className="aspect-square max-h-[58svh] w-full rounded-xl" />
        <div className="flex gap-2">
          {[1, 2, 3].map((key) => <Skeleton key={key} className="size-16 rounded-md sm:size-20" />)}
        </div>
      </div>
      <div className="space-y-5">
        <div className="space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      </div>
    </div>
  </div>
);
