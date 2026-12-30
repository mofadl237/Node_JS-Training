"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { IAdminCategory, IAdminSubcategory } from "@/interface";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useCatalogBuild } from "@/hooks/useCatalogBuild";
import { sizeUnits, type TPart } from "@/validation/catalogBuild";
import { bundleSavings, bundleTotal } from "@/lib/bundleTotal";
import { packageMargin } from "@/lib/packageMargin";
import PartsPicker from "./PartsPicker";
import AdditionalSize from "./AdditionalSize";

interface IProps {
  secondPrice?: string;
  owner: boolean; bundle: boolean; bundleId?: string; price?: string; initial?: TPart[];
  categories?: IAdminCategory[]; subcategories?: IAdminSubcategory[];
}
export default function CatalogBuilder({ owner, bundle, bundleId, price, secondPrice, initial, categories, subcategories }: IProps) {
  const t = useTranslations();
  const locale = useLocale();
  const [rows, change] = useState(() => initial?.filter(p => p.bundleSlot !== 2) ?? []);
  const [second, setSecond] = useState<TPart[] | null>(() => secondPrice ? initial?.filter(p => p.bundleSlot === 2) ?? [] : null);
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [sale, setSale] = useState(price ?? "");
  const [cost, setCost] = useState("");
  const [list, setList] = useState("");
  const { busy, submit } = useCatalogBuild(bundle, bundleId, rows, second);
  const unitCost = bundle && owner ? bundleTotal(rows, "cost") : cost;
  const original = bundle ? bundleTotal(rows, "original") : list;
  const savings = bundle ? bundleSavings(original, sale) : null;
  const preview = owner && packageMargin(sale, unitCost, original);
  const low = !!preview && preview.profit.startsWith("-");
  const currency = t("common.currencyEgp");
  return <form onSubmit={submit} className="mx-auto mb-6 max-w-3xl rounded-3xl border border-primary/15 bg-surface p-4 shadow-rest sm:p-7">
    <fieldset disabled={busy} className="grid min-w-0 gap-4">
      <h2 className="font-display text-2xl text-primary">{t(bundleId ? "builder.edit" : bundle ? "builder.bundle" : "builder.product")}</h2>
      {!bundleId && <>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["Ar", "En"] as const).map(lang => <label key={lang} className="grid gap-1.5">
            {t(`dashboard.products.fields.name${lang}`)}
            <Input name={`name${lang}`} dir={lang === "Ar" ? "rtl" : "ltr"} required={lang === "Ar"} maxLength={200} />
          </label>)}
        </div>
        <select required aria-label={t("builder.sub")} name="sub" defaultValue="" className="w-full rounded-xl border border-ink/15 bg-paper p-3">
          <option value="" disabled>{t("builder.sub")}</option>
          {categories?.filter(c => c.isActive).map(c => <optgroup key={c.id} label={locale === "en" && c.nameEn || c.nameAr}>
            {subcategories?.filter(s => s.categoryId === c.id && s.isActive).map(s => <option key={s.id} value={s.id}>{locale === "en" && s.nameEn || s.nameAr}</option>)}
          </optgroup>)}
        </select>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["Ar", "En"] as const).map(lang => <label key={lang} className="grid min-w-0 gap-1.5">
            {t(`dashboard.products.fields.description${lang}`)}
            <textarea name={`description${lang}`} dir={lang === "Ar" ? "rtl" : "ltr"} rows={5} maxLength={4000}
              className="w-full resize-y rounded-xl border border-ink/15 bg-paper p-3 transition-colors focus:border-primary" />
          </label>)}
        </div>
        <label className="grid gap-2 rounded-xl border border-dashed border-accent/60 p-3">{t("builder.photos")}<input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple className="w-full" /></label>
        <details><summary className="cursor-pointer text-sm text-primary">{t(bundle ? "builder.bundleLink" : "builder.auto")}</summary>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {!bundle && <Input name="sku" placeholder="SKU" maxLength={100} />}
            <Input name="slug" dir="ltr" placeholder={t("dashboard.products.fields.slug")} maxLength={200} />
          </div>
        </details>
      </>}
      {second && <h3 className="font-bold text-primary">{t("builder.small")}</h3>}
      {bundle ? <PartsPicker owner={owner} rows={rows} change={change} /> : <div className="flex items-end gap-2">
        <label className="flex-1">{t("builder.size")}<Input required name="size" inputMode="decimal" /></label>
        <select name="unit" aria-label={t("builder.size")} defaultValue="G" className="rounded-xl bg-paper p-3">
          {sizeUnits.map(unit => <option key={unit} value={unit}>{t(`dashboard.packages.sizeUnits.${unit}`)}</option>)}
        </select>
      </div>}
      <div className="grid items-end gap-3 rounded-xl bg-primary/5 p-4 sm:grid-cols-3">
        {bundle ? <dl className="grid grid-cols-2 gap-3 sm:col-span-2" aria-live="polite">
          <div><dt className="text-sm text-ink-soft">{t("builder.originalTotal")}</dt>
            <dd className="text-lg font-bold tabular-nums">{original || "—"} {currency}</dd></div>
          {owner && <div><dt className="text-sm text-ink-soft">{t("builder.bundleCost")}</dt>
            <dd className="text-lg font-bold tabular-nums">{unitCost || "—"} {currency}</dd></div>}
        </dl> : <>
          <label>{t("builder.original")}<Input name="list" inputMode="decimal" value={list} onChange={e => setList(e.target.value)} /></label>
          {owner && <label>{t("dashboard.profit.unitCost")}<Input name="cost" required inputMode="decimal" value={cost} onChange={e => setCost(e.target.value)} /></label>}
        </>}
        <label>{t("builder.sale")} ({currency})<Input name="sale" required inputMode="decimal" value={sale} onChange={e => setSale(e.target.value)} /></label>
      </div>
      {savings && !low && <p className="rounded-xl bg-success/10 px-4 py-2 font-semibold text-success" aria-live="polite">
        {t("builder.saving", { amount: savings.amount, currency, percent: savings.percent })}
      </p>}
      {preview && <p className="text-sm text-ink-soft">{t("dashboard.profit.preview")}</p>}
      {preview && <dl aria-live="polite" className="grid gap-3 rounded-xl border border-primary/15 p-4 motion-safe:animate-page-in sm:grid-cols-3">
        {(["profit", "partner", "owner"] as const).map(key => <div key={key}><dt className="text-sm">{t(`dashboard.profit.${key}`)}</dt>
          <dd className="font-bold text-primary"><bdi>{preview[key]}</bdi> {currency}</dd></div>)}
      </dl>}
      {low && <p role="alert" className="text-danger">{t("builder.low")}</p>}
      {extraIds.map((id, i) => <AdditionalSize key={id} owner={owner} index={i + 2} remove={() => setExtraIds(extraIds.filter(key => key !== id))} />)}
      {second && <AdditionalSize owner={owner} index={2} bundle={{ rows: second, change: setSecond, price: secondPrice ?? "" }}
        {...(!secondPrice ? { remove: () => setSecond(null) } : {})} />}
      {!second && extraIds.length < 19 && <Button type="button" variant="soft" onClick={() => {
        if (bundle) setSecond(rows.map(p => ({ ...p })));
        else setExtraIds([...extraIds, crypto.randomUUID()]);
      }}>{t(bundle ? "builder.addLarge" : "builder.addSize")}</Button>}
      {!bundleId && (owner || bundle ? <label><input name="publish" type="checkbox" /> {t("builder.publish")}</label> : <p>{t("builder.draft")}</p>)}
      <Button type="submit" isLoading={busy} disabled={busy || low || (bundle && !rows.length) || second?.length === 0}>{t("builder.save")}</Button>
    </fieldset>
  </form>;
}
