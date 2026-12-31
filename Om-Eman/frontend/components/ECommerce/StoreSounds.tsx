"use client";

import { useEffect } from "react";
import { feedback, primeSound, restoreSound } from "@/lib/storeFeedback";

export default function StoreSounds() {
  useEffect(() => {
    const activate = (event: Event) => {
      if (event.isTrusted) primeSound();
    };
    const gestures = ["pointerdown", "touchend", "keydown"] as const;
    const click = (event: MouseEvent) => {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const link = event.target.closest("a[href]");
      if (link instanceof HTMLAnchorElement && /\/checkout\/?$/.test(link.pathname)) feedback("checkout");
    };
    for (const type of gestures) document.addEventListener(type, activate, { capture: true, passive: true });
    document.addEventListener("visibilitychange", restoreSound);
    window.addEventListener("pageshow", restoreSound);
    document.addEventListener("click", click, true);
    return () => {
      for (const type of gestures) document.removeEventListener(type, activate, true);
      document.removeEventListener("visibilitychange", restoreSound);
      window.removeEventListener("pageshow", restoreSound);
      document.removeEventListener("click", click, true);
    };
  }, []);
  return null;
}
