"use client";

import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TPackageQuickActionBody, TPackageStockStatus } from "@/interface";
import { useUpdatePackageQuickActionMutation } from "@/store/dashboardPackageEndpoints";

export type TPackageQuickActionKind = "stock" | "visibility";

export interface IUsePackageQuickActionArgs {
  packageId: string;
}

export interface IUsePackageQuickActionResult {
  runStock: (status: TPackageStockStatus) => Promise<boolean>;
  runVisibility: (visible: boolean) => Promise<boolean>;
  clearError: (kind: TPackageQuickActionKind) => void;
  errorByKind: Partial<Record<TPackageQuickActionKind, string>>;
  pending: TPackageQuickActionKind | null;
  isBusy: boolean;
}

const usePackageQuickAction = ({
  packageId,
}: IUsePackageQuickActionArgs): IUsePackageQuickActionResult => {
  const router = useRouter();
  const tRoot = useTranslations();
  const [updateQuickAction, { isLoading }] = useUpdatePackageQuickActionMutation();
  const [pending, setPending] = useState<TPackageQuickActionKind | null>(null);
  const [errorByKind, setErrorByKind] = useState<
    Partial<Record<TPackageQuickActionKind, string>>
  >({});

  const clearError = useCallback((kind: TPackageQuickActionKind) => {
    setErrorByKind((current) => ({ ...current, [kind]: undefined }));
  }, []);

  const run = useCallback(
    async (
      kind: TPackageQuickActionKind,
      body: TPackageQuickActionBody,
      successKey: string,
    ): Promise<boolean> => {
      clearError(kind);
      setPending(kind);
      try {
        const result = await updateQuickAction({ id: packageId, body });
        if ("error" in result) {
          const key = resolveAdminErrorKey(result.error, "dashboard.packages.actions.errorUnexpected");
          setErrorByKind((current) => ({ ...current, [kind]: key }));
          toast.error(tRoot(key));
          return false;
        }
        toast.success(tRoot(successKey));
        router.refresh();
        return true;
      } finally {
        setPending(null);
      }
    },
    [clearError, packageId, router, tRoot, updateQuickAction],
  );

  const runStock = useCallback(
    (status: TPackageStockStatus) =>
      run("stock", { stockStatus: status }, "dashboard.packages.actions.stockUpdated"),
    [run],
  );

  const runVisibility = useCallback(
    (visible: boolean) =>
      run(
        "visibility",
        { isActive: visible, isPublished: visible },
        visible
          ? "dashboard.packages.actions.visibilityShown"
          : "dashboard.packages.actions.visibilityHidden",
      ),
    [run],
  );

  return {
    runStock,
    runVisibility,
    clearError,
    errorByKind,
    pending,
    isBusy: isLoading || pending !== null,
  };
};

export default usePackageQuickAction;
