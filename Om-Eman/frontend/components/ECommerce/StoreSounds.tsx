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
      const target = event.target.closest("button:not(:disabled), [role='button'], a[href], input, summary");
      if (!target) return;
      primeSound();
      if (target.closest("[data-gallery], #checkout-payment")) return;
      if (target instanceof HTMLAnchorElement) {
        feedback(/\/checkout\/?$/.test(target.pathname) ? "checkout" : "tap");
        return;
      }
      if (target.matches("input:not([type='submit'])")) return;
      if (target.matches("summary")) feedback(target.parentElement?.hasAttribute("open") ? "close" : "open");
      else if (target.hasAttribute("aria-expanded")) feedback(target.getAttribute("aria-expanded") === "true" ? "close" : "open");
      else feedback("tap");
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
