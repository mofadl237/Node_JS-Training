import { Skeleton } from "@/components/ui/Skeleton";

const SLOTS = [0, 1, 2, 3];

const ImagesGridSkeleton = () => (
  <div className="space-y-6" aria-hidden="true">
    <Skeleton className="h-24 w-full" />
    <Skeleton className="h-12 w-full" />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {SLOTS.map((slot) => (
        <div key={slot} className="space-y-3 rounded-md border border-ink/10 bg-surface p-3">
          <Skeleton className="aspect-square w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-9 w-full" />
        </div>
      ))}
    </div>
  </div>
);

export default ImagesGridSkeleton;
