"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRightLeft, PackagePlus, Store, Truck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useLedgerEntry } from "@/hooks/useLedgerEntry";
import { ledgerAmount, ledgerInput } from "@/lib/ledger";
import { pickLocalized } from "@/lib/localized";
import { useMoveStockMutation } from "@/store/dashboardOperationsEndpoints";
import { newMovementSchema, stockActions, type TNewMovement, type TStock } from "@/validation/adminOperations";
import { FIELD, PANEL, TITLE } from "./styles";

interface IProps {
  product: TStock["products"][number];
  currency: string;
  onRecorded: () => void;
}
const Icons = { BUY: PackagePlus, TRANSFER: Truck, SELL: Store, TRANSFER_SALE: ArrowRightLeft };

const StockForm = ({ product, currency, onRecorded }: IProps) => {
  const t = useTranslations("dashboard.operations");
  const locale = useLocale();
  const [kind, setKind] = useState<TNewMovement["kind"]>("BUY");
  const [save, { isLoading }] = useMoveStockMutation();
  const { record } = useLedgerEntry();
  const name = pickLocalized(locale, product.nameAr, product.nameEn);
  const sale = kind === "SELL" || kind === "TRANSFER_SALE";
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    void record(async (id) => {
      const parsed = newMovementSchema.safeParse({
        id, kind, productId: product.id, kg: ledgerInput(fields.get("kg")), note: fields.get("note"),
        ...(kind === "BUY" && { rate: ledgerInput(fields.get("rate")) }),
        ...(sale && { proceeds: ledgerInput(fields.get("proceeds")) }),
      });
      if (!parsed.success) throw new RangeError();
      await save(parsed.data).unwrap();
    }, () => { form.reset(); onRecorded(); });
  };

  return (
    <form className={PANEL} onSubmit={submit}>
      <h2 className={TITLE}>{name}</h2>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        {(["main", "branch"] as const).map((site) => (
          <div key={site} className="space-y-1 rounded-md bg-card-1 p-3 last:bg-card-2">
            <dt>{t(`inventory.${site}`)}</dt>
            <dd className="text-xl font-bold tabular-nums [overflow-wrap:anywhere]"><bdi>{ledgerAmount(product[`${site}Kg`])}</bdi> {t("inventory.kg")}</dd>
            <dd className="text-xs text-ink-soft">{t("inventory.average")} · <bdi>{ledgerAmount(product[`${site}Rate`])}</bdi> {currency}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm font-semibold">{t("inventory.valuation")}: <bdi>{ledgerAmount(product.valuation)}</bdi> {currency}</p>
      {product.hasNonWeight && <p className="text-sm text-ink-soft">{t("inventory.weightOnly")}</p>}
      <fieldset disabled={isLoading} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {stockActions.map((action) => {
            const Icon = Icons[action];
            return (
              <button key={action} type="button" aria-pressed={kind === action} onClick={() => setKind(action)}
                className="flex cursor-pointer items-center gap-2 rounded-md bg-paper p-3 text-start text-sm font-semibold transition-colors hover:bg-surface-2 aria-pressed:bg-primary aria-pressed:text-on-primary">
                <Icon aria-hidden className="size-5 shrink-0" />{t(`inventory.kind.${action}`)}
              </button>
            );
          })}
        </div>
        <p className="rounded-md bg-primary/5 p-3 text-sm leading-relaxed">{t(`inventory.hint.${kind}`)}</p>
        <div key={kind} className="grid gap-3 sm:grid-cols-2">
          <label className={FIELD}>{t("inventory.weight")}<Input required name="kg" dir="ltr" inputMode="decimal" /></label>
          {kind === "BUY" && <label className={FIELD}>{t("inventory.rate")} · {currency}<Input name="rate" required dir="ltr" inputMode="decimal" /></label>}
          {sale && <label className={FIELD}>{t("inventory.proceeds")} · {currency}<Input name="proceeds" required dir="ltr" inputMode="decimal" /></label>}
        </div>
        <label className={FIELD}>{t("note")}<Input name="note" maxLength={300} /></label>
        <Button type="submit" isLoading={isLoading} className="w-full">{t("inventory.save")} · {t(`inventory.kind.${kind}`)}</Button>
      </fieldset>
    </form>
  );
};

export default StockForm;
