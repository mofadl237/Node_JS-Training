"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { isApiError } from "@/lib/apiError";

export const useLedgerEntry = () => {
  const t = useTranslations("dashboard.operations");
  const key = useRef("");
  const busy = useRef(false);

  const record = async (save: (id: string) => Promise<unknown>, success: () => void) => {
    if (busy.current) return;
    busy.current = true;
    try {
      key.current ||= crypto.randomUUID();
      await save(key.current);
      key.current = "";
      success();
      toast.success(t("saved"));
    } catch (error) {
      const code = isApiError(error) ? error.code : "";
      if (code === "ALREADY_RECORDED") {
        key.current = "";
        success();
        toast.info(t("duplicate"));
      } else if (code === "STOCK_INSUFFICIENT") toast.error(t("inventory.insufficient"));
      else toast.error(t(error instanceof RangeError ? "invalid" : "failed"));
    } finally {
      busy.current = false;
    }
  };
  return { record };
};
