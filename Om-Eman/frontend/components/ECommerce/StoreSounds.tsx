"use client";

import { useEffect } from "react";
import { feedback, primeSound } from "@/lib/storeFeedback";

export default function StoreSounds() {
  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const target = event.target.closest("button:not(:disabled), [role='button'], a[href], input, summary");
      if (!target) return;
      primeSound();
      if (target.closest("[data-gallery], #checkout-payment")) return;
      if (target instanceof HTMLAnchorElement) {
        if (target.pathname.endsWith("/checkout")) feedback("checkout");
        return;
      }
      if (target.matches("input, [type='submit']")) return;
      if (target.matches("summary")) feedback(target.parentElement?.hasAttribute("open") ? "close" : "open");
      else if (target.hasAttribute("aria-expanded")) feedback(target.getAttribute("aria-expanded") === "true" ? "close" : "open");
      else feedback("tap");
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);
  return null;
}
