"use client";

import { useTranslations } from "next-intl";
import { useConfirmAdminPaymentMutation, useRejectAdminPaymentMutation } from "@/store/dashboardOrderEndpoints";
import type { IOrderSuccessAction } from "@/lib/orderMutationContext";
import { useOrderActionFeedback } from "./useOrderActionFeedback";

export const usePaymentReview = (id: string, confirmationAction?: IOrderSuccessAction) => {
  const t = useTranslations("dashboard.orders.payments");
  const [confirmPayment] = useConfirmAdminPaymentMutation();
  const [rejectPayment] = useRejectAdminPaymentMutation();
  const { submit, ...feedback } = useOrderActionFeedback();

  const confirm = () => submit(() => confirmPayment({ id }).unwrap(), t("confirmedToast"), true, confirmationAction);
  const reject = (reason: string) => submit(
    () => rejectPayment({ id, body: { reason } }).unwrap(),
    t("rejectedToast"),
  );

  return { ...feedback, confirm, reject };
};
