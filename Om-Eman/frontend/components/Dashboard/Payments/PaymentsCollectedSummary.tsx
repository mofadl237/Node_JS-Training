import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import OrderMoney from "@/components/Dashboard/Orders/OrderMoney";
import type { TLocale } from "@/lib/locale";
import { getAdminPaymentSummary } from "@/lib/server/adminOrderQueries";
import type { TPaymentPeriod } from "@/validation/adminPaymentSummary";
import ProductProfits from "./ProductProfits";
import PaymentReceipts from "./PaymentReceipts";

interface IProps {
  locale: TLocale;
  period: TPaymentPeriod | null;
}

const PaymentsCollectedSummary = async ({ locale, period }: IProps) => {
  const [summary, t, channels] = await Promise.all([
    period ? getAdminPaymentSummary(period) : null,
    getTranslations({ locale, namespace: "dashboard.profit" }),
    getTranslations({ locale, namespace: "dashboard.paymentQueue.collected" }),
  ]);
  const data = summary?.ok ? summary.data : null;
  return (
    <section className="space-y-5 rounded-lg border border-ink/10 bg-surface p-4 shadow-rest md:p-6">
      <h2 className="font-display text-2xl text-ink">{t("title")}</h2>
      <form method="get" className="flex flex-wrap items-end gap-3">
        {(["from", "to"] as const).map((key) => (
          <label key={key} className="min-w-40 flex-1 space-y-1 text-sm font-medium">
            <span>{t(key)}</span>
            <Input type="date" name={key} defaultValue={period?.[key]} />
          </label>
        ))}
        <button type="submit" className={buttonVariants()}>{t("apply")}</button>
        <Link href="/dashboard/payments" className={buttonVariants({ variant: "soft" })}>{t("all")}</Link>
      </form>
      <p className="text-sm text-ink-soft">{channels("description")}</p>
      {!period || !data ? <p role="alert" className="text-danger">{period ? channels("unavailable") : t("invalid")}</p> : (
        <>
          {data.incomplete > 0 && (
            <p role="status" className="rounded-md border border-accent/40 bg-accent/10 p-3 text-sm">
              {t("incomplete", { count: data.incomplete })}
            </p>
          )}
          <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {(["total", "sales", "shipping", "cost", "profit", "expenses", "afterExpenses", "partner", "owner", "purchases", "externalSales"] as const).map((field) => (
              <div key={field} className="min-w-0 rounded-md bg-surface-2 p-4 transition-shadow hover:shadow-rest data-[highlight=true]:bg-primary/10"
                data-highlight={field === "partner" || field === "owner"}>
                <dt className="text-sm text-ink-soft">{t(field)}</dt>
                <dd className="mt-2 wrap-anywhere text-lg font-semibold tabular-nums text-ink">
                  {data.incomplete > 0 && ["afterExpenses", "partner", "owner"].includes(field)
                    ? t("pendingCosts") : <OrderMoney amount={data[field]} currency={data.currency} />}
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-sm text-ink-soft">{t("rule")}</p>
          <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {(["online", "cod", "bank", "instapay", "wallets", "unclassified"] as const).map((field) => (
              <div key={field} className="flex flex-wrap justify-between gap-2 border-b border-ink/10 py-2">
                <dt className="text-ink-soft">{channels(field)}</dt>
                <dd className="font-semibold"><OrderMoney amount={data[field]} currency={data.currency} /></dd>
              </div>
            ))}
          </dl>
          <ProductProfits data={data} locale={locale} />
          <PaymentReceipts data={data} locale={locale} period={period} />
        </>
      )}
    </section>
  );
};

export default PaymentsCollectedSummary;
