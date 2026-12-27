"use client";

import { memo, useCallback } from "react";
import { useTranslations } from "next-intl";
import { Button, buttonVariants } from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import CatalogDeleteDialog from "@/components/Dashboard/Products/CatalogDeleteDialog";
import { Link } from "@/i18n/navigation";
import type { IAdminPackageRow } from "@/interface";
import { cn } from "@/lib/utils";
import usePackageQuickAction from "@/hooks/usePackageQuickAction";

export interface IPackageQuickActionLabels {
  edit: string;
  show: string;
  hide: string;
  markInStock: string;
  markOutOfStock: string;
  confirmHideTitle: string;
  confirmHideBody: string;
  confirm: string;
  cancel: string;
  readOnly: string;
}

interface IProps {
  row: IAdminPackageRow;
  canEdit: boolean;
  labels: IPackageQuickActionLabels;
}

const PackageQuickActions = ({ row, canEdit, labels }: IProps) => {
  const tRoot = useTranslations();
  const { runStock, runVisibility, clearError, errorByKind, pending, isBusy } =
    usePackageQuickAction({ packageId: row.id });
  const isVisible = row.isActive && row.isPublished;
  const editHref = `/dashboard/products/${encodeURIComponent(row.productId)}/packages/${encodeURIComponent(row.id)}/edit`;

  const handleStock = useCallback(() => {
    void runStock(row.stockStatus === "IN_STOCK" ? "OUT_OF_STOCK" : "IN_STOCK");
  }, [row.stockStatus, runStock]);

  const handleShow = useCallback(() => {
    void runVisibility(true);
  }, [runVisibility]);

  if (!canEdit) return <span className="text-xs text-ink-soft">{labels.readOnly}</span>;

  const hideError = errorByKind.visibility ? tRoot(errorByKind.visibility) : null;
  const stockLabel = row.stockStatus === "IN_STOCK" ? labels.markOutOfStock : labels.markInStock;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={editHref}
        aria-label={`${labels.edit}: ${row.sku}`}
        className={cn(buttonVariants({ variant: "soft", size: "sm" }), "min-h-11")}
      >
        {labels.edit}
      </Link>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="min-h-11"
        onClick={handleStock}
        disabled={isBusy}
        isLoading={pending === "stock"}
        aria-label={`${stockLabel}: ${row.sku}`}
      >
        {stockLabel}
      </Button>
      <CatalogDeleteDialog kind="package" id={row.id} name={row.sku} />
      {isVisible ? (
        <Dialog
          title={labels.confirmHideTitle}
          body={labels.confirmHideBody}
          confirmLabel={labels.confirm}
          cancelLabel={labels.cancel}
          isBusy={isBusy}
          error={hideError}
          onOpen={() => clearError("visibility")}
          onConfirm={() => runVisibility(false)}
          trigger={(triggerProps) => (
            <Button
              {...triggerProps}
              type="button"
              variant="ghost"
              size="sm"
              className="min-h-11"
              disabled={isBusy}
              aria-label={`${labels.hide}: ${row.sku}`}
            >
              {labels.hide}
            </Button>
          )}
        />
      ) : (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="min-h-11"
          onClick={handleShow}
          disabled={isBusy}
          isLoading={pending === "visibility"}
          aria-label={`${labels.show}: ${row.sku}`}
        >
          {labels.show}
        </Button>
      )}
    </div>
  );
};

export default memo(PackageQuickActions);
