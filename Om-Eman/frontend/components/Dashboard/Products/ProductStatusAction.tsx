"use client";

import { useTranslations } from "next-intl";
import { memo, useState } from "react";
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
  publishedAt?: string | null;
  labels: IProductStatusActionLabels;
}

const ProductStatusAction = ({ id, status, publishedAt, labels }: IProps) => {
  // 1- state
  const tRoot = useTranslations();
  const [selectedAction, setSelectedAction] = useState<TProductStatusAction>("activate");
  const { run, clearError, pendingAction, errorByAction } = useProductStatus({
    id,
    status,
    publishedAt,
  });
  const actionLabels = {
    activate: {
      label: labels.activate,
      title: labels.activateTitle,
      body: labels.activateBody,
      unavailable: labels.unavailableActivate,
    },
    archive: {
      label: labels.archive,
      title: labels.archiveTitle,
      body: labels.archiveBody,
      unavailable: labels.unavailableArchive,
    },
    restore: {
      label: labels.restore,
      title: labels.restoreTitle,
      body: labels.restoreBody,
      unavailable: labels.unavailableRestore,
    },
  } satisfies Record<TProductStatusAction, { label: string; title: string; body: string; unavailable: string }>;

  // 2- handlers
  const openAction = (action: TProductStatusAction, open: () => void) => {
    setSelectedAction(action);
    clearError(action);
    open();
  };

  // 3- render
  const errorKey = errorByAction[selectedAction];
  return (
    <Dialog
      title={actionLabels[selectedAction].title}
      body={actionLabels[selectedAction].body}
      confirmLabel={labels.confirm}
      cancelLabel={labels.cancel}
      isBusy={pendingAction === selectedAction}
      error={errorKey ? tRoot(errorKey) : null}
      onConfirm={() => run(selectedAction)}
      trigger={(props) => (
        <>
          {ACTIONS.map((action, index) => {
            const isAvailable = canRunProductStatusAction(action, status);
            return (
              <button
                key={action}
                ref={index === 0 ? props.ref : undefined}
                type="button"
                onClick={() => openAction(action, props.onClick)}
                aria-expanded={props["aria-expanded"]}
                aria-controls={props["aria-controls"]}
                aria-label={actionLabels[action].label}
                title={isAvailable ? actionLabels[action].label : actionLabels[action].unavailable}
                disabled={!isAvailable || pendingAction !== null}
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  PRODUCT_ACTION_TRIGGER_CLASS,
                )}
              >
                <ProductActionContent icon={PRODUCT_ACTION_ICONS[action]} label={actionLabels[action].label} />
              </button>
            );
          })}
        </>
      )}
    />
  );
};

export default memo(ProductStatusAction);
