"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import ReasonActionDialog from "./ReasonActionDialog";

interface IProps {
  isBusy: boolean;
  feedback: ReactNode;
  onOpen: () => void;
  onReject: (reason: string) => Promise<boolean>;
}

const RejectPaymentDialog = ({ isBusy, feedback, onOpen, onReject }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.orders.payments");

  // 3- render
  return (
    <ReasonActionDialog
      title={t("rejectTitle")}
      body={t("rejectBody")}
      actionLabel={t("reject")}
      reasonLabel={t("rejectionReason")}
      isBusy={isBusy}
      onOpen={onOpen}
      onSubmit={({ reason }) => onReject(reason)}
      feedback={feedback}
    />
  );
};

export default RejectPaymentDialog;
