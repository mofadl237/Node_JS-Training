"use client";

import { useTranslations } from "next-intl";
import { memo } from "react";
import { buttonVariants } from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import useProductStatus from "@/hooks/useProductStatus";
import type { TProductStatus, TProductStatusAction } from "@/interface";
import { canRunProductStatusAction } from "@/lib/productStatusActions";
import { cn } from "@/lib/utils";
import ProductActionContent from "./ProductActionContent";
import PRODUCT_ACTION_ICONS from "./productActionIcons";
import { PRODUCT_ACTION_TRIGGER_CLASS } from "./productActionStyles";
import type { IProductStatusActionLabels } from "./productStatusActionLabels";

const ACTIONS: readonly TProductStatusAction[] = ["activate", "archive", "restore"];

interface IProps {
  id: string;
  status: TProductStatus;
  labels: IProductStatusActionLabels;
}

const ProductStatusAction = ({ id, status, labels }: IProps) => {
  // 1- state
  const tRoot = useTranslations();
  const { run, clearError, pendingAction, errorByAction } = useProductStatus({ id, status });
  const actionLabels = {
    activate: { label: labels.activate, title: labels.activateTitle, body: labels.activateBody },
    archive: { label: labels.archive, title: labels.archiveTitle, body: labels.archiveBody },
    restore: { label: labels.restore, title: labels.restoreTitle, body: labels.restoreBody },
  } satisfies Record<TProductStatusAction, { label: string; title: string; body: string }>;

  // 2- handlers

  // 3- render
  return (
    <>
      {ACTIONS.map((action) => {
        const isAvailable = canRunProductStatusAction(action, status);
        const errorKey = errorByAction[action];
        const title = isAvailable ? actionLabels[action].label : labels.unavailable;
        return (
          <Dialog
            key={action}
            title={actionLabels[action].title}
            body={actionLabels[action].body}
            confirmLabel={labels.confirm}
            cancelLabel={labels.cancel}
            isBusy={pendingAction === action}
            error={errorKey ? tRoot(errorKey) : null}
            onOpen={() => clearError(action)}
            onConfirm={() => run(action)}
            trigger={(props) => (
              <button
                ref={props.ref}
                type="button"
                onClick={props.onClick}
                aria-expanded={props["aria-expanded"]}
                aria-controls={props["aria-controls"]}
                aria-label={title}
                title={title}
                disabled={!isAvailable || pendingAction !== null}
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  PRODUCT_ACTION_TRIGGER_CLASS,
                )}
              >
                <ProductActionContent
                  icon={PRODUCT_ACTION_ICONS[action]}
                  label={actionLabels[action].label}
                />
              </button>
            )}
          />
        );
      })}
    </>
  );
};

export default memo(ProductStatusAction);
