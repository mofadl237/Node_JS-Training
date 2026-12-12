"use client";

import { useTranslations } from "next-intl";
import { useInvoiceActions } from "@/hooks/useInvoiceActions";
import OrderActionDialog from "../Actions/OrderActionDialog";

interface IProps {
  orderId: string;
  isReplacement: boolean;
}

const IssueInvoiceDialog = ({ orderId, isReplacement }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.orders.invoice");
  const { isBusy, clearFeedback, feedback, issue } = useInvoiceActions();

  // 3- render
  return (
    <OrderActionDialog title={t(isReplacement ? "reissueTitle" : "issueTitle")}
      body={t(isReplacement ? "reissueBody" : "issueBody")} actionLabel={t(isReplacement ? "reissue" : "issue")}
      isBusy={isBusy} onOpen={clearFeedback} onConfirm={() => issue(orderId)} feedback={feedback} />
  );
};

export default IssueInvoiceDialog;
