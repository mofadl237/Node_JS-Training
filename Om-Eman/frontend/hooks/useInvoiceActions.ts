"use client";

import { useTranslations } from "next-intl";
import { useIssueAdminInvoiceMutation, useVoidAdminInvoiceMutation } from "@/store/dashboardInvoiceEndpoints";
import { useOrderActionFeedback } from "./useOrderActionFeedback";

export const useInvoiceActions = () => {
  const t = useTranslations("dashboard.orders.invoice");
  const [issueInvoice] = useIssueAdminInvoiceMutation();
  const [voidInvoice] = useVoidAdminInvoiceMutation();
  const { submit, ...feedback } = useOrderActionFeedback();

  return {
    ...feedback,
    issue: (orderId: string) => submit(() => issueInvoice({ body: { orderId } }).unwrap(), t("issuedToast")),
    voidInvoice: (id: string, reason: string) => submit(
      () => voidInvoice({ id, body: { reason } }).unwrap(), t("voidedToast"),
    ),
  };
};
