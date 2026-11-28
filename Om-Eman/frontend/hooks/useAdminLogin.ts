"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAdminLogout } from "@/hooks/useAdminLogout";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { isApiError } from "@/lib/cartError";
import {
  dashboardApi,
  useGetEmployeeSessionQuery,
  useLoginEmployeeMutation,
} from "@/store/dashboardApi";
import type { TAdminLoginForm } from "@/validation/adminLogin";

export type TAdminSessionStatus = "loading" | "authenticated" | "guest" | "error";

export interface IUseAdminLoginResult {
  errorKey: string | null;
  isShaking: boolean;
  isBusy: boolean;
  isLoggingOut: boolean;
  sessionErrorKey: string | null;
  sessionStatus: TAdminSessionStatus;
  login: (values: TAdminLoginForm) => Promise<string | null>;
  logout: () => Promise<string | null>;
  handleInvalid: () => void;
  refetchSession: () => void;
}

export const useAdminLogin = (): IUseAdminLoginResult => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const tRoot = useTranslations();
  const session = useGetEmployeeSessionQuery();
  const [loginRequest, loginState] = useLoginEmployeeMutation();
  const { logout, isLoggingOut } = useAdminLogout();
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const shakeTimeout = useRef<number | null>(null);

  const triggerShake = useCallback(() => {
    setIsShaking(true);
    if (shakeTimeout.current !== null) window.clearTimeout(shakeTimeout.current);
    shakeTimeout.current = window.setTimeout(() => setIsShaking(false), 420);
  }, []);

  useEffect(
    () => () => {
      if (shakeTimeout.current !== null) window.clearTimeout(shakeTimeout.current);
    },
    [],
  );

  useEffect(() => {
    if (session.data && pathname === "/dashboard/login") router.replace("/dashboard");
  }, [pathname, router, session.data]);

  const login = useCallback(
    async (values: TAdminLoginForm): Promise<string | null> => {
      setErrorKey(null);
      try {
        await loginRequest(values).unwrap();
        dispatch(dashboardApi.util.invalidateTags(["AdminSession"]));
        toast.success(tRoot("dashboard.login.status.signedIn"));
        router.replace("/dashboard");
        return null;
      } catch (error) {
        const key = resolveAdminErrorKey(error);
        setErrorKey(key);
        toast.error(tRoot(key));
        triggerShake();
        return key;
      }
    },
    [dispatch, loginRequest, router, tRoot, triggerShake],
  );

  const handleInvalid = useCallback(() => {
    const key = "dashboard.errors.validation";
    setErrorKey(key);
    toast.error(tRoot(key));
    triggerShake();
  }, [tRoot, triggerShake]);

  const refetchSession = useCallback(() => {
    void session.refetch();
  }, [session]);

  const isSessionFailure = Boolean(session.error) &&
    (!isApiError(session.error) || session.error.status !== 401);
  const sessionStatus: TAdminSessionStatus = session.isLoading
    ? "loading"
    : session.data
      ? "authenticated"
      : isSessionFailure
        ? "error"
        : "guest";

  return {
    errorKey,
    isShaking,
    isBusy: loginState.isLoading || isLoggingOut,
    isLoggingOut,
    sessionErrorKey: session.error ? resolveAdminErrorKey(session.error) : null,
    sessionStatus,
    login,
    logout,
    handleInvalid,
    refetchSession,
  };
};
