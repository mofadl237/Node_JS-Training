"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { IPromotionRow } from "@/interface";
import { useRouter } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import {
  useDeletePromotionMutation,
  useUpdatePromotionMutation,
} from "@/store/dashboardPromotionEndpoints";

export interface IPromotionActions {
  busyId: string | null;
  toggle: (row: IPromotionRow) => Promise<void>;
  remove: (row: IPromotionRow) => Promise<void>;
}

export const usePromotionActions = (): IPromotionActions => {
  const t = useTranslations();
  const router = useRouter();
  const [updatePromotion] = useUpdatePromotionMutation();
  const [deletePromotion] = useDeletePromotionMutation();
  const [busyId, setBusyId] = useState<string | null>(null);

  const toggle = async (row: IPromotionRow) => {
    const confirmKey = row.isActive
      ? "dashboard.promotions.disableConfirm"
      : "dashboard.promotions.enableConfirm";
    if (!window.confirm(t(confirmKey))) return;
    setBusyId(row.id);
    const res = await updatePromotion({ id: row.id, body: { isActive: !row.isActive } });
    setBusyId(null);
    if ("error" in res) {
      toast.error(t(resolveAdminErrorKey(res.error, "dashboard.products.errorUnexpected")));
      return;
    }
    toast.success(t("dashboard.promotions.saved"));
    router.refresh();
  };

  const remove = async (row: IPromotionRow) => {
    if (!window.confirm(t("dashboard.promotions.deleteConfirm"))) return;
    setBusyId(row.id);
    const res = await deletePromotion({ id: row.id });
    setBusyId(null);
    if ("error" in res) {
      toast.error(t(resolveAdminErrorKey(res.error, "dashboard.products.errorUnexpected")));
      return;
    }
    toast.success(t("dashboard.promotions.deleted"));
    router.refresh();
  };

  return { busyId, toggle, remove };
};
