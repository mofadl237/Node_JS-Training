import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import type { IInvoiceView } from "@/interface";
import { getLocaleDirection, type TLocale } from "@/lib/locale";
import InvoiceHeader from "../InvoiceHeader";
import InvoiceTotals from "../InvoiceTotals";
import styles from "./InvoicePrint.module.css";
import InvoicePrintLines from "./InvoicePrintLines";
import PrintInvoiceButton from "./PrintInvoiceButton";

interface IProps {
  backHref: string;
  locale: TLocale;
  invoice: IInvoiceView;
}

const InvoicePrintLayout = async ({ locale, invoice, backHref }: IProps) => {
  const t = await getTranslations({ locale, namespace: "dashboard.orders.invoice.print" });
  const isVoid = invoice.status === "VOID";

  return (
    <main className={styles.preview} dir={getLocaleDirection(locale)} data-invoice-print>
      <div className={styles.controls}>
        <Link href={backHref} className={buttonVariants({ variant: "soft" })}>{t("back")}</Link>
        <PrintInvoiceButton label={t("action")} />
      </div>
      <article className={styles.sheet} aria-labelledby="invoice-print-title">
        <div className={styles.heading}>
          <h1 id="invoice-print-title" className="mb-4 font-display text-3xl font-bold">{t("title")}</h1>
          {isVoid ? <p className={styles.voidStamp}>{t("voidStamp")}</p> : null}
          <InvoiceHeader locale={locale} invoice={invoice} showEmail />
        </div>
        <InvoicePrintLines locale={locale} lines={invoice.lines} isVoid={isVoid} />
        <div className={styles.totals}>
          <InvoiceTotals locale={locale} invoice={invoice} />
        </div>
      </article>
    </main>
  );
};

export default InvoicePrintLayout;
