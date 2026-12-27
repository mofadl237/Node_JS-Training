import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ErrorState } from "@/components/shared/ErrorState";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { canManageInvoices } from "@/lib/dashboardRoles";
import { invoiceOrderPath } from "@/lib/invoicePrintPath";
import { isLocale } from "@/lib/locale";
import { getAdminOrder } from "@/lib/server/adminOrderQueries";
import { requireEmployee } from "@/lib/server/requireEmployee";
import { adminInvoiceIdSchema, adminOrderIdSchema } from "@/validation/adminOrderCommon";
import InvoicePrintLayout from "./InvoicePrintLayout";

interface IProps {
  params: Promise<{ locale: string; id: string; invoiceId: string }>;
}

const InvoicePrintSection = async ({ params }: IProps) => {
  const { locale, id, invoiceId } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const [employee, t] = await Promise.all([requireEmployee(), getTranslations({ locale })]);
  const orderId = adminOrderIdSchema.safeParse(id);
  const requestedInvoice = adminInvoiceIdSchema.safeParse(invoiceId);
  const backHref = orderId.success ? invoiceOrderPath(orderId.data) : "/dashboard/orders";
  const back = (
    <Link href={backHref} className={buttonVariants({ variant: "soft" })}>
      {t(orderId.success ? "dashboard.orders.invoice.print.back" : "dashboard.orders.backToOrders")}
    </Link>
  );

  if (!canManageInvoices(employee.role)) {
    return <ErrorState className="print:hidden" title={t("dashboard.orders.invoice.print.errorTitle")}
      body={t("dashboard.errors.forbidden")} action={back} />;
  }

  if (!orderId.success || !requestedInvoice.success) {
    return <ErrorState className="print:hidden" title={t("dashboard.orders.invoice.print.unavailableTitle")}
      body={t("dashboard.orders.invoice.print.unavailableBody")} action={back} />;
  }

  const result = await getAdminOrder(orderId.data);
  if (!result.ok) {
    return <ErrorState className="print:hidden" title={t("dashboard.orders.invoice.print.errorTitle")}
      body={t(resolveAdminErrorKey(result))} action={back} />;
  }

  const { invoice } = result.data;
  if (!invoice || invoice.id !== requestedInvoice.data) {
    return <ErrorState className="print:hidden" title={t("dashboard.orders.invoice.print.unavailableTitle")}
      body={t("dashboard.orders.invoice.print.unavailableBody")} action={back} />;
  }

  return <InvoicePrintLayout locale={locale} invoice={invoice} backHref={backHref} gift={result.data.gift} />;
};

export default InvoicePrintSection;
