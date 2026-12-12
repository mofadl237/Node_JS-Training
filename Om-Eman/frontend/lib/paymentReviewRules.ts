import type { IOrderPayment, TEmployeeRole, TOrderStatus } from "@/interface";
import { canReviewPayments } from "./dashboardRoles";

export const buildPaymentReviewRules = (
  role: TEmployeeRole,
  orderStatus: TOrderStatus,
  payment: Pick<IOrderPayment, "method" | "status">,
) => {
  const isReviewable = canReviewPayments(role) &&
    payment.method === "ONLINE_TRANSFER" && payment.status === "PROOF_UPLOADED";

  return {
    canConfirm: isReviewable && orderStatus !== "CANCELED",
    canReject: isReviewable,
  };
};
