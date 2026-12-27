"use client";

import { useState, type FormEvent } from "react";
import { Plus, ReceiptText } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ledgerInput } from "@/lib/ledger";
import { useLedgerEntry } from "@/hooks/useLedgerEntry";
import { useAddExpenseMutation } from "@/store/dashboardOperationsEndpoints";
import { expenseCategories, newExpenseSchema } from "@/validation/adminOperations";
import { FIELD, PANEL, TITLE } from "./styles";

interface IProps { date: string; currency: string; onMonth: (value: string) => void }

const ExpenseForm = ({ date, currency, onMonth }: IProps) => {
  const t = useTranslations("dashboard.operations");
  const [category, setCategory] = useState<string>(expenseCategories[0]);
  const [add, { isLoading }] = useAddExpenseMutation();
  const { record } = useLedgerEntry();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    void record(async (id) => {
      const parsed = newExpenseSchema.safeParse({
        ...Object.fromEntries(values), id, category, amount: ledgerInput(values.get("amount")),
      });
      if (!parsed.success) throw new RangeError();
      await add(parsed.data).unwrap();
    }, () => {
      onMonth(String(values.get("spentOn")).slice(0, 7));
      form.reset();
    });
  };

  return (
    <form className={PANEL} onSubmit={submit}>
      <h2 className={TITLE}><ReceiptText aria-hidden className="text-primary" />{t("expenses.add")}</h2>
      <fieldset className="space-y-4" disabled={isLoading}>
        <legend className="mb-2 text-sm font-semibold text-ink-soft">{t("expenses.category")}</legend>
        <div className="flex flex-wrap gap-2">
          {expenseCategories.map((key) => (
            <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)}
              className="min-h-10 cursor-pointer rounded-full bg-surface-2 px-3 text-sm font-semibold transition-all hover:shadow-rest focus-visible:outline-primary aria-pressed:bg-primary aria-pressed:text-on-primary motion-safe:active:scale-95">
              {t(`expenses.categories.${key}`)}
            </button>
          ))}
        </div>
        {category === "OTHER" && <label className={FIELD}>{t("expenses.custom")}<Input name="label" required maxLength={80} /></label>}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={FIELD}>{t("expenses.amount")} · {currency}<Input name="amount" required dir="ltr" inputMode="decimal" /></label>
          <label className={FIELD}>{t("expenses.date")}<Input name="spentOn" type="date" defaultValue={date} required /></label>
        </div>
        <label className={FIELD}>{t("note")}<Input name="note" maxLength={300} /></label>
        <Button type="submit" className="w-full" isLoading={isLoading}><Plus aria-hidden className="size-4" />{t("expenses.save")}</Button>
      </fieldset>
    </form>
  );
};

export default ExpenseForm;
