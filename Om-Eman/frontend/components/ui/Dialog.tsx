"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { useId, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import useBodyScrollLock from "@/hooks/useBodyScrollLock";
import { useDrawerFocus } from "@/hooks/useDrawerFocus";
import type { ISheetTriggerProps } from "@/interface";
import { cn } from "@/lib/utils";

const dialogPanelVariants = cva(
  "w-full rounded-md border border-ink/10 bg-paper p-5 shadow-floating outline-none motion-safe:animate-fade-up",
  {
    variants: {
      size: {
        sm: "max-w-sm",
        md: "max-w-md",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

interface IProps extends VariantProps<typeof dialogPanelVariants> {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  isBusy?: boolean;
  error?: string | null;
  onConfirm: () => Promise<boolean> | boolean;
  onOpen?: () => void;
  trigger: (props: ISheetTriggerProps) => ReactNode;
}

const Dialog = ({
  title,
  body,
  confirmLabel,
  cancelLabel,
  isBusy = false,
  error,
  onConfirm,
  onOpen,
  trigger,
  size,
}: IProps) => {
  // 1- state
  const { isOpen, open, close, panelRef, triggerRef } = useDrawerFocus<HTMLDivElement>({
    lockBodyScroll: false,
  });
  useBodyScrollLock(isOpen);
  const panelId = useId();
  const titleId = useId();
  const bodyId = useId();

  // 2- handlers
  const handleOpen = () => {
    onOpen?.();
    open();
  };
  const handleConfirm = async () => {
    const shouldClose = await onConfirm();
    if (shouldClose) close();
  };

  const triggerProps: ISheetTriggerProps = {
    ref: triggerRef,
    onClick: handleOpen,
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
            className="fixed -inset-4 z-50 cursor-default bg-ink/30"
          />
          <div className="fixed inset-0 z-60 grid place-items-center overflow-y-auto p-4">
            <div
              ref={panelRef}
              id={panelId}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={bodyId}
              tabIndex={-1}
              className={cn(dialogPanelVariants({ size }))}
            >
              <h2 id={titleId} className="font-display text-xl text-ink">
                {title}
              </h2>
              <p id={bodyId} className="mt-2 text-sm text-ink-soft">
                {body}
              </p>
              {error ? (
                <p role="alert" className="mt-3 rounded-sm bg-danger/10 p-3 text-sm text-danger">
                  {error}
                </p>
              ) : null}
              <div className="mt-5 flex flex-wrap justify-end gap-2">
                <Button variant="soft" onClick={close} disabled={isBusy}>
                  {cancelLabel}
                </Button>
                <Button variant="primary" onClick={handleConfirm} isLoading={isBusy}>
                  {confirmLabel}
                </Button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
};

export default Dialog;
