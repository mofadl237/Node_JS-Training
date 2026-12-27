"use client";

import { useTranslations } from "next-intl";
import { useGetNewOrdersQuery } from "@/store/dashboardOverviewEndpoints";
import { cn } from "@/lib/utils";

const NewOrdersBadge = ({ collapsed = false }: { collapsed?: boolean }) => {
  const t = useTranslations("dashboard.overview");
  const { data, isError } = useGetNewOrdersQuery(undefined, { pollingInterval: 30000 });
  const count = data?.data.count;
  if (!count || isError) return null;
  return (
    <span key={count} role="status" className={cn(
      "animate-fade-up inline-grid h-6 min-w-6 place-items-center rounded-full bg-danger px-1.5 text-xs font-bold text-[light-dark(var(--color-surface),var(--color-paper))] tabular-nums shadow-rest ring-2 ring-surface",
      collapsed && "absolute -top-1 -end-1",
    )}>
      <span className="sr-only">{t("newOrders")}: </span>{count}
    </span>
  );
};

export default NewOrdersBadge;
