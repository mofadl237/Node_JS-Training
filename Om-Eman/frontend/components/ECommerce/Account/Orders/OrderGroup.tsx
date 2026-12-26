import { memo } from "react";
import { ChevronLeft, ChevronRight, History, PackageCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import type { TAccountOrders } from "@/validation/accountOrders";
import AccountOrderCard from "./AccountOrderCard";

interface IProps {
  group: TAccountOrders["current"];
  kind: keyof TAccountOrders;
  page: number;
  onPage: (page: number) => void;
}

const OrderGroup = ({ group, kind, page, onPage }: IProps) => {
  // 1- state
  const t = useTranslations();
  const active = kind === "current";
  const Icon = active ? PackageCheck : History;
  const { total, pages, orders } = group;

  // 3- render
  if (!total && !active) return null;
  if (!total) return <p className="rounded-md bg-surface p-4 text-ink-soft">{t("account.orders.noCurrent")}</p>;

  return (
    <section className="space-y-3">
      <h3 className="flex items-center gap-2 font-semibold">
        <Icon aria-hidden className="size-5 text-primary" />{t(`account.orders.${kind}`)}
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-sm text-primary">{total}</span>
        <span aria-hidden className="ms-1 h-px grow bg-ink/10" />
      </h3>
      {orders.map((order, index) => (
        <AccountOrderCard key={order.orderNumber} order={order} highlighted={active && index === 0} />
      ))}
      {page > pages ? (
        <Button variant="soft" onClick={() => onPage(1)}>{t("account.orders.firstPage")}</Button>
      ) : pages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <Button disabled={page === 1} variant="soft" className="size-11 p-0" aria-label={t("catalog.previousPage")} onClick={() => onPage(page - 1)}>
            <ChevronLeft aria-hidden className="size-5 rtl:rotate-180" />
          </Button>
          {t("catalog.pageLabel", { page, total: pages })}
          <Button disabled={page === pages} variant="soft" className="size-11 p-0" aria-label={t("catalog.nextPage")} onClick={() => onPage(page + 1)}>
            <ChevronRight aria-hidden className="size-5 rtl:rotate-180" />
          </Button>
        </div>
      )}
    </section>
  );
};

export default memo(OrderGroup);
