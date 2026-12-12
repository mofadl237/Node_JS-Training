import { getTranslations } from "next-intl/server";
import OrderMoney from "@/components/Dashboard/Orders/OrderMoney";
import type { TLocale } from "@/lib/locale";
import { getAdminPaymentSummary } from "@/lib/server/adminOrderQueries";

interface IProps {
  locale: TLocale;
}

const PaymentsCollectedSummary = async ({ locale }: IProps) => {
  const [summary, t] = await Promise.all([
    getAdminPaymentSummary(),
    getTranslations({ locale, namespace: "dashboard.paymentQueue.collected" }),
  ]);

  return (
    <section className="space-y-3 rounded-md border border-ink/10 bg-surface p-4" aria-labelledby="collected-payments">
      <div>
        <h2 id="collected-payments" className="font-display text-xl text-ink">{t("title")}</h2>
        <p className="text-sm text-ink-soft">{t("description")}</p>
      </div>
      {!summary.ok ? <p role="status" className="text-sm text-ink-soft">{t("unavailable")}</p> : (
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(["online", "cod", "bank", "instapay", "wallets", "unclassified"] as const).map((field) => (
            <div key={field} className="min-w-0 space-y-1 rounded-sm bg-surface-2 p-3">
              <dt className="text-sm text-ink-soft">{t(field)}</dt>
              <dd className="break-words font-semibold text-ink"><OrderMoney amount={summary.data[field]} currency={summary.data.currency} /></dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
};

export default PaymentsCollectedSummary;
