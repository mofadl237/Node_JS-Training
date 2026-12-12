"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { useId, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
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
        lg: "max-w-3xl",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

interface IDialogBaseProps extends VariantProps<typeof dialogPanelVariants> {
  title: string;
  body: string;
  cancelLabel: string;
  isBusy?: boolean;
  isConfirmDisabled?: boolean;
  error?: string | null;
  onOpen?: () => void;
  trigger: (props: ISheetTriggerProps) => ReactNode;
  children?: ReactNode;
}

type TProps = IDialogBaseProps & (
  | { confirmLabel: string; onConfirm: () => Promise<boolean> | boolean }
  | { confirmLabel?: never; onConfirm?: never }
);

const Dialog = ({
  title,
  body,
  confirmLabel,
  cancelLabel,
  isBusy = false,
  isConfirmDisabled = false,
  error,
  onConfirm,
  onOpen,
  trigger,
  size,
  children,
}: TProps) => {
  // 1- state
  const { isOpen, open, close, panelRef, triggerRef } = useDrawerFocus<HTMLDivElement>({
    isDismissDisabled: isBusy,
  });
  const panelId = useId();
  const formId = useId();
  const titleId = useId();
  const bodyId = useId();

  // 2- handlers
  const handleOpen = () => {
    if (isBusy) return;
    onOpen?.();
    open();
  };
  const handleConfirm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!onConfirm || isBusy || isConfirmDisabled) return;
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
      {isOpen ? createPortal(
        <>
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={isBusy ? undefined : close}
            className="fixed -inset-4 z-50 cursor-default bg-ink/30"
          />
          <div className="pointer-events-none fixed inset-0 z-60 grid place-items-center overflow-y-auto p-4">
            <div
              ref={panelRef}
              id={panelId}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={bodyId}
              tabIndex={-1}
              className={cn(dialogPanelVariants({ size }), "pointer-events-auto")}
            >
              <h2 id={titleId} className="font-display text-xl text-ink">
                {title}
              </h2>
              <p id={bodyId} className="mt-2 text-sm text-ink-soft">
                {body}
              </p>
              {onConfirm ? (
                <form id={formId} onSubmit={handleConfirm} noValidate>{children}</form>
              ) : children}
              {error ? (
                <p role="alert" className="mt-3 rounded-sm bg-danger/10 p-3 text-sm text-danger">
                  {error}
                </p>
              ) : null}
              <div className="mt-5 flex flex-wrap justify-end gap-2">
                <Button variant="soft" onClick={close} disabled={isBusy}>
                  {cancelLabel}
                </Button>
                {onConfirm ? (
                  <Button type="submit" form={formId} isLoading={isBusy} disabled={isConfirmDisabled}>
                    {confirmLabel}
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </>,
        document.body,
      ) : null}
    </>
  );
};

export default Dialog;
