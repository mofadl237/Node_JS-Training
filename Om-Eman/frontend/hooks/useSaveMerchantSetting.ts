"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import type { TMerchantSettingKey, TMerchantSettingPayload } from "@/interface";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { usePutMerchantSettingMutation } from "@/store/dashboardMerchantSettingsEndpoints";

const SHAKE_MS = 420;

export const useSaveMerchantSetting = (key: TMerchantSettingKey) => {
  // 1- state
  const t = useTranslations();
  const router = useRouter();
  const [putSetting, { isLoading }] = usePutMerchantSettingMutation();
  const [isShaking, setIsShaking] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  // 2- handlers
  const shake = useCallback(() => {
    setIsShaking(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setIsShaking(false), SHAKE_MS);
  }, []);

  const save = useCallback(
    async (value: TMerchantSettingPayload, reason?: string): Promise<boolean> => {
      const result = await putSetting({ key, value, ...(reason ? { reason } : {}) });
      if ("error" in result) {
        shake();
        toast.error(t(resolveAdminErrorKey(result.error, "dashboard.commerce.saveFailed")));
        return false;
      }
      const changed = result.data.data.changed;
      toast.success(t(changed ? "dashboard.commerce.saved" : "dashboard.commerce.unchanged"));
      router.refresh();
      return true;
    },
    [key, putSetting, router, shake, t],
  );

  return { save, isSaving: isLoading, isShaking, shake };
};
