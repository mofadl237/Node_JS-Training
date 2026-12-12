"use client";

import type { TOrderStatus } from "@/interface";
import { ORDER_STATUS_OPTIONS } from "@/lib/orderStatusOptions";
import { cn } from "@/lib/utils";
import type { IOrdersToolbarLabels } from "./ordersToolbarLabels";

interface IProps {
  active: TOrderStatus | undefined;
  labels: Pick<IOrdersToolbarLabels, "allStatuses" | "status" | "searchLabel">;
  onSelect: (status: TOrderStatus | null) => void;
}

const tabClass = (isActive: boolean) =>
  cn(
    "h-9 rounded-full border px-4 text-sm font-semibold transition-colors",
    isActive
      ? "border-primary bg-primary text-on-primary"
      : "border-ink/15 bg-surface text-ink-soft hover:border-primary/40 hover:text-ink",
  );

const OrdersStatusTabs = ({ active, labels, onSelect }: IProps) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label={labels.searchLabel}>
    <button
      type="button"
      onClick={() => onSelect(null)}
      aria-pressed={!active}
      className={tabClass(!active)}
    >
      {labels.allStatuses}
    </button>
    {ORDER_STATUS_OPTIONS.map((status) => (
      <button
        key={status}
        type="button"
        onClick={() => onSelect(status)}
        aria-pressed={active === status}
        className={tabClass(active === status)}
      >
        {labels.status[status]}
      </button>
    ))}
  </div>
);

export default OrdersStatusTabs;
