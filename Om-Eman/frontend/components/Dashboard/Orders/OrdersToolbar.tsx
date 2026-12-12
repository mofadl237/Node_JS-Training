"use client";

import { useId, useState, useTransition, type ChangeEvent, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { TOrderStatus } from "@/interface";
import type { TAdminOrderListQuery } from "@/validation/adminOrderList";
import { PAYMENT_STATUS_OPTIONS } from "@/lib/orderStatusOptions";
import { toDateInputValue } from "@/lib/orderFormat";
import OrdersStatusTabs from "./OrdersStatusTabs";
import type { IOrdersToolbarLabels } from "./ordersToolbarLabels";

interface IProps {
  query: TAdminOrderListQuery;
  labels: IOrdersToolbarLabels;
}

const SELECT_CLASS =
  "h-11 w-full rounded-sm border border-ink/15 bg-surface px-3 text-ink transition-colors focus:outline-2 focus:outline-offset-0 focus:outline-primary";

const OrdersToolbar = ({ query, labels }: IProps) => {
  const [search, setSearch] = useState(query.q ?? "");
  const [payment, setPayment] = useState(query.paymentStatus ?? "");
  const [from, setFrom] = useState(toDateInputValue(query.createdFrom));
  const [to, setTo] = useState(toDateInputValue(query.createdTo));
  const [isPending, startTransition] = useTransition();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = useId();

  const pushQuery = (mutate: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    params.delete("page");
    const value = params.toString();
    startTransition(() => router.push(value ? `${pathname}?${value}` : pathname));
  };

  const handleStatus = (status: TOrderStatus | null) => {
    pushQuery((params) => {
      if (status) params.set("status", status);
      else params.delete("status");
    });
  };

  const handlePayment = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    setPayment(value);
    pushQuery((params) => {
      if (value) params.set("paymentStatus", value);
      else params.delete("paymentStatus");
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = search.trim();
    pushQuery((params) => {
      if (q) params.set("q", q);
      else params.delete("q");
      if (from) params.set("from", from);
      else params.delete("from");
      if (to) params.set("to", to);
      else params.delete("to");
      params.delete("createdFrom");
      params.delete("createdTo");
    });
  };

  const handleReset = () => {
    setSearch("");
    setPayment("");
    setFrom("");
    setTo("");
    startTransition(() => router.push(pathname));
  };

  return (
    <div className="space-y-3">
      <OrdersStatusTabs active={query.status} labels={labels} onSelect={handleStatus} />
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 rounded-md border border-ink/10 bg-surface p-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(11rem,0.4fr)_minmax(9rem,0.3fr)_minmax(9rem,0.3fr)_auto] xl:items-end"
      >
        <div className="space-y-1">
          <label htmlFor={`${id}-search`} className="block text-sm font-semibold text-ink">
            {labels.searchLabel}
          </label>
          <Input
            id={`${id}-search`}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={labels.searchPlaceholder}
          />
        </div>
        <div className="space-y-1">
          <label htmlFor={`${id}-payment`} className="block text-sm font-semibold text-ink">
            {labels.paymentLabel}
          </label>
          <select
            id={`${id}-payment`}
            value={payment}
            onChange={handlePayment}
            className={SELECT_CLASS}
          >
            <option value="">{labels.allPayments}</option>
            {PAYMENT_STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>{labels.paymentStatus[status]}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor={`${id}-from`} className="block text-sm font-semibold text-ink">
            {labels.fromLabel}
          </label>
          <Input
            id={`${id}-from`}
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label htmlFor={`${id}-to`} className="block text-sm font-semibold text-ink">
            {labels.toLabel}
          </label>
          <Input
            id={`${id}-to`}
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
          />
        </div>
        <div className="flex gap-2 md:col-span-2 xl:col-span-1">
          <Button type="submit" size="sm" isLoading={isPending} className="flex-1 xl:flex-none">
            {labels.search}
          </Button>
          <Button type="button" size="sm" variant="soft" onClick={handleReset} className="flex-1 xl:flex-none">
            {labels.reset}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default OrdersToolbar;
