"use client";

import { useCallback } from "react";
import { useAuthLocale } from "@/hooks/useAuthLocale";
import { resolveAccountErrorKey } from "@/lib/accountError";
import { useResendVerificationMutation } from "@/store/authApi";

export interface IUseResendVerificationResult {
  isResending: boolean;
  resend: (email: string) => Promise<string | null>;
}

export const useResendVerification = (): IUseResendVerificationResult => {
  const locale = useAuthLocale();
  const [request, state] = useResendVerificationMutation();

  const resend = useCallback(
    async (email: string): Promise<string | null> => {
      try {
        await request({ email, locale }).unwrap();
        return null;
      } catch (error) {
        return resolveAccountErrorKey(error);
      }
    },
    [locale, request],
  );

  return { isResending: state.isLoading, resend };
};
