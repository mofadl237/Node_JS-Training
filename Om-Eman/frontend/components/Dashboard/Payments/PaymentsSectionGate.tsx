import { getTranslations, setRequestLocale } from "next-intl/server";
import { ErrorState } from "@/components/shared/ErrorState";
import { routing } from "@/i18n/routing";
import { normalizeAdminPaymentQueueQuery, type TAdminPaymentsSearchParams } from "@/lib/adminPaymentsQuery";
import { canReviewPayments } from "@/lib/dashboardRoles";
import { isLocale } from "@/lib/locale";
import { requireEmployee } from "@/lib/server/requireEmployee";
import PaymentsQueueSection from "./PaymentsQueueSection";
import { paymentPeriodSchema } from "@/validation/adminPaymentSummary";

interface IProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<TAdminPaymentsSearchParams>;
}

const PaymentsSectionGate = async ({ params, searchParams }: IProps) => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const employee = await requireEmployee();
  if (!canReviewPayments(employee.role)) {
    const t = await getTranslations({ locale: safeLocale });
    return <ErrorState title={t("dashboard.paymentQueue.forbiddenTitle")} body={t("dashboard.errors.forbidden")} />;
  }

  const filters = await searchParams;
  const query = normalizeAdminPaymentQueueQuery(filters);
  const range = paymentPeriodSchema.safeParse({ from: filters.from || undefined, to: filters.to || undefined,
    receiptPage: filters.receiptPage });
  return <PaymentsQueueSection locale={safeLocale} query={query} period={range.success ? range.data : null}
    canManageDestinations={employee.role === "OWNER"} />;
};

export default PaymentsSectionGate;
