import { Skeleton } from "@/components/ui/Skeleton";

export const CategoriesSkeleton = () => (
  <div className="mx-auto max-w-6xl px-4">
    <div className="flex gap-4 overflow-hidden [&>*]:shrink-0 [&>*]:basis-[72%] sm:[&>*]:basis-[42%] lg:[&>*]:basis-[32%]">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-lg bg-surface shadow-rest">
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="space-y-2 p-3">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      ))}
    </div>
  </div>
);
