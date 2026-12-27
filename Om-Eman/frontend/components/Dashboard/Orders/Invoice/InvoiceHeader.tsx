import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/Badge";
import type { IInvoiceView } from "@/interface";
import { formatCairoDateTime } from "@/lib/cairoTime";
import type { TLocale } from "@/lib/locale";
import OrderDetailFields from "../OrderDetailFields";

interface IProps {
  locale: TLocale;
  invoice: IInvoiceView;
  showEmail: boolean;
}

const InvoiceHeader = async ({ locale, invoice, showEmail }: IProps) => {
  const t = await getTranslations({ locale, namespace: "dashboard.orders" });
  const roles = await getTranslations({ locale, namespace: "dashboard.roles" });

  return (
    <header className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs text-ink-soft">{t("invoice.number")}</p>
          <p className="font-display text-lg text-ink"><bdi dir="ltr">{invoice.invoiceNumber}</bdi></p>
        </div>
        <Badge variant={invoice.status === "ISSUED" ? "primary" : "outline"}>
          {t(`invoiceStatus.${invoice.status}`)}
        </Badge>
      </div>
      <OrderDetailFields fields={[
        { label: t("invoice.issuedAt"), value: formatCairoDateTime(invoice.issuedAt, locale) },
        { label: t("invoice.sellerName"), value: invoice.sellerName },
        { label: t("invoice.approvedBy"), value: invoice.approverName
          ? `${invoice.approverName}${invoice.approverRole ? ` · ${roles(invoice.approverRole)}` : ""}` : t("notAvailable") },
        { label: t("invoice.customerName"), value: invoice.customerName },
        { label: t("invoice.customerPhone"), value: invoice.customerPhone, dir: "ltr" },
        ...(showEmail && invoice.customerEmail ? [
          { label: t("invoice.customerEmail"), value: invoice.customerEmail, dir: "ltr" as const },
        ] : []),
      ]} />
      {invoice.voidedAt || invoice.voidReason ? (
        <div className="space-y-1 break-words rounded-sm bg-danger/10 p-3 text-sm text-danger">
          {invoice.voidedAt ? <p>{t("invoice.voidedAt")}: {formatCairoDateTime(invoice.voidedAt, locale)}</p> : null}
          {invoice.voidReason ? <p>{t("invoice.voidReason")}: {invoice.voidReason}</p> : null}
        </div>
      ) : null}
    </header>
  );
};

export default InvoiceHeader;
