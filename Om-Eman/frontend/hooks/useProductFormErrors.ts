"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface IUseProductFormErrorsResult {
  errorKey: string | null;
  setErrorKey: (key: string | null) => void;
  isShaking: boolean;
  triggerShake: () => void;
}

export const useProductFormErrors = (): IUseProductFormErrorsResult => {
  // 1- state
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const shakeTimeout = useRef<number | null>(null);

  // 2- handlers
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

  // 3- render
  return { errorKey, setErrorKey, isShaking, triggerShake };
};
