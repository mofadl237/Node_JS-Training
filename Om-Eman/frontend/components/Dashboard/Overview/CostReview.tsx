"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Dialog from "@/components/ui/Dialog";
import { formatDecimalText } from "@/lib/formatDecimalText";
import { ledgerInput } from "@/lib/ledger";
import { useRecordHistoricalCostMutation } from "@/store/dashboardOverviewEndpoints";
import { reconcileSchema, type TAdminOverview } from "@/validation/adminOverview";

interface IProps { data: TAdminOverview }
type TGap = TAdminOverview["gaps"][number];

const CostReview = ({ data }: IProps) => {
  const t = useTranslations("dashboard.overview.review");
  const [value, setValue] = useState("");
  const [save, { isLoading, error, reset }] = useRecordHistoricalCostMutation();
  const valid = /^\d{1,14}(?:\.\d{1,4})?$/.test(ledgerInput(value));
  const confirm = async ({ kind, orderId, itemId, estimate }: TGap) => {
    const parsed = reconcileSchema.safeParse({ kind, orderId, amount: ledgerInput(value),
      ...(kind === "item" ? { itemId } : { previous: estimate }),
    });
    if (!parsed.success) return false;
    const result = await save(parsed.data);
    if (result.error) return false;
    toast.success(t("saved"));
    return true;
  };
  if (!data.gaps.length) return null;
  return (
    <section className="rounded-lg border border-accent/35 bg-surface p-4 shadow-rest sm:p-5">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold"><ClipboardList aria-hidden className="text-primary" />{t("title")}</h2>
      <p className="my-2 text-sm leading-6 text-ink-soft">{t("hint")}</p>
      <ul className="max-h-96 divide-y divide-ink/10 overflow-y-auto">
        {data.gaps.map((gap) => {
          const { orderId, orderNumber, kind, estimate, itemId, name, pack } = gap;
          const detail = [name, pack, gap.quantity ? `× ${formatDecimalText(gap.quantity)}` : null].filter(Boolean).join(" · ");
          return (
            <li key={`${orderId}-${itemId ?? kind}`} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <div className="min-w-0 space-y-1 [overflow-wrap:anywhere]">
                <Link className="font-semibold text-primary underline underline-offset-4" href={`/dashboard/orders/${encodeURIComponent(orderId)}`}><bdi>{orderNumber}</bdi></Link>
                <p>{detail || t(kind)}</p>
                {estimate !== null && <p>{t("estimate")}: {formatDecimalText(estimate)} {data.currency}</p>}
              </div>
              {(kind === "item" || kind === "shipping") && (
                <Dialog title={t(kind)} body={`${orderNumber} · ${detail || t("estimate")}`} cancelLabel={t("cancel")} confirmLabel={t("save")}
                  isBusy={isLoading} isConfirmDisabled={!valid} error={error ? t("error") : null}
                  onOpen={() => { reset(); setValue(formatDecimalText(estimate)); }} onConfirm={() => confirm(gap)}
                  trigger={(props) => <Button {...props} variant="soft" className="px-4 text-sm">{t(kind === "item" ? "unit" : "estimate")}</Button>}>
                  <label className="mt-4 grid gap-2 text-sm font-semibold">{t(kind === "item" ? "unitHint" : "estimateHint")} ({data.currency})
                    <Input value={value} dir="ltr" required inputMode="decimal" disabled={isLoading} hasError={!!value && !valid}
                      onChange={(event) => setValue(event.target.value)} />
                  </label>
                  {valid && Number(ledgerInput(value)) === 0 && <p className="mt-2 text-sm text-danger">{t("zero")}</p>}
                </Dialog>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default CostReview;
