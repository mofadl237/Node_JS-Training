import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { bundleSavings, bundleTotal } from "@/lib/bundleTotal";
import { packageMargin } from "@/lib/packageMargin";
import { sizeUnits, type TPart } from "@/validation/catalogBuild";
import PartsPicker from "./PartsPicker";

interface IProps {
  owner: boolean; index: number; remove?: () => void;
  bundle?: { rows: TPart[]; change: (rows: TPart[]) => void; price: string };
}

export default function AdditionalSize({ owner, index, remove, bundle }: IProps) {
  const t = useTranslations();
  const currency = t("common.currencyEgp");
  const [sale, setSale] = useState(bundle?.price ?? "");
  const [cost, setCost] = useState("");
  const [list, setList] = useState("");
  const total = bundle ? bundleTotal(bundle.rows, "original") : list;
  const unitCost = bundle ? bundleTotal(bundle.rows, "cost") : cost;
  const preview = owner && packageMargin(sale, unitCost, total);
  const savings = bundle && bundleSavings(total, sale);
  return <section className="grid gap-3 rounded-xl border border-primary/20 p-4 motion-safe:animate-page-in">
    <div className="flex items-center justify-between">
      <h3 className="font-bold text-primary">{bundle ? t("builder.large") : t("builder.packNumber", { index })}</h3>
      {remove && <Button type="button" variant="ghost" className="text-danger" onClick={remove}>{t("builder.remove")}</Button>}
    </div>
    {bundle ? <PartsPicker owner={owner} rows={bundle.rows} change={bundle.change} /> : <div className="flex items-end gap-2">
      <label className="flex-1">{t("builder.size")}<Input required name="size" inputMode="decimal" /></label>
      <select name="unit" aria-label={t("builder.size")} defaultValue="G" className="rounded-xl bg-paper p-3">
        {sizeUnits.map(unit => <option key={unit} value={unit}>{t(`dashboard.packages.sizeUnits.${unit}`)}</option>)}
      </select>
    </div>}
    <div className="grid gap-3 sm:grid-cols-3">
      <label>{t("builder.original")}<Input name="list" inputMode="decimal" readOnly={!!bundle} value={total} onChange={e => setList(e.target.value)} /></label>
      {owner && <label>{t(bundle ? "builder.bundleCost" : "dashboard.profit.unitCost")}<Input name="cost" required inputMode="decimal" readOnly={!!bundle} value={unitCost} onChange={e => setCost(e.target.value)} /></label>}
      <label>{t("builder.sale")} ({currency})<Input name="sale" required inputMode="decimal" value={sale} onChange={e => setSale(e.target.value)} /></label>
    </div>
    {preview && preview.profit.startsWith("-") ? <p role="alert" className="text-danger">{t("builder.low")}</p> : <>
      {savings && <p className="text-success">{t("builder.saving", { ...savings, currency })}</p>}
      {preview && <div className="grid gap-2 text-sm sm:grid-cols-3">
        {(["profit", "partner", "owner"] as const).map(key => <p key={key}>{t(`dashboard.profit.${key}`)}: <bdi>{preview[key]}</bdi> {currency}</p>)}
      </div>}
    </>}
  </section>;
}
