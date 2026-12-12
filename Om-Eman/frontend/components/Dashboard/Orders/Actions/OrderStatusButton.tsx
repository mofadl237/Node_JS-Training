"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import { useOrderStatusAction } from "@/hooks/useOrderStatusAction";
import type { TManualOrderStatus } from "@/interface";
import OrderActionFeedback from "./OrderActionFeedback";

interface IProps {
  orderId: string;
  status: Exclude<TManualOrderStatus, "CANCELED">;
}

const OrderStatusButton = ({ orderId, status }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.orders.actions");
  const { isBusy, feedback, clearFeedback, updateStatus } = useOrderStatusAction(orderId);

  // 2- handlers
  const handleUpdate = () => {
    clearFeedback();
    return updateStatus({ status });
  };

  // 3- render
  if (status === "DELIVERED") {
    return (
      <Dialog title={t("deliverTitle")} body={t("deliverBody")} confirmLabel={t("moveTo.DELIVERED")}
        cancelLabel={t("back")} isBusy={isBusy} onOpen={clearFeedback} onConfirm={handleUpdate}
        trigger={(props) => (
          <Button {...props} variant="soft" aria-disabled={isBusy} className="aria-disabled:opacity-50">
            {t("moveTo.DELIVERED")}
          </Button>
        )}
      >
        <OrderActionFeedback {...feedback} />
      </Dialog>
    );
  }

  return (
    <div className="min-w-0">
      <Button variant="soft" onClick={handleUpdate} disabled={isBusy}>{t(`moveTo.${status}`)}</Button>
      <OrderActionFeedback {...feedback} />
    </div>
  );
};

export default OrderStatusButton;
