import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import type { IInvoiceView, IOrderSummary, TEmployeeRole } from "@/interface";
import { canManageInvoices } from "@/lib/dashboardRoles";
import { canIssueInvoice, canVoidInvoice } from "@/lib/invoiceActionRules";
import { invoicePrintPath } from "@/lib/invoicePrintPath";
import type { TLocale } from "@/lib/locale";
import InvoiceHeader from "./Invoice/InvoiceHeader";
import InvoiceLines from "./Invoice/InvoiceLines";
import InvoiceTotals from "./Invoice/InvoiceTotals";
import IssueInvoiceDialog from "./Invoice/IssueInvoiceDialog";
import VoidInvoiceDialog from "./Invoice/VoidInvoiceDialog";
import OrderSectionCard from "./OrderSectionCard";

interface IProps {
  locale: TLocale;
  role: TEmployeeRole;
  order: Pick<IOrderSummary, "id" | "status" | "paymentStatus">;
  invoice: IInvoiceView | null;
}

const OrderInvoiceCard = async ({ locale, role, order, invoice }: IProps) => {
  const t = await getTranslations({ locale, namespace: "dashboard.orders" });
  const canManage = canManageInvoices(role);
  const invoiceStatus = invoice?.status ?? null;
  const action = canIssueInvoice(role, order, invoiceStatus) ? (
    <IssueInvoiceDialog orderId={order.id} isReplacement={invoiceStatus === "VOID"} />
  ) : invoice && canVoidInvoice(role, invoiceStatus) ? <VoidInvoiceDialog invoiceId={invoice.id} /> : null;
  const printLink = invoice && canManage ? (
    <Link href={invoicePrintPath(order.id, invoice.id)} prefetch={false} className={buttonVariants({ variant: "ghost" })}>
      {t("invoice.print.preview")}
    </Link>
  ) : null;
  const headerActions = action || printLink ? (
    <div className="flex flex-wrap justify-end gap-2">{printLink}{action}</div>
  ) : undefined;

  return (
    <OrderSectionCard title={t("sections.invoice")} action={headerActions}>
      {invoice ? (
        <>
          <InvoiceHeader locale={locale} invoice={invoice} showEmail={canManage} />
          <InvoiceLines locale={locale} lines={invoice.lines} />
          <InvoiceTotals locale={locale} invoice={invoice} />
          {invoice.notes ? <p className="break-words text-sm text-ink-soft">{invoice.notes}</p> : null}
        </>
      ) : <p className="text-sm text-ink-soft">{t("invoice.empty")}</p>}
    </OrderSectionCard>
  );
};

export default OrderInvoiceCard;
