import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { getAdminPayments } from "@/lib/server/adminOrderQueries";
import type { TAdminPaymentListQuery } from "@/validation/adminPayments";
import type { TPaymentPeriod } from "@/validation/adminPaymentSummary";
import PaymentQueueCard from "./PaymentQueueCard";
import PaymentsCollectedSummary from "./PaymentsCollectedSummary";
import PaymentsQueueCount from "./PaymentsQueueCount";
import PaymentsQueueRefresh from "./PaymentsQueueRefresh";

interface IProps {
  locale: TLocale;
  query: TAdminPaymentListQuery;
  period: TPaymentPeriod | null;
  canManageDestinations: boolean;
}

const PaymentsQueueSection = async ({ locale, query, period, canManageDestinations }: IProps) => {
  const [result, t] = await Promise.all([getAdminPayments(query), getTranslations({ locale })]);
  const isOutOfRange = result.ok && result.meta && result.meta.total > 0 && result.meta.page > result.meta.totalPages;
  const total = result.ok ? result.meta?.total : undefined;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-display text-3xl text-ink">{t(canManageDestinations ? "dashboard.paymentQueue.title" : "dashboard.profit.queue")}</h1>
          <p className="text-ink-soft">{t("dashboard.paymentQueue.subtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {total !== undefined ? (
            <PaymentsQueueCount value={total} locale={locale} label={t("dashboard.paymentQueue.countLabel")}
              announcement={t("dashboard.paymentQueue.countAnnouncement", { count: total })} />
          ) : null}
          <PaymentsQueueRefresh />
          {canManageDestinations ? (
            <Link href="/dashboard/payments/methods" className={buttonVariants({ variant: "soft" })}>
              {t("dashboard.paymentDestinations.title")}
            </Link>
          ) : null}
        </div>
      </header>
      {canManageDestinations && <PaymentsCollectedSummary locale={locale} period={period} />}
      <h2 className="font-display text-xl text-ink">{t("dashboard.profit.queue")}</h2>
      {!result.ok ? (
        <ErrorState title={t("dashboard.paymentQueue.errorTitle")} body={t(resolveAdminErrorKey(result))} />
      ) : isOutOfRange ? (
        <EmptyState title={t("dashboard.paymentQueue.outOfRangeTitle")} body={t("dashboard.paymentQueue.outOfRangeBody")}
          action={<Link href="/dashboard/payments" className={buttonVariants({ variant: "soft" })}>
            {t("dashboard.paymentQueue.backToQueue")}
          </Link>} />
      ) : result.data.length === 0 ? (
        <EmptyState title={t("dashboard.paymentQueue.emptyTitle")} body={t("dashboard.paymentQueue.emptyBody")} />
      ) : (
        <>
          <ul className="grid gap-3 lg:grid-cols-2">
            {result.data.map((payment) => <PaymentQueueCard key={payment.id} locale={locale} payment={payment} />)}
          </ul>
          {result.meta ? (
            <Pagination meta={result.meta} labels={{
              ariaLabel: t("dashboard.paymentQueue.pagination"),
              previous: t("dashboard.orders.pagination.previous"),
              next: t("dashboard.orders.pagination.next"),
              pageLabel: t("dashboard.orders.pagination.pageLabel", { page: result.meta.page, total: result.meta.totalPages }),
            }} />
          ) : null}
        </>
      )}
    </div>
  );
};

export default PaymentsQueueSection;
