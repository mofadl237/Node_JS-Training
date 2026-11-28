"use client";

import { useCallback, useEffect, useState } from "react";
import { useCustomerAuth } from "@/hooks/useCustomerAuth";
import { verifyEmailSchema } from "@/validation/customerAuth";

export type TVerifyEmailStatus = "missing" | "verifying" | "success" | "error";

export interface IUseVerifyEmailTokenResult {
  status: TVerifyEmailStatus;
  errorKey: string | null;
  retry: () => void;
}

interface IAttemptResult {
  attemptId: string;
  errorKey: string | null;
}

const TOKEN_INVALID_KEY = "account.errors.tokenInvalid";

// A verification token is single-use. Sharing one request per attempt keeps
// React Strict Mode (double effects) and remounts from consuming it twice.
const attempts = new Map<string, Promise<string | null>>();

const runOnce = (id: string, run: () => Promise<string | null>): Promise<string | null> => {
  const existing = attempts.get(id);
  if (existing) return existing;
  const created = run();
  attempts.set(id, created);
  return created;
};

export const useVerifyEmailToken = (token: string): IUseVerifyEmailTokenResult => {
  // 1- state
  const { verifyEmail } = useCustomerAuth();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<IAttemptResult | null>(null);
  const attemptId = `${attempt}:${token}`;
  const isWellFormed = verifyEmailSchema.safeParse({ token }).success;

  // 2- handlers
  useEffect(() => {
    if (!token || !isWellFormed) return;
    void runOnce(attemptId, () => verifyEmail({ token })).then((errorKey) =>
      setResult({ attemptId, errorKey }),
    );
  }, [attemptId, isWellFormed, token, verifyEmail]);

  const retry = useCallback(() => setAttempt((previous) => previous + 1), []);

  // 3- render
  if (!token) return { status: "missing", errorKey: null, retry };
  if (!isWellFormed) return { status: "error", errorKey: TOKEN_INVALID_KEY, retry };
  if (result?.attemptId !== attemptId) return { status: "verifying", errorKey: null, retry };
  return result.errorKey
    ? { status: "error", errorKey: result.errorKey, retry }
    : { status: "success", errorKey: null, retry };
};
