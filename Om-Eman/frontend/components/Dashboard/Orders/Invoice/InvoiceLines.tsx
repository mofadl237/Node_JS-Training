import { getTranslations } from "next-intl/server";
import type { IInvoiceLine } from "@/interface";
import type { TLocale } from "@/lib/locale";
import { pickLocalized } from "@/lib/localized";
import OrderDetailFields from "../OrderDetailFields";
import OrderMoney from "../OrderMoney";

interface IProps {
  locale: TLocale;
  lines: readonly IInvoiceLine[];
}

const InvoiceLines = async ({ locale, lines }: IProps) => {
  const t = await getTranslations({ locale });
  const currency = t("common.currencyEgp");
  const money = (amount: string) => <OrderMoney amount={amount} currency={currency} />;

  return (
    <div className="space-y-2">
      <h3 className="font-semibold text-ink">{t("dashboard.orders.invoice.lines")}</h3>
      {lines.length === 0 ? (
        <p className="text-sm text-ink-soft">{t("dashboard.orders.invoice.linesEmpty")}</p>
      ) : (
        <ul className="divide-y divide-ink/10">
          {lines.map((line) => (
            <li key={line.id} className="space-y-2 py-3">
              <p className="break-words font-semibold text-ink">
                {pickLocalized(locale, line.descriptionAr, line.descriptionEn) ?? line.descriptionAr}
              </p>
              <p className="break-words text-xs text-ink-soft">
                {t("dashboard.orders.items.sku")}: <bdi dir="ltr">{line.sku}</bdi>
              </p>
              <OrderDetailFields className="lg:grid-cols-3" fields={[
                { label: t("dashboard.orders.invoice.lineQuantity"), value: line.quantity, dir: "ltr" },
                { label: t("dashboard.orders.invoice.lineUnitPrice"), value: money(line.unitPrice) },
                { label: t("dashboard.orders.invoice.discount"), value: money(line.discountAmount) },
                { label: t("dashboard.orders.invoice.taxRate"), value: line.taxRate ?? t("dashboard.orders.notAvailable"), dir: "ltr" },
                { label: t("dashboard.orders.invoice.tax"), value: money(line.taxAmount) },
                { label: t("dashboard.orders.invoice.lineTotal"), value: money(line.lineTotal) },
              ]} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default InvoiceLines;
