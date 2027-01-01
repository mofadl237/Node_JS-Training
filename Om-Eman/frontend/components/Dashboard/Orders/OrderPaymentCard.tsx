import { getTranslations } from "next-intl/server";
import { WhatsAppBrand } from "@/components/shared/SocialIcon";
import { buttonVariants } from "@/components/ui/Button";
import type { IOrderPayment, TEmployeeRole, TOrderStatus } from "@/interface";
import type { TOnlinePaymentChannel } from "@/interface/onlinePayment";
import { formatCairoDateTime } from "@/lib/cairoTime";
import type { TLocale } from "@/lib/locale";
import type { IOrderSuccessAction } from "@/lib/orderMutationContext";
import { paymentReviewAnchor } from "@/lib/paymentReviewAnchor";
import { buildPaymentReviewRules } from "@/lib/paymentReviewRules";
import { formatPriceAmount } from "@/lib/price";
import { adminPaymentProofUrlSchema } from "@/validation/adminPaymentProof";
import PaymentProofViewer from "./Actions/PaymentProofViewer";
import PaymentReviewActions from "./Actions/PaymentReviewActions";
import PaymentStatusBadge from "./PaymentStatusBadge";

interface IProps {
  locale: TLocale;
  role: TEmployeeRole;
  orderStatus: TOrderStatus;
  payment: IOrderPayment;
  channel?: TOnlinePaymentChannel;
  methodLabel?: string;
  confirmationAction?: IOrderSuccessAction;
}

const OrderPaymentCard = async ({ locale, role, orderStatus, payment, channel, methodLabel, confirmationAction }: IProps) => {
  const t = await getTranslations({ locale });
  const rules = buildPaymentReviewRules(role, orderStatus, payment);
  const proof = adminPaymentProofUrlSchema.safeParse(payment.proofImageUrl);
  const showProof = payment.method === "ONLINE_TRANSFER" &&
    Boolean(payment.proofImageUrl || payment.proofUploadedAt || payment.status === "PROOF_UPLOADED");

  return (
    <li id={paymentReviewAnchor(payment.id)} tabIndex={-1}
      className="dashboard-lift-card min-w-0 scroll-mt-24 space-y-2 break-words rounded-sm border border-ink/10 p-4 text-sm target:border-primary focus-visible:outline-2 focus-visible:outline-primary"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-ink">{t("dashboard.orders.payments.method")}: {t(`dashboard.orders.paymentMethod.${payment.method}`)}</p>
        <PaymentStatusBadge animateChanges status={payment.status} label={t(`track.paymentStatus.${payment.status}`)} />
      </div>
      <p className="font-display text-lg text-ink">
        {formatPriceAmount(payment.amount)} {t("common.currencyEgp")}
      </p>
      {payment.method === "ONLINE_TRANSFER" && channel ? (
        <p className="text-ink-soft">{methodLabel ? `${methodLabel} · ` : ""}{t(`onlinePayment.channels.${channel}`)}</p>
      ) : null}
      {payment.proofUploadedAt ? (
        <p className="text-ink-soft">
          {t("dashboard.orders.payments.proofUploadedAt")}: {formatCairoDateTime(payment.proofUploadedAt, locale)}
        </p>
      ) : null}
      {payment.confirmedAt ? (
        <p className="text-ink-soft">
          {t("dashboard.orders.payments.confirmedAt")}: {formatCairoDateTime(payment.confirmedAt, locale)}
        </p>
      ) : null}
      {payment.transactionReference ? (
        <p className="text-ink-soft">
          {t("dashboard.orders.payments.reference")}: <span dir="ltr">{payment.transactionReference}</span>
        </p>
      ) : null}
      {payment.rejectionReason ? (
        <p className="text-danger">{t("dashboard.orders.payments.rejectionReason")}: {payment.rejectionReason}</p>
      ) : null}
      {payment.notes ? <p className="text-ink-soft">{payment.notes}</p> : null}
      <p className="text-xs text-ink-soft">
        {t("dashboard.orders.payments.createdAt")}: {formatCairoDateTime(payment.createdAt, locale)}
      </p>
      {showProof ? <PaymentProofViewer imageUrl={proof.success ? proof.data : null} /> : null}
      {payment.method === "ONLINE_TRANSFER" && payment.status === "CONFIRMED" && confirmationAction ? (
        <a href={confirmationAction.href} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "soft" })}>
          <WhatsAppBrand size={18} />{confirmationAction.label}
        </a>
      ) : null}
      {rules.canConfirm || rules.canReject ? (
        <PaymentReviewActions paymentId={payment.id} confirmationAction={confirmationAction} {...rules} />
      ) : null}
    </li>
  );
};

export default OrderPaymentCard;
