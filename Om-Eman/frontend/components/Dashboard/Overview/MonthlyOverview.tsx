"use client";

import { useState } from "react";
import { CalendarDays, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useGetAdminOverviewQuery } from "@/store/dashboardOverviewEndpoints";
import OverviewFigures from "./OverviewFigures";

const MonthlyOverview = () => {
  const t = useTranslations("dashboard.overview");
  const [month, setMonth] = useState("");
  const { currentData, isError, isFetching, refetch } = useGetAdminOverviewQuery(month, { pollingInterval: 120000 });
  const data = currentData?.data;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 border-t border-ink/10 pt-5">
        <label className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          <CalendarDays aria-hidden className="size-5 text-primary" />{t("month")}
          <input type="month" value={month || data?.month || ""} min="2000-01" max="2099-12"
            onChange={(event) => setMonth(event.target.value)} className="min-h-11 rounded-md border border-ink/15 bg-surface px-3" />
        </label>
        <Button variant="ghost" onClick={() => setMonth("")}>{t("thisMonth")}</Button>
        <Button variant="soft" className="ms-auto px-4" disabled={isFetching} onClick={() => refetch()}>
          <RefreshCw aria-hidden className={isFetching ? "size-4 motion-safe:animate-spin" : "size-4"} />{t("refresh")}
        </Button>
      </div>
      {isError ? <p role="alert" className="rounded-md bg-danger/10 p-4 text-danger">{t("error")}</p> : data ? (
        <OverviewFigures key={data.month} data={data} />
      ) : <Skeleton className="h-72 w-full rounded-lg" />}
    </div>
  );
};

export default MonthlyOverview;
