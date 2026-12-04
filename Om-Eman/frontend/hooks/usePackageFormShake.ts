"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface IUsePackageFormShakeResult {
  isShaking: boolean;
  triggerShake: () => void;
}

export const usePackageFormShake = (): IUsePackageFormShakeResult => {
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

  return { isShaking, triggerShake };
};
