"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import { ledgerAmount } from "@/lib/ledger";
import { useVoidExpenseMutation } from "@/store/dashboardOperationsEndpoints";
import type { TExpenses } from "@/validation/adminOperations";
import { PANEL, TITLE } from "./styles";

const ExpenseHistory = ({ data }: { data: TExpenses }) => {
  const t = useTranslations("dashboard.operations");
  const [voidEntry, { isLoading, error, reset }] = useVoidExpenseMutation();
  return (
    <section className={PANEL}>
      <h2 className={TITLE}>{t("expenses.history")}</h2>
      <ul className="max-h-[32rem] divide-y divide-ink/10 overflow-y-auto">
        {data.entries.map(({ id, label, category, amount, voided, spentOn, note }) => {
          const title = label || t(`expenses.categories.${category}`);
          const price = `${ledgerAmount(amount)} ${data.currency}`;
          return (
            <li key={id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
              <div className="min-w-0 grow [overflow-wrap:anywhere]">
                <b>{title}</b> · <time dateTime={spentOn}>{spentOn}</time>
                {note && <p className="text-ink-soft">{note}</p>}
              </div>
              <bdi className={voided ? "line-through opacity-60" : "font-bold"}>{price}</bdi>
              {voided ? <span>{t("expenses.voided")}</span> : (
                <Dialog title={t("expenses.voidTitle")} body={`${title} · ${price} · ${spentOn}`}
                  confirmLabel={t("confirm")} cancelLabel={t("cancel")} onOpen={reset} isBusy={isLoading}
                  error={error ? t("failed") : null} onConfirm={async () => {
                    const result = await voidEntry(id);
                    if (result.error) return false;
                    toast.success(t("expenses.voided"));
                    return true;
                  }} trigger={(props) => <Button {...props} size="sm" variant="ghost" className="text-danger">{t("expenses.void")}</Button>} />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default ExpenseHistory;
