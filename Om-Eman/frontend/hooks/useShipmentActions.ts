"use client";

import { useTranslations } from "next-intl";
import type { TShipmentStatus } from "@/interface";
import { useChangeAdminShipmentStatusMutation, useCreateAdminShipmentMutation, useSettleAdminCodMutation } from "@/store/dashboardShipmentEndpoints";
import type { TAdminCodSettlementBody, TAdminShipmentCreateBody } from "@/validation/adminShipmentActions";
import { useOrderActionFeedback } from "./useOrderActionFeedback";

export const useShipmentActions = () => {
  const t = useTranslations("dashboard.orders.shipments");
  const [createShipment] = useCreateAdminShipmentMutation();
  const [changeShipmentStatus] = useChangeAdminShipmentStatusMutation();
  const [settleCod] = useSettleAdminCodMutation();
  const { submit, ...feedback } = useOrderActionFeedback();

  return {
    ...feedback,
    create: (body: TAdminShipmentCreateBody) => submit(() => createShipment({ body }).unwrap(), t("createdToast")),
    changeStatus: (id: string, status: TShipmentStatus) => submit(
      () => changeShipmentStatus({ id, body: { status } }).unwrap(), t("statusToast"), status === "DELIVERED",
    ),
    settle: (id: string, body: TAdminCodSettlementBody) => submit(() => settleCod({ id, body }).unwrap(), t("settledToast")),
  };
};
