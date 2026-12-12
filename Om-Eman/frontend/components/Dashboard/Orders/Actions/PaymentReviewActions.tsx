"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import { usePaymentReview } from "@/hooks/usePaymentReview";
import type { IOrderSuccessAction } from "@/lib/orderMutationContext";
import OrderActionFeedback from "./OrderActionFeedback";
import RejectPaymentDialog from "./RejectPaymentDialog";

interface IProps {
  paymentId: string;
  canConfirm: boolean;
  canReject: boolean;
  confirmationAction?: IOrderSuccessAction;
}

const PaymentReviewActions = ({ paymentId, canConfirm, canReject, confirmationAction }: IProps) => {
  // 1- state
  const t = useTranslations();
  const { isBusy, feedback, clearFeedback, confirm, reject } = usePaymentReview(paymentId, confirmationAction);

  // 3- render
  return (
    <div className="flex flex-wrap gap-2">
      {canConfirm ? (
        <Dialog title={t("dashboard.orders.payments.confirmTitle")} body={t("dashboard.orders.payments.confirmBody")}
          confirmLabel={t("dashboard.orders.payments.confirm")} cancelLabel={t("dashboard.orders.actions.back")}
          isBusy={isBusy} onOpen={clearFeedback} onConfirm={confirm}
          trigger={(props) => (
            <Button {...props} aria-disabled={isBusy} className="aria-disabled:opacity-50">
              {t("dashboard.orders.payments.confirm")}
            </Button>
          )}
        >
          <OrderActionFeedback {...feedback} />
        </Dialog>
      ) : null}
      {canReject ? (
        <RejectPaymentDialog isBusy={isBusy} onOpen={clearFeedback} onReject={reject}
          feedback={<OrderActionFeedback {...feedback} />} />
      ) : null}
    </div>
  );
};

export default PaymentReviewActions;
