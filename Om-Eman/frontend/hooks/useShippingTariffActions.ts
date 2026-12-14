"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { IShippingTariffRow } from "@/interface";
import { useRouter } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import {
  useDeleteShippingTariffMutation,
  useUpdateShippingTariffMutation,
} from "@/store/dashboardShippingEndpoints";

export interface IShippingTariffActions {
  busyId: string | null;
  toggle: (row: IShippingTariffRow) => Promise<void>;
  remove: (row: IShippingTariffRow) => Promise<void>;
}

export const useShippingTariffActions = (): IShippingTariffActions => {
  const t = useTranslations();
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [updateTariff] = useUpdateShippingTariffMutation();
  const [deleteTariff] = useDeleteShippingTariffMutation();

  const run = async (id: string, work: () => Promise<void>): Promise<void> => {
    setBusyId(id);
    try {
      await work();
    } finally {
      setBusyId(null);
    }
  };

  const toggle = async (row: IShippingTariffRow): Promise<void> => {
    const key = row.isActive
      ? "dashboard.shipping.disableConfirm"
      : "dashboard.shipping.enableConfirm";
    if (!window.confirm(t(key, { name: row.governorate }))) return;
    await run(row.id, async () => {
      const res = await updateTariff({
        id: row.id,
        body: {
          carrierId: row.carrierId,
          governorate: row.governorate,
          city: row.city,
          baseCost: row.baseCost,
          etaMinDays: row.etaMinDays,
          etaMaxDays: row.etaMaxDays,
          isActive: !row.isActive,
        },
      });
      if ("error" in res) {
        toast.error(t(resolveAdminErrorKey(res.error, "dashboard.products.errorUnexpected")));
        return;
      }
      toast.success(t("dashboard.shipping.saved"));
      router.refresh();
    });
  };

  const remove = async (row: IShippingTariffRow): Promise<void> => {
    if (!window.confirm(t("dashboard.shipping.deleteConfirm", { name: row.governorate }))) return;
    await run(row.id, async () => {
      const res = await deleteTariff({ id: row.id });
      if ("error" in res) {
        toast.error(t(resolveAdminErrorKey(res.error, "dashboard.products.errorUnexpected")));
        return;
      }
      toast.success(t("dashboard.shipping.deleted"));
      router.refresh();
    });
  };

  return { busyId, toggle, remove };
};
