"use client";

import { useTranslations } from "next-intl";
import { useChangeAdminOrderStatusMutation } from "@/store/dashboardOrderEndpoints";
import type { TAdminOrderStatusBody } from "@/validation/adminOrderActions";
import { useOrderActionFeedback } from "./useOrderActionFeedback";

export const useOrderStatusAction = (id: string) => {
  const t = useTranslations("dashboard.orders.actions");
  const [changeStatus] = useChangeAdminOrderStatusMutation();
  const { submit, ...feedback } = useOrderActionFeedback();

  const updateStatus = (body: TAdminOrderStatusBody) => submit(
    () => changeStatus({ id, body }).unwrap(),
    t("statusSaved"),
    body.status === "DELIVERED",
  );

  return { ...feedback, updateStatus };
};
