import { Skeleton } from "@/components/ui/Skeleton";

export const FeaturedSkeleton = () => (
  <div className="mx-auto max-w-6xl px-4">
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 sm:gap-5 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-lg bg-surface shadow-rest">
          <Skeleton className="aspect-square w-full rounded-none" />
          <div className="space-y-2 p-3">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-5 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  </div>
);
