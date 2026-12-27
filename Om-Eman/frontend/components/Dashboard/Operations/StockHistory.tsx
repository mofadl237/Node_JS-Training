"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { History } from "lucide-react";
import { ledgerAmount } from "@/lib/ledger";
import { formatCairoDateTime } from "@/lib/cairoTime";
import { useAuthLocale } from "@/hooks/useAuthLocale";
import { pickLocalized } from "@/lib/localized";
import type { TStock } from "@/validation/adminOperations";
import { PANEL, SELECT, TITLE } from "./styles";

interface IProps { data: TStock; month: string }

const StockHistory = ({ data, month }: IProps) => {
  const locale = useAuthLocale() ?? "ar";
  const t = useTranslations("dashboard.operations.inventory");
  const [productId, setProductId] = useState("");
  const rows = data.movements.filter((row) => !productId || row.productId === productId);
  const money = (value: string) => <bdi className="font-semibold">{ledgerAmount(value)} {data.currency}</bdi>;
  return (
    <section className={PANEL}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={TITLE}><History aria-hidden className="text-primary" />{t("history")} · {month}</h2>
        <div className="w-full sm:w-64">
          <select className={SELECT} aria-label={t("find")} value={productId} onChange={(event) => setProductId(event.target.value)}>
            <option value="">{t("all")}</option>
            {data.products.map((row) => <option key={row.id} value={row.id}>{pickLocalized(locale, row.nameAr, row.nameEn)}</option>)}
          </select>
        </div>
      </div>
      {!rows.length && <p className="text-sm text-ink-soft">{t("noEntries")}</p>}
      <ul className="max-h-[36rem] divide-y divide-ink/10 overflow-y-auto tabular-nums">
        {rows.map((row) => (
          <li key={row.id} className="grid items-center gap-3 py-4 text-sm md:grid-cols-[1.1fr_1fr_1fr]">
            <div className="min-w-0 space-y-1 [overflow-wrap:anywhere]">
              <p className="font-bold">{row.productName} · {t(`kind.${row.kind}`)}</p>
              <time dateTime={row.at} className="text-xs text-ink-soft">{formatCairoDateTime(row.at, locale)}</time>
              {row.orderNumber && <bdi className="block text-xs">{row.orderNumber}</bdi>}
              {row.note && <p className="text-ink-soft">{row.note}</p>}
            </div>
            <div className="space-y-1">
              {(["main", "branch"] as const).map((site) => {
                const delta = ledgerAmount(row[`${site}Delta`]);
                if (delta === "0") return null;
                return <p key={site}>{t(site)}: <bdi dir="ltr" className="font-semibold">{delta.startsWith("-") ? delta : `+${delta}`}</bdi> {t("kg")}</p>;
              })}
              <p className="text-xs text-ink-soft">{t("rate")}: {money(row.costPerKg)}</p>
              <p>{t("cost")}: {money(row.cost)}</p>
            </div>
            {row.profit !== null && row.partner !== null && (
              <div className="space-y-1 rounded-md bg-card-2 p-3">
                <p>{t("proceeds")}: {money(row.proceeds)}</p>
                <p>{t("profit")}: {money(row.profit)}</p>
                <p>{t("partner")}: {money(row.partner)}</p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default StockHistory;
