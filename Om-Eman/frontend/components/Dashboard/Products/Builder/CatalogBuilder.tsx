"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { IAdminCategory, IAdminSubcategory } from "@/interface";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useCatalogBuild } from "@/hooks/useCatalogBuild";
import { sizeUnits, type TPart } from "@/validation/catalogBuild";
import { bundleTotal } from "@/lib/bundleTotal";
import { packageMargin } from "@/lib/packageMargin";
import PartsPicker from "./PartsPicker";

interface IProps {
  owner: boolean; bundle: boolean; bundleId?: string; price?: string; initial?: TPart[];
  categories?: IAdminCategory[]; subcategories?: IAdminSubcategory[];
}
export default function CatalogBuilder({ owner, bundle, bundleId, price, initial, categories, subcategories }: IProps) {
  const t = useTranslations();
  const locale = useLocale();
  const [rows, change] = useState(initial ?? []);
  const [sale, setSale] = useState(price ?? "");
  const [cost, setCost] = useState("");
  const [list, setList] = useState("");
  const { busy, submit } = useCatalogBuild(bundle, bundleId, rows);
  const unitCost = bundle ? bundleTotal(rows, "cost") : cost;
  const original = bundle ? bundleTotal(rows, "original") : list;
  const preview = owner && packageMargin(sale, unitCost, original);
  const low = !!preview && preview.profit.startsWith("-");
  const currency = t("common.currencyEgp");
  return <form onSubmit={submit} className="mx-auto mb-6 max-w-3xl rounded-3xl border border-primary/15 bg-surface p-4 shadow-rest sm:p-7">
    <fieldset disabled={busy} className="grid min-w-0 gap-4">
      <h2 className="font-display text-2xl text-primary">{t(bundleId ? "builder.edit" : bundle ? "builder.bundle" : "builder.product")}</h2>
      {!bundleId && <>
        <label>{t("builder.name")}<Input name="name" required maxLength={200} /></label>
        <select required aria-label={t("builder.sub")} name="sub" defaultValue="" className="w-full rounded-xl border border-ink/15 bg-paper p-3">
          <option value="" disabled>{t("builder.sub")}</option>
          {categories?.filter(c => c.isActive).map(c => <optgroup key={c.id} label={locale === "en" && c.nameEn || c.nameAr}>
            {subcategories?.filter(s => s.categoryId === c.id && s.isActive).map(s => <option key={s.id} value={s.id}>{locale === "en" && s.nameEn || s.nameAr}</option>)}
          </optgroup>)}
        </select>
        <textarea name="description" maxLength={4000} aria-label={t("builder.description")} placeholder={t("builder.description")} className="rounded-xl border border-ink/15 bg-paper p-3" />
        <label className="grid gap-2 rounded-xl border border-dashed border-accent/60 p-3">{t("builder.photos")}<input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple className="w-full" /></label>
        <details><summary className="cursor-pointer text-sm text-primary">{t("builder.auto")}</summary>
          <div className="mt-2 grid gap-2 sm:grid-cols-2"><Input name="sku" placeholder="SKU" maxLength={100} /><Input name="slug" placeholder="slug" maxLength={200} /></div>
        </details>
      </>}
      {bundle ? <PartsPicker owner={owner} rows={rows} change={change} /> : <div className="flex items-end gap-2">
        <label className="flex-1">{t("builder.size")}<Input required name="size" inputMode="decimal" /></label>
        <select name="unit" aria-label={t("builder.size")} defaultValue="G" className="rounded-xl bg-paper p-3">
          {sizeUnits.map(unit => <option key={unit} value={unit}>{t(`dashboard.packages.sizeUnits.${unit}`)}</option>)}
        </select>
      </div>}
      <div className="grid gap-3 rounded-xl bg-primary/5 p-3 sm:grid-cols-3">
        <label>{t("builder.original")}<Input name="list" inputMode="decimal" readOnly={bundle} value={original} onChange={e => setList(e.target.value)} /></label>
        {owner && <label>{t("dashboard.profit.unitCost")}<Input name="cost" required inputMode="decimal" readOnly={bundle} value={unitCost} onChange={e => setCost(e.target.value)} /></label>}
        <label>{t("builder.sale")} ({currency})<Input name="sale" required inputMode="decimal" value={sale} onChange={e => setSale(e.target.value)} /></label>
      </div>
      {preview && <p className="text-sm text-ink-soft">{t("dashboard.profit.preview")}</p>}
      {preview && <dl aria-live="polite" className="grid grid-cols-3 gap-2 motion-safe:animate-page-in">
        {(["profit", "partner", "owner"] as const).map(key => <div key={key}><dt className="text-sm">{t(`dashboard.profit.${key}`)}</dt>
          <dd className="font-bold text-primary"><bdi>{preview[key]}</bdi> {currency}</dd></div>)}
      </dl>}
      {low && <p role="alert" className="text-danger">{t("builder.low")}</p>}
      {!bundleId && (owner || bundle ? <label><input name="publish" type="checkbox" /> {t("builder.publish")}</label> : <p>{t("builder.draft")}</p>)}
      <Button type="submit" isLoading={busy} disabled={busy || low || (bundle && !rows.length)}>{t("builder.save")}</Button>
    </fieldset>
  </form>;
}
