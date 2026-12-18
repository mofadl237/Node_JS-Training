import { memo } from "react";
import { useTranslations } from "next-intl";
import PackageQuickActions from "@/components/Dashboard/Packages/PackageQuickActions";
import { Badge } from "@/components/ui/Badge";
import { TD, TR } from "@/components/ui/Table";
import type { IAdminPackageRow } from "@/interface";
import { DASHBOARD_TABLE_ACTION_CELL_CLASS } from "@/lib/dashboardTableClasses";
import { pickLocalized } from "@/lib/localized";
import type { TLocale } from "@/lib/locale";
import { formatPriceAmount } from "@/lib/price";
import { formatTrackDate } from "@/lib/trackFormat";
import type { IPackagesTableLabels } from "./PackagesTable";

interface IProps {
  row: IAdminPackageRow;
  rowIndex: number;
  locale: TLocale;
  labels: IPackagesTableLabels;
  canEdit: boolean;
}

const PackagesTableRow = ({ row, rowIndex, locale, labels, canEdit }: IProps) => {
  const name = pickLocalized(locale, row.nameAr, row.nameEn) ?? row.sku;
  const t = useTranslations("dashboard.profit");
  const updatedAt = formatTrackDate(row.updatedAt, locale) ?? labels.notAvailable;
  const animationDelay = `${Math.min(rowIndex, 8) * 30}ms`;

  return (
    <TR
      className="motion-safe:animate-fade-up active:bg-surface-2/80 motion-reduce:transition-none"
      style={{ animationDelay }}
    >
      <TD className="whitespace-nowrap" dir="ltr">{row.sku}</TD>
      <TD>{name}</TD>
      <TD className="whitespace-nowrap tabular-nums">
        {row.sizeValue} {labels.sizeUnits[row.sizeUnit]}
      </TD>
      <TD className="whitespace-nowrap text-ink tabular-nums">
        {row.compareAtPrice && <del className="me-2 text-xs text-ink-soft">{formatPriceAmount(row.compareAtPrice)}</del>}
        {formatPriceAmount(row.sellingPrice)} {labels.currency}
        {canEdit && <p className="text-xs text-ink-soft">{t("unitCost")}: {row.costPrice ? `${row.costPrice} ${labels.currency}` : t("unknown")}</p>}
      </TD>
      <TD>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={row.isActive ? "accent" : "soldOut"}>
            {row.isActive ? labels.states.active : labels.states.inactive}
          </Badge>
          <Badge variant={row.isPublished ? "primary" : "outline"}>
            {row.isPublished ? labels.states.published : labels.states.unpublished}
          </Badge>
        </div>
      </TD>
      <TD>
        <Badge variant={row.stockStatus === "IN_STOCK" ? "neutral" : "soldOut"}>
          {row.stockStatus === "IN_STOCK" ? labels.states.inStock : labels.states.outOfStock}
        </Badge>
      </TD>
      <TD className="whitespace-nowrap text-ink-soft tabular-nums">{updatedAt}</TD>
      <TD className={DASHBOARD_TABLE_ACTION_CELL_CLASS}>
        <PackageQuickActions row={row} canEdit={canEdit} labels={labels} />
      </TD>
    </TR>
  );
};

export default memo(PackagesTableRow);
