"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { useId, type ReactNode } from "react";
import { X } from "lucide-react";
import useBodyScrollLock from "@/hooks/useBodyScrollLock";
import { useDrawerFocus } from "@/hooks/useDrawerFocus";
import type { ISheetTriggerProps } from "@/interface";
import { cn } from "@/lib/utils";

const sheetPanelVariants = cva(
  "fixed inset-y-0 z-60 flex w-full max-w-sm flex-col gap-4 overflow-y-auto overscroll-contain bg-paper p-4 shadow-floating outline-none motion-safe:animate-fade-up",
  {
    variants: {
      side: {
        start: "start-0 border-e border-ink/10",
        end: "end-0 border-s border-ink/10",
      },
    },
    defaultVariants: {
      side: "start",
    },
  },
);

interface IProps extends VariantProps<typeof sheetPanelVariants> {
  title: string;
  closeLabel: string;
  trigger: (props: ISheetTriggerProps) => ReactNode;
  children: (props: { close: () => void }) => ReactNode;
}

const Sheet = ({ title, closeLabel, trigger, children, side }: IProps) => {
  // 1- state
  const { isOpen, open, close, panelRef, triggerRef } = useDrawerFocus<HTMLDivElement>({
    lockBodyScroll: false,
  });
  useBodyScrollLock(isOpen);
  const panelId = useId();
  const titleId = useId();

  // 2- handlers
  const triggerProps: ISheetTriggerProps = {
    ref: triggerRef,
    onClick: open,
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? panelId : undefined,
  };

  // 3- render
  return (
    <>
      {trigger(triggerProps)}
      {isOpen ? (
        <>
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={close}
            className="fixed -inset-4 z-50 cursor-default bg-ink/30 motion-safe:animate-fade-up"
          />
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className={cn(sheetPanelVariants({ side }))}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id={titleId} className="font-display text-lg font-bold text-ink">
                {title}
              </h2>
              <button
                type="button"
                onClick={close}
                aria-label={closeLabel}
                className="grid size-9 place-items-center rounded-sm text-ink hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>
            {children({ close: close })}
          </div>
        </>
      ) : null}
    </>
  );
};

export default Sheet;
