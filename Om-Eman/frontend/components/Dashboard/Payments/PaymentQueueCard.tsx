import { getTranslations } from "next-intl/server";
import PaymentStatusBadge from "@/components/Dashboard/Orders/PaymentStatusBadge";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import type { IPaymentRow } from "@/interface";
import { formatCairoDateTime } from "@/lib/cairoTime";
import type { TLocale } from "@/lib/locale";
import { paymentReviewAnchor } from "@/lib/paymentReviewAnchor";

interface IProps {
  locale: TLocale;
  payment: IPaymentRow;
}

const PaymentQueueCard = async ({ locale, payment }: IProps) => {
  const t = await getTranslations({ locale });
  const href = `/dashboard/orders/${encodeURIComponent(payment.orderId)}#${encodeURIComponent(paymentReviewAnchor(payment.id))}`;

  return (
    <li className="dashboard-lift-card flex flex-col items-start gap-3 rounded-md border border-ink/10 bg-surface p-4 shadow-rest">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <p className="font-display text-lg text-ink">{payment.amount} {t("common.currencyEgp")}</p>
        <PaymentStatusBadge status={payment.status} label={t(`track.paymentStatus.${payment.status}`)} />
      </div>
      <p className="text-sm text-ink-soft">
        {t("dashboard.orders.payments.proofUploadedAt")}: {payment.proofUploadedAt
          ? formatCairoDateTime(payment.proofUploadedAt, locale)
          : t("dashboard.orders.notAvailable")}
      </p>
      <Link href={href} prefetch={false} className={buttonVariants({ variant: "soft" })}>
        {t("dashboard.paymentQueue.openOrder")}
      </Link>
    </li>
  );
};

export default PaymentQueueCard;
