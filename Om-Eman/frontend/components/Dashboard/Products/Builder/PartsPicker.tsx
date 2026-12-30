"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useCatalogPartsQuery } from "@/store/catalogBuildApi";
import type { TPart } from "@/validation/catalogBuild";

interface IProps { rows: TPart[]; change: (rows: TPart[]) => void; owner: boolean }
export default function PartsPicker({ rows, change, owner }: IProps) {
  const t = useTranslations();
  const locale = useLocale();
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);
  const { currentData, isFetching, isError } = useCatalogPartsQuery(q, { skip: !q });
  const options = currentData?.data.filter(p => !rows.some(row => row.id === p.id));
  const edit = (id: string, patch: Partial<TPart>) => change(rows.map(p => p.id === id ? { ...p, ...patch } : p));
  const title = (p: TPart) => [locale === "en" && p.nameEn || p.nameAr, p.label, `${p.sizeValue} ${t(`dashboard.packages.sizeUnits.${p.sizeUnit}`)}`, p.sku].filter(Boolean).join(" · ");
  return <section className="grid gap-3">
    <label>{t("builder.search")}<Input type="search" value={text} maxLength={100} onChange={e => setText(e.target.value)}
      onKeyDown={e => { if (e.key === "Enter") e.preventDefault(); }} /></label>
    {text.trim() && <div className="max-h-56 overflow-auto rounded-xl bg-paper p-2">
      {isFetching || q !== text.trim() ? "…" : isError ? t("builder.failed") : !options?.length ? t("builder.empty") : options.map(p =>
        <button key={p.id} type="button" className="block w-full rounded-lg p-3 text-start transition hover:bg-primary/10" onClick={() => {
          change([...rows, p]); setText(""); setQ("");
        }}>+ {title(p)} · {p.original} {t("common.currencyEgp")}</button>)}
    </div>}
    {rows.map(p => <div key={p.id} className="flex flex-wrap items-end gap-3 rounded-xl bg-primary/5 p-3 motion-safe:animate-page-in">
      <div className="basis-full text-sm font-semibold">{title(p)} · {p.original} {t("common.currencyEgp")}</div>
      <label className="w-24">{t("builder.qty")}<Input required inputMode="decimal" value={p.quantity} onChange={e => edit(p.id, { quantity: e.target.value })} /></label>
      {owner && p.cost === null && <label className="min-w-36 flex-1">{t("builder.fill")}<Input required inputMode="decimal" value={p.missingCost ?? ""} onChange={e => edit(p.id, { missingCost: e.target.value })} /></label>}
      <Button type="button" variant="ghost" className="text-danger" onClick={() => change(rows.filter(row => row.id !== p.id))}>{t("builder.remove")}</Button>
    </div>)}
  </section>;
}
