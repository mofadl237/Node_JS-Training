import { getTranslations } from "next-intl/server";
import type { IInvoiceLine } from "@/interface";
import type { TLocale } from "@/lib/locale";
import { pickLocalized } from "@/lib/localized";
import styles from "./InvoicePrint.module.css";

interface IProps {
  locale: TLocale;
  lines: readonly IInvoiceLine[];
  isVoid: boolean;
}

const InvoicePrintLines = async ({ locale, lines, isVoid }: IProps) => {
  const t = await getTranslations({ locale });
  const currency = t("common.currencyEgp");

  return (
    <section aria-labelledby="invoice-print-lines" className="my-5">
      <h2 id="invoice-print-lines" className="mb-2 font-semibold">{t("dashboard.orders.invoice.lines")}</h2>
      {lines.length === 0 ? (
        <p className="text-sm">{t("dashboard.orders.invoice.linesEmpty")}</p>
      ) : (
        <div className={styles.tableViewport} role="region" tabIndex={0} aria-labelledby="invoice-print-lines">
          <table className={styles.lines} aria-labelledby="invoice-print-lines">
            <colgroup>
              <col className={styles.descriptionColumn} />
              <col className={styles.quantityColumn} />
              <col span={4} />
            </colgroup>
            <thead>
              {isVoid ? (
                <tr className={styles.repeatedVoid}>
                  <th colSpan={6}>{t("dashboard.orders.invoice.print.voidStamp")}</th>
                </tr>
              ) : null}
              <tr>
                <th scope="col">{t("dashboard.orders.invoice.lineDescription")}</th>
                <th scope="col">{t("dashboard.orders.invoice.lineQuantity")}</th>
                <th scope="col">{t("dashboard.orders.invoice.lineUnitPrice")} ({currency})</th>
                <th scope="col">{t("dashboard.orders.invoice.discount")} ({currency})</th>
                <th scope="col">{t("dashboard.orders.invoice.tax")} ({currency})</th>
                <th scope="col">{t("dashboard.orders.invoice.lineTotal")} ({currency})</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => (
                <tr key={line.id}>
                  <th scope="row">
                    {pickLocalized(locale, line.descriptionAr, line.descriptionEn) ?? line.descriptionAr}
                    <span className="block text-xs font-normal"><bdi dir="ltr">{line.sku}</bdi></span>
                  </th>
                  <td><bdi dir="ltr">{line.quantity}</bdi></td>
                  <td><bdi dir="ltr">{line.unitPrice}</bdi></td>
                  <td><bdi dir="ltr">{line.discountAmount}</bdi></td>
                  <td><bdi dir="ltr">{line.taxAmount}</bdi></td>
                  <td><bdi dir="ltr">{line.lineTotal}</bdi></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default InvoicePrintLines;
