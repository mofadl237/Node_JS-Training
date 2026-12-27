"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Search, Warehouse } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { ledgerAmount } from "@/lib/ledger";
import { pickLocalized } from "@/lib/localized";
import { cn } from "@/lib/utils";
import { useGetStockQuery } from "@/store/dashboardOperationsEndpoints";
import MonthBar from "./MonthBar";
import StockForm from "./StockForm";
import StockHistory from "./StockHistory";
import { PANEL, TITLE } from "./styles";

const Inventory = ({ today }: { today: string }) => {
  const current = today.slice(0, 7);
  const [month, setMonth] = useState(current);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const { currentData, isFetching, isError, refetch } = useGetStockQuery(month, { pollingInterval: 60000 });
  const data = currentData?.data;
  const locale = useLocale();
  const t = useTranslations("dashboard.operations");
  const products = (data?.products ?? []).filter((item) =>
    `${item.nameAr} ${item.nameEn ?? ""}`.toLowerCase().includes(search.trim().toLowerCase()));
  const product = products.find(({ id }) => id === selected) ?? products[0];
  const shortages = data?.products.filter((row) => row.mainKg.startsWith("-")) ?? [];

  return (
    <div className="space-y-5">
      <MonthBar current={current} month={month} onMonth={setMonth} busy={isFetching} refresh={refetch} />
      {isError ? <p role="alert" className="text-danger">{t("loadError")}</p> : !data ? <Skeleton className="h-96" /> : (
        <>
          {!!shortages.length && (
            <p className="rounded-md bg-danger/10 p-3 text-sm text-danger">
              {t("inventory.shortage")}: {shortages.map((row) => pickLocalized(locale, row.nameAr, row.nameEn)).join(" · ")}
            </p>
          )}
          <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(16rem,2fr)_minmax(0,3fr)]">
            <section className={PANEL}>
              <h2 className={TITLE}><Warehouse aria-hidden className="text-primary" />{t("inventory.balances")}</h2>
              <div className="relative">
                <Search aria-hidden className="absolute start-3 top-3 size-5 text-ink-soft" />
                <Input type="search" className="ps-10" value={search} onChange={(event) => setSearch(event.target.value)}
                  placeholder={t("inventory.find")} aria-label={t("inventory.find")} />
              </div>
              <div className="max-h-60 space-y-2 overflow-auto pe-1 lg:max-h-[34rem]">
                {!products.length && <p>{t("inventory.empty")}</p>}
                {products.map((item) => (
                  <button type="button" key={item.id} aria-pressed={product?.id === item.id} onClick={() => setSelected(item.id)}
                    className={cn("block w-full cursor-pointer space-y-2 rounded-md border border-ink/10 p-3 text-start transition-colors hover:bg-paper",
                      "aria-pressed:border-primary aria-pressed:bg-primary/5 focus-visible:outline-primary")}>
                    <span className="block font-bold [overflow-wrap:anywhere]">{pickLocalized(locale, item.nameAr, item.nameEn)}</span>
                    <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft tabular-nums">
                      {item.tracked ? <>
                        <span className={item.mainKg.startsWith("-") ? "font-bold text-danger" : ""}>
                          {t("inventory.main")} <bdi>{ledgerAmount(item.mainKg)}</bdi> {t("inventory.kg")}
                        </span>
                        <span>{t("inventory.branch")} <bdi>{ledgerAmount(item.branchKg)}</bdi> {t("inventory.kg")}</span>
                      </> : t("inventory.untracked")}
                    </span>
                  </button>
                ))}
              </div>
            </section>
            {product && <StockForm key={product.id} product={product} currency={data.currency} onRecorded={() => setMonth(current)} />}
          </div>
          <StockHistory data={data} month={month} />
        </>
      )}
    </div>
  );
};

export default Inventory;
