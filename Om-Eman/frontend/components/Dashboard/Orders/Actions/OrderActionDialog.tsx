"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import OrderActionFeedback from "./OrderActionFeedback";

interface IProps {
  title: string;
  body: string;
  actionLabel: string;
  feedback: { message: string; revision: number };
  isBusy: boolean;
  isConfirmDisabled?: boolean;
  size?: "md" | "lg";
  onOpen: () => void;
  onConfirm: () => Promise<boolean>;
  children?: ReactNode;
}

const OrderActionDialog = ({ actionLabel, feedback, isBusy, children, ...props }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.orders.actions");

  // 3- render
  return (
    <Dialog {...props} isBusy={isBusy} confirmLabel={actionLabel} cancelLabel={t("back")}
      trigger={(triggerProps) => (
        <Button {...triggerProps} variant="soft" aria-disabled={isBusy} className="aria-disabled:opacity-50">
          {actionLabel}
        </Button>
      )}
    >
      {children}
      <OrderActionFeedback {...feedback} />
    </Dialog>
  );
};

export default OrderActionDialog;
