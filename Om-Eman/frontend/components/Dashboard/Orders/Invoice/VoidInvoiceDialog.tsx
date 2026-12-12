"use client";

import { useTranslations } from "next-intl";
import { useInvoiceActions } from "@/hooks/useInvoiceActions";
import OrderActionFeedback from "../Actions/OrderActionFeedback";
import ReasonActionDialog from "../Actions/ReasonActionDialog";

interface IProps {
  invoiceId: string;
}

const VoidInvoiceDialog = ({ invoiceId }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.orders.invoice");
  const { isBusy, clearFeedback, feedback, voidInvoice } = useInvoiceActions();

  // 3- render
  return (
    <ReasonActionDialog title={t("voidTitle")} body={t("voidBody")} actionLabel={t("void")}
      reasonLabel={t("voidReasonRequired")} isBusy={isBusy} onOpen={clearFeedback}
      onSubmit={({ reason }) => voidInvoice(invoiceId, reason)} feedback={<OrderActionFeedback {...feedback} />} />
  );
};

export default VoidInvoiceDialog;
