import { memo } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import type { IAdminPackageRow, IProductRow } from "@/interface";
import type { TLocale } from "@/lib/locale";
import { cn } from "@/lib/utils";
import PackagesTable, { type IPackagesTableLabels } from "./PackagesTable";

export interface IPackagesContentLabels extends IPackagesTableLabels {
  emptyTitle: string;
  emptyBody: string;
  truncated: string;
  bundleNote: string;
  bundleLimit: string;
  addPackage: string;
}

interface IProps {
  product: IProductRow;
  packages: IAdminPackageRow[];
  packagesTruncated: boolean;
  locale: TLocale;
  labels: IPackagesContentLabels;
  canEdit: boolean;
}

const NOTICE_CLASS =
  "rounded-md border border-ink/10 p-3 text-sm text-ink motion-safe:animate-fade-up motion-reduce:animation-none";

const PackagesContent = ({
  product,
  packages,
  packagesTruncated,
  locale,
  labels,
  canEdit,
}: IProps) => {
  const atBundleLimit = product.productType === "PREDEFINED_BUNDLE" && packages.length >= 1;
  const addHref = `/dashboard/products/${encodeURIComponent(product.id)}/packages/new`;
  const addControl = !canEdit ? null : atBundleLimit ? (
    <div className="space-y-1">
      <Button type="button" variant="primary" disabled>
        {labels.addPackage}
      </Button>
      <p role="note" className="text-xs text-ink-soft">
        {labels.bundleLimit}
      </p>
    </div>
  ) : (
    <Link href={addHref} className={cn(buttonVariants({ variant: "primary" }))}>
      {labels.addPackage}
    </Link>
  );

  if (packages.length === 0) {
    return <EmptyState title={labels.emptyTitle} body={labels.emptyBody} action={addControl} />;
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-3">{addControl}</div>
      {packagesTruncated ? (
        <p role="note" className={cn(NOTICE_CLASS, "bg-accent/10 [animation-delay:60ms]")}>
          {labels.truncated}
        </p>
      ) : null}
      {product.productType === "PREDEFINED_BUNDLE" ? (
        <p role="note" className={cn(NOTICE_CLASS, "bg-surface-2 [animation-delay:120ms]")}>
          {labels.bundleNote}
        </p>
      ) : null}
      <PackagesTable packages={packages} locale={locale} labels={labels} canEdit={canEdit} />
    </section>
  );
};

export default memo(PackagesContent);
