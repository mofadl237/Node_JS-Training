import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { IAdminPaymentSummary } from "@/interface/onlinePayment";
import type { TLocale } from "@/lib/locale";
import type { TPaymentPeriod } from "@/validation/adminPaymentSummary";
import OrderMoney from "@/components/Dashboard/Orders/OrderMoney";

interface IProps {
  data: IAdminPaymentSummary;
  locale: TLocale;
  period: TPaymentPeriod;
}

const PaymentReceipts = async ({ data, locale, period }: IProps) => {
  const t = await getTranslations({ locale, namespace: "dashboard.profit" });
  const time = new Intl.DateTimeFormat(locale, { timeZone: "Africa/Cairo", dateStyle: "medium", timeStyle: "short" });
  const page = period.receiptPage;
  const href = (receiptPage: number) => ({ pathname: "/dashboard/payments", query: { ...period, receiptPage }, hash: "receipts" });
  const link = "font-semibold text-primary underline-offset-4 hover:underline";
  const row = "flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 py-3 text-sm";
  return (
    <div className="grid min-w-0 gap-5 xl:grid-cols-2">
      <section className="rounded-md bg-surface-2 p-4">
        <h3 className="font-semibold">{t("outstanding")}: <OrderMoney amount={data.outstanding} currency={data.currency} /></h3>
        <p className="my-2 text-xs leading-relaxed text-ink-soft">{t("expected")}</p>
        <ul className="max-h-80 overflow-y-auto">
          {data.pending.map((item) => (
            <li key={item.orderId} className={row}>
              <div>
                <Link className={link} href={`/dashboard/orders/${item.orderId}`}>{item.orderNumber}</Link> · {item.carrier}
                <p>{t("due", { delivered: item.delivered, due: item.due })}</p>
              </div>
              <OrderMoney amount={item.amount} currency={data.currency} />
              <Link className={link} href={`/dashboard/orders/${item.orderId}`}>{t("settle")}</Link>
            </li>
          ))}
        </ul>
        {!data.pending.length && <p className="text-sm">{t("noPending")}</p>}
      </section>
      <section id="receipts" className="scroll-mt-20 rounded-md border border-ink/10 p-4">
        <h3 className="font-semibold">{t("receipts")} ({data.receiptCount})</h3>
        <ul className="max-h-80 overflow-y-auto">
          {data.receipts.map((item) => (
            <li key={`${item.orderId}-${item.at}`} className={row}>
              <div>
                <Link className={link} href={item.method === "BULK" ? "/dashboard/inventory" : `/dashboard/orders/${item.orderId}`}>{item.orderNumber}</Link> · {t(item.method)}
                <time className="block text-ink-soft" dateTime={item.at}>{time.format(new Date(item.at))}</time>
              </div>
              <OrderMoney amount={item.amount} currency={data.currency} />
            </li>
          ))}
        </ul>
        {!data.receipts.length && <p className="text-sm">{t("empty")}</p>}
        <nav className="mt-3 flex gap-4">
          {page > 1 && <Link className={link} href={href(page - 1)}>{t("previous")}</Link>}
          {page * 50 < data.receiptCount && <Link className={link} href={href(page + 1)}>{t("next")}</Link>}
        </nav>
      </section>
    </div>
  );
};

export default PaymentReceipts;
