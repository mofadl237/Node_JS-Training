"use client";

import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import {
  buildProductStatusChangeBody,
  canRunProductStatusAction,
} from "@/lib/productStatusActions";
import type { TProductStatus, TProductStatusAction } from "@/interface";
import { useUpdateProductStatusMutation } from "@/store/dashboardApi";

const SUCCESS_KEYS: Record<TProductStatusAction, string> = {
  archive: "dashboard.products.actions.successArchive",
  restore: "dashboard.products.actions.successRestore",
  activate: "dashboard.products.actions.successActivate",
};

interface IArgs {
  id: string;
  status: TProductStatus;
  publishedAt?: string | null;
}

const useProductStatus = ({ id, status, publishedAt }: IArgs) => {
  // 1- state
  const router = useRouter();
  const tRoot = useTranslations();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateProductStatusMutation();
  const [pendingAction, setPendingAction] = useState<TProductStatusAction | null>(null);
  const [errorByAction, setErrorByAction] = useState<
    Partial<Record<TProductStatusAction, string>>
  >({});

  // 2- handlers
  const clearError = useCallback((action: TProductStatusAction) => {
    setErrorByAction((current) => ({ ...current, [action]: undefined }));
  }, []);

  const run = useCallback(
    async (action: TProductStatusAction) => {
      clearError(action);

      if (!canRunProductStatusAction(action, status)) {
        const key = "dashboard.products.actions.invalidTransition";
        setErrorByAction((current) => ({ ...current, [action]: key }));
        toast.error(tRoot(key));
        return false;
      }

      setPendingAction(action);
      try {
        const result = await updateStatus({
          id,
          body: buildProductStatusChangeBody(action, { publishedAt }),
        });
        if ("error" in result) {
          const key = resolveAdminErrorKey(
            result.error,
            "dashboard.products.actions.errorUnexpected",
          );
          setErrorByAction((current) => ({ ...current, [action]: key }));
          toast.error(tRoot(key));
          return false;
        }
        toast.success(tRoot(SUCCESS_KEYS[action]));
        router.refresh();
        return true;
      } finally {
        setPendingAction(null);
      }
    },
    [clearError, id, publishedAt, router, status, tRoot, updateStatus],
  );

  // 3- render
  return {
    run,
    clearError,
    pendingAction,
    isBusy: isUpdating || pendingAction !== null,
    errorByAction,
  };
};

export default useProductStatus;
