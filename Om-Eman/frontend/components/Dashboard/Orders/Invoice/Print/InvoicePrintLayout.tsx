import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { BRAND_ASSETS } from "@/lib/brandAssets";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import type { IInvoiceView, IOrderView } from "@/interface";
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
  gift?: IOrderView["gift"];
}

const InvoicePrintLayout = async ({ locale, invoice, backHref, gift }: IProps) => {
  const t = await getTranslations({ locale, namespace: "dashboard.orders.invoice.print" });
  const isVoid = invoice.status === "VOID";

  return (
    <main className={styles.preview} dir={getLocaleDirection(locale)} data-invoice-print data-theme="attar">
      <div className={styles.controls} data-print-controls>
        <Link href={backHref} className={buttonVariants({ variant: "soft" })}>{t("back")}</Link>
        <PrintInvoiceButton label={t("action")} />
      </div>
      <article className={styles.sheet} aria-labelledby="invoice-print-title">
        <div className={styles.heading}>
          <Image src={BRAND_ASSETS.fullLogo} alt={invoice.sellerName} width={84} height={84} unoptimized />
          <h1 id="invoice-print-title" className="mb-4 font-display text-3xl font-bold">{t("title")}</h1>
          {isVoid ? <p className={styles.voidStamp}>{t("voidStamp")}</p> : null}
          <InvoiceHeader locale={locale} invoice={invoice} showEmail />
        </div>
        <InvoicePrintLines locale={locale} lines={invoice.lines} isVoid={isVoid} />
        <div className={styles.totals}>
          <InvoiceTotals locale={locale} invoice={invoice} />
          {invoice.notes && <p className="mt-3 text-sm font-semibold">{invoice.notes}</p>}
          {!isVoid && gift && <a href={gift.url} className="mt-4 flex break-inside-avoid items-center gap-4 rounded-md bg-paper p-3 text-primary">
            <Image unoptimized loading="eager" src={gift.qr} alt={t("gift")} width={100} height={100} />
            <div className="min-w-0 space-y-2"><b>{t("gift")}</b>
              <span className="block w-fit rounded-full border-b-4 border-accent bg-primary px-5 py-2 text-sm font-bold text-on-primary">{t("giftAction")}</span>
            </div>
          </a>}
        </div>
      </article>
    </main>
  );
};

export default InvoicePrintLayout;
