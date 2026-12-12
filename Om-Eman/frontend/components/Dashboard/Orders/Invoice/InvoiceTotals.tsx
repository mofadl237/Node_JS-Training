import { getTranslations } from "next-intl/server";
import type { IInvoiceView } from "@/interface";
import type { TLocale } from "@/lib/locale";
import OrderDetailFields from "../OrderDetailFields";
import OrderMoney from "../OrderMoney";

interface IProps {
  locale: TLocale;
  invoice: Pick<IInvoiceView, "subtotal" | "discountTotal" | "shippingTotal" | "taxTotal" | "taxRateSnapshot" | "grandTotal">;
}

const InvoiceTotals = async ({ locale, invoice }: IProps) => {
  const t = await getTranslations({ locale });
  const currency = t("common.currencyEgp");
  const money = (amount: string) => <OrderMoney amount={amount} currency={currency} />;

  return (
    <div className="space-y-3 rounded-sm bg-surface-2 p-4">
      <h3 className="font-semibold text-ink">{t("dashboard.orders.invoice.totals")}</h3>
      <OrderDetailFields fields={[
        { label: t("dashboard.orders.invoice.subtotal"), value: money(invoice.subtotal) },
        { label: t("dashboard.orders.invoice.discount"), value: money(invoice.discountTotal) },
        { label: t("dashboard.orders.invoice.shipping"), value: money(invoice.shippingTotal) },
        { label: t("dashboard.orders.invoice.tax"), value: money(invoice.taxTotal) },
        { label: t("dashboard.orders.invoice.taxRate"), value: invoice.taxRateSnapshot ?? t("dashboard.orders.notAvailable"), dir: "ltr" },
        { label: t("dashboard.orders.invoice.grandTotal"), value: money(invoice.grandTotal) },
      ]} />
    </div>
  );
};

export default InvoiceTotals;
