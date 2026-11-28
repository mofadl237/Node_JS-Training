import { Suspense } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { requireEmployee } from "@/lib/server/requireEmployee";
import DashboardOverview from "./DashboardOverview";

const Overview = async () => {
  const employee = await requireEmployee();
  return <DashboardOverview employee={employee} />;
};

const DashboardOverviewSection = () => (
  <Suspense
    fallback={
      <div className="mx-auto w-full max-w-5xl space-y-4 px-4 py-10">
        <Skeleton className="h-9 w-1/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    }
  >
    <Overview />
  </Suspense>
);

export default DashboardOverviewSection;
