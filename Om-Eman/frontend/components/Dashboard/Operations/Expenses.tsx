"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Wallet } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { ledgerAmount } from "@/lib/ledger";
import { useGetExpensesQuery } from "@/store/dashboardOperationsEndpoints";
import ExpenseForm from "./ExpenseForm";
import ExpenseHistory from "./ExpenseHistory";
import MonthBar from "./MonthBar";
import { PANEL, SPLIT, TITLE } from "./styles";

const Expenses = ({ today }: { today: string }) => {
  const t = useTranslations("dashboard.operations");
  const current = today.slice(0, 7);
  const [month, setMonth] = useState(current);
  const { currentData, isFetching, isError, refetch } = useGetExpensesQuery(month);
  const data = currentData?.data;

  return (
    <div className="space-y-5">
      <MonthBar month={month} current={current} onMonth={setMonth} busy={isFetching} refresh={refetch} />
      {isError ? <p role="alert" className="text-danger">{t("loadError")}</p> : !data ? <Skeleton className="h-96" /> : (
        <div className={SPLIT}>
          <ExpenseForm key={month} date={month === current ? today : `${month}-01`} currency={data.currency} onMonth={setMonth} />
          <div className="min-w-0 space-y-4">
            <div className="relative isolate overflow-hidden rounded-lg bg-primary p-6 text-on-primary shadow-hover">
              <Wallet aria-hidden className="absolute -end-5 -top-4 -z-10 size-40 -rotate-12 opacity-10" />
              <p>{t("expenses.total")} · {month}</p>
              <p key={data.total} className="animate-fade-up mt-2 text-3xl font-bold tabular-nums"><bdi>{ledgerAmount(data.total)}</bdi> {data.currency}</p>
            </div>
            <section className={PANEL}>
              <h2 className={TITLE}>{t("expenses.breakdown")}</h2>
              {!data.groups.length && <p className="text-ink-soft">{t("expenses.empty")}</p>}
              {data.groups.map(({ category, label, amount }) => (
                <div key={`${category}-${label}`} className="space-y-2">
                  <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold [overflow-wrap:anywhere]">
                    <span>{label || t(`expenses.categories.${category}`)}</span><bdi>{ledgerAmount(amount)} {data.currency}</bdi>
                  </div>
                  <div aria-hidden className="h-2 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-linear-to-r from-primary to-accent transition-[width] duration-500 motion-reduce:transition-none"
                      style={{ width: `${100 * Number(amount) / Number(data.total)}%` }} />
                  </div>
                </div>
              ))}
            </section>
            {data.entries.length > 0 && <ExpenseHistory data={data} />}
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
