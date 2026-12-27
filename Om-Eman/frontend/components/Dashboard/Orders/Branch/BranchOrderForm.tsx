"use client";

import { Store, Truck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useBranchOrder } from "@/hooks/useBranchOrder";
import BranchPicker from "./BranchPicker";

const BranchOrderForm = () => {
  const t = useTranslations();
  const { lines, setLines, shipping, setShipping, busy, review, edit, submit, error } = useBranchOrder();
  const fields = ["name", "phone", "email", ...(shipping ? ["governorate", "city", "street", "shipping"] : [])];
  return (
    <form onSubmit={submit} className="animate-fade-up mt-4 space-y-4 rounded-lg border border-primary/20 bg-surface p-4 text-sm shadow-rest sm:p-6">
      <fieldset disabled={busy || Boolean(review)} className="grid min-w-0 gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button variant={!shipping ? "primary" : "soft"} aria-pressed={!shipping} onClick={() => setShipping(false)}>
              <Store aria-hidden className="size-5" />{t("dashboard.branch.pickup")}
            </Button>
            <Button variant={shipping ? "primary" : "soft"} aria-pressed={shipping} onClick={() => setShipping(true)}>
              <Truck aria-hidden className="size-5" />{t("dashboard.branch.delivery")}
            </Button>
          </div>
          <p className="text-ink-soft">{t(shipping ? "dashboard.branch.cod" : "dashboard.branch.free")}</p>
          <label className="flex items-center gap-2 rounded-md bg-paper p-3">
            <input type="checkbox" name="fromBranchStock" className="size-5 shrink-0 accent-primary" />
            {t("dashboard.branch.fromBranchStock")}
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((key) => (
              <label key={key} className="space-y-1">
                <span>{t(`dashboard.branch.${key}`)}</span>
                <Input name={key} required={key !== "email"} type={key === "email" ? "email" : key === "phone" ? "tel" : "text"}
                  inputMode={key === "shipping" ? "decimal" : undefined} maxLength={key === "email" ? 254 : 200} />
              </label>
            ))}
          </div>
        </div>
        <BranchPicker lines={lines} onChange={setLines} />
      </fieldset>
      {review && (
        <div className="animate-fade-up space-y-3 rounded-md bg-card-1 p-4">
          {review.quote.lines.map((line) => (
            <div key={line.id} className="flex flex-wrap justify-between gap-2">
              <bdi>{lines.find(({ pack }) => pack.id === line.id)?.pack.sku} · {line.price}</bdi>
              <bdi>{line.total} {review.quote.currency}</bdi>
            </div>
          ))}
          <dl className="grid grid-cols-2 gap-3 border-t border-ink/15 pt-3 sm:grid-cols-3">
            {(["subtotal", "shipping", "total"] as const).map((key) => (
              <div key={key}><dt>{t(`orderSuccess.${key === "total" ? "grandTotal" : key}`)}</dt>
                <dd className="font-bold"><bdi>{review.quote[key]} {review.quote.currency}</bdi></dd></div>
            ))}
          </dl>
          {review.quote.missingCost && <p className="text-danger">{t("dashboard.branch.missingCost")}</p>}
          {!shipping && <label className="flex items-center gap-2 font-semibold"><input type="checkbox" name="collected" required className="size-5 accent-primary" />{t("dashboard.branch.collected")}</label>}
        </div>
      )}
      {error && <p role="alert" className="text-danger">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" isLoading={busy} disabled={!lines.length}>{t(review ? "dashboard.branch.create" : "dashboard.branch.review")}</Button>
        {review && <Button variant="soft" disabled={busy} onClick={edit}>{t("dashboard.branch.edit")}</Button>}
      </div>
    </form>
  );
};

export default BranchOrderForm;
