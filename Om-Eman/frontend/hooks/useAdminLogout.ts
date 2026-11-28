"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useRouter } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { dashboardApi, useLogoutEmployeeMutation } from "@/store/dashboardApi";

export interface IUseAdminLogoutResult {
  isLoggingOut: boolean;
  logout: () => Promise<string | null>;
}

export const useAdminLogout = (): IUseAdminLogoutResult => {
  // 1- state
  const dispatch = useAppDispatch();
  const router = useRouter();
  const tRoot = useTranslations();
  const [logoutRequest, logoutState] = useLogoutEmployeeMutation();

  // 2- handlers
  const logout = useCallback(async (): Promise<string | null> => {
    try {
      await logoutRequest().unwrap();
      dispatch(dashboardApi.util.resetApiState());
      toast.success(tRoot("dashboard.login.status.signedOut"));
      router.replace("/dashboard/login");
      return null;
    } catch (error) {
      const key = resolveAdminErrorKey(error);
      toast.error(tRoot(key));
      return key;
    }
  }, [dispatch, logoutRequest, router, tRoot]);

  // 3- render
  return { isLoggingOut: logoutState.isLoading, logout };
};
