"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { ICouponRow } from "@/interface";
import { useRouter } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import {
  useDeleteCouponMutation,
  useUpdateCouponMutation,
} from "@/store/dashboardCouponEndpoints";

export interface ICouponActions {
  busyCouponId: string | null;
  toggle: (row: ICouponRow) => Promise<void>;
  remove: (row: ICouponRow) => Promise<void>;
}

export const useCouponActions = (): ICouponActions => {
  const t = useTranslations();
  const router = useRouter();
  const [updateCoupon] = useUpdateCouponMutation();
  const [deleteCoupon] = useDeleteCouponMutation();
  const [busyCouponId, setBusyCouponId] = useState<string | null>(null);

  const toggle = async (row: ICouponRow) => {
    const confirmKey = row.isActive
      ? "dashboard.promotions.couponDisableConfirm"
      : "dashboard.promotions.couponEnableConfirm";
    if (!window.confirm(t(confirmKey))) return;
    setBusyCouponId(row.id);
    const res = await updateCoupon({ id: row.id, body: { isActive: !row.isActive } });
    setBusyCouponId(null);
    if ("error" in res) {
      toast.error(t(resolveAdminErrorKey(res.error, "dashboard.products.errorUnexpected")));
      return;
    }
    toast.success(t("dashboard.promotions.saved"));
    router.refresh();
  };

  const remove = async (row: ICouponRow) => {
    if (!window.confirm(t("dashboard.promotions.couponDeleteConfirm"))) return;
    setBusyCouponId(row.id);
    const res = await deleteCoupon({ id: row.id });
    setBusyCouponId(null);
    if ("error" in res) {
      toast.error(t(resolveAdminErrorKey(res.error, "dashboard.products.errorUnexpected")));
      return;
    }
    toast.success(t("dashboard.promotions.deleted"));
    router.refresh();
  };

  return { busyCouponId, toggle, remove };
};
