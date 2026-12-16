"use client";

import { Suspense, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m } from "motion/react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/shared/LocaleSwitcher";
import MobileNavItems from "./MobileNavItems";
import { ThemeSwitcher } from "@/components/shared/ThemeSwitcher";
import useBodyScrollLock from "@/hooks/useBodyScrollLock";
import useDialogFocus from "@/hooks/useDialogFocus";
import { cn } from "@/lib/utils";
import { headerControlClass, headerSkeletonClass } from "./headerStyles";

interface IProps {
  id: string;
  isOpen: boolean;
  onClose: () => void;
}

const MobileNavMenu = ({ id, isOpen, onClose }: IProps) => {
  const t = useTranslations("header");
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useBodyScrollLock(isOpen);
  useDialogFocus({ isOpen, panelRef, initialFocusRef: closeButtonRef });

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {isOpen ? (
        <m.div key="menu" className="fixed inset-0 z-[80] h-dvh lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <m.button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 cursor-default bg-ink/35 backdrop-blur-sm"
          />
          <m.div
            ref={panelRef}
            id={id}
            role="dialog"
            aria-modal="true"
            aria-label={t("menuTitle")}
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 32 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 end-0 w-full max-w-md overflow-x-hidden overflow-y-auto overscroll-contain bg-paper px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] shadow-floating"
          >
            <div className="mx-auto flex w-full max-w-md flex-col gap-6">
              <div className="sticky top-0 z-10 flex min-w-0 items-center justify-between gap-3 border-b border-ink/10 bg-paper py-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="truncate font-display text-2xl font-bold text-ink">{t("menuTitle")}</p>
                  <p className="truncate text-xs text-ink-soft">{t("brandTagline")}</p>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label={t("closeMenu")}
                  title={t("closeMenu")}
                  className={cn(headerControlClass, "size-12 shrink-0")}
                >
                  <X aria-hidden="true" className="size-5" />
                </button>
              </div>
              <div className="flex items-center justify-end gap-3" data-navbar-popover="">
                <Suspense fallback={<div className={headerSkeletonClass} aria-hidden="true" />}>
                  <LocaleSwitcher />
                </Suspense>
                <ThemeSwitcher />
              </div>
              <MobileNavItems onClose={onClose} />
            </div>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
};

export default MobileNavMenu;
