"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { CircleCheck } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { OrderMutationContext, type IOrderSuccessAction } from "@/lib/orderMutationContext";
import { describeOrderMutationError } from "@/lib/orderMutationError";

interface IProps {
  children: ReactNode;
}

const OrderMutationScope = ({ children }: IProps) => {
  // 1- state
  const t = useTranslations();
  const router = useRouter();
  const inFlight = useRef(false);
  const [isWriting, setIsWriting] = useState(false);
  const [isRefreshing, startRefresh] = useTransition();
  const isBusy = isWriting || isRefreshing;

  // 2- handlers
  const run = async (execute: () => Promise<unknown>, successMessage: string,
    onError: (message: string) => void, showSuccessPulse = false, successAction?: IOrderSuccessAction) => {
    if (inFlight.current || isBusy) return false;
    inFlight.current = true;
    setIsWriting(true);
    try {
      await execute();
      toast.success(successMessage, {
        ...(showSuccessPulse && { icon: <CircleCheck aria-hidden="true" className="dashboard-order-success size-4" /> }),
        ...(successAction && { action: {
          label: successAction.label,
          onClick: () => window.open(successAction.href, "_blank", "noopener,noreferrer"),
        } }),
      });
      startRefresh(() => router.refresh());
      return true;
    } catch (error) {
      const { key, shouldRefresh } = describeOrderMutationError(error);
      const message = t(key);
      if (shouldRefresh) {
        const staleMessage = t("dashboard.orders.actions.stale", { detail: message });
        onError(staleMessage);
        toast.error(staleMessage);
        startRefresh(() => router.refresh());
      } else {
        onError(message);
      }
      return false;
    } finally {
      inFlight.current = false;
      setIsWriting(false);
    }
  };

  // 3- render
  return <OrderMutationContext value={{ isBusy, run }}>{children}</OrderMutationContext>;
};

export default OrderMutationScope;
