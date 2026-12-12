"use client";

import { useTranslations } from "next-intl";
import { useShipmentActions } from "@/hooks/useShipmentActions";
import type { TShipmentStatus } from "@/interface";
import OrderActionDialog from "../Actions/OrderActionDialog";

interface IProps {
  shipmentId: string;
  nextStatuses: readonly TShipmentStatus[];
}

const ShipmentStatusStepper = ({ shipmentId, nextStatuses }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.orders");
  const { isBusy, clearFeedback, feedback, changeStatus } = useShipmentActions();
  const hasPickup = nextStatuses.includes("PICKED_UP");

  // 3- render
  return (
    <div className="space-y-2">
      <p className="font-semibold text-ink">{t("shipments.nextSteps")}</p>
      <div className="flex flex-wrap gap-2">
        {nextStatuses.map((status) => {
          const label = t(`shipmentStatus.${status}`);
          return (
            <OrderActionDialog key={status} title={t("shipments.statusConfirmTitle", { status: label })}
              actionLabel={t("shipments.moveTo", { status: label })}
              body={status === "PICKED_UP" ? t("shipments.pickupHint") : t("shipments.statusConfirmBody")}
              isBusy={isBusy} onOpen={clearFeedback} onConfirm={() => changeStatus(shipmentId, status)} feedback={feedback} />
          );
        })}
      </div>
      {hasPickup ? <p className="text-xs text-ink-soft">{t("shipments.pickupHint")}</p> : null}
    </div>
  );
};

export default ShipmentStatusStepper;
