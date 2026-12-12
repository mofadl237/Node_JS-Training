"use client";

import { useTranslations } from "next-intl";
import { useOrderStatusAction } from "@/hooks/useOrderStatusAction";
import OrderActionFeedback from "./OrderActionFeedback";
import ReasonActionDialog from "./ReasonActionDialog";

interface IProps {
  orderId: string;
}

const CancelOrderDialog = ({ orderId }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.orders.actions");
  const { isBusy, feedback, clearFeedback, updateStatus } = useOrderStatusAction(orderId);

  // 3- render
  return (
    <ReasonActionDialog
      title={t("cancelTitle")}
      body={t("cancelBody")}
      actionLabel={t("cancelOrder")}
      reasonLabel={t("cancelReason")}
      noteLabel={t("optionalNote")}
      isBusy={isBusy}
      onOpen={clearFeedback}
      feedback={<OrderActionFeedback {...feedback} />}
      onSubmit={({ reason, note }) => updateStatus({ status: "CANCELED", reason, note: note || undefined })}
    />
  );
};

export default CancelOrderDialog;
