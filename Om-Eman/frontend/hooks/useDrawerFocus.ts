"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";

const FOCUSABLE = 'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]';

export interface IUseDrawerFocusOptions {
  lockBodyScroll?: boolean;
  isDismissDisabled?: boolean;
}

export const useDrawerFocus = <T extends HTMLElement = HTMLElement>({
  lockBodyScroll = true,
  isDismissDisabled = false,
}: IUseDrawerFocusOptions = {}) => {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<T>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const dismiss = useEffectEvent(() => {
    if (!isDismissDisabled) close();
  });

  useEffect(() => {
    if (!isOpen) return undefined;
    const trigger = triggerRef.current;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    panelRef.current?.focus();
    if (lockBodyScroll) document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      const active = document.activeElement;
      const focusables = Array.from(panel?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
        .filter((element) => element.tabIndex >= 0 && !element.matches(":disabled") && element.getClientRects().length > 0);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) {
        event.preventDefault();
        return;
      }
      if (active === panel || !panel?.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (lockBodyScroll) document.body.style.overflow = previousOverflow;
      (trigger ?? previousFocus)?.focus();
    };
  }, [isOpen, lockBodyScroll]);

  return { isOpen, open, close, panelRef, triggerRef };
};
