import { memo } from "react";
import type { IPackageQuickActionLabels } from "@/components/Dashboard/Packages/PackageQuickActions";
import { Table, TBody, TH, THead, TR } from "@/components/ui/Table";
import type { IAdminPackageRow, TPackageSizeUnit } from "@/interface";
import { DASHBOARD_TABLE_ACTION_HEAD_CLASS } from "@/lib/dashboardTableClasses";
import type { TLocale } from "@/lib/locale";
import PackagesTableRow from "./PackagesTableRow";

export interface IPackagesTableLabels extends IPackageQuickActionLabels {
  columns: {
    sku: string;
    name: string;
    size: string;
    price: string;
    visibility: string;
    stock: string;
    updatedAt: string;
    actions: string;
  };
  states: {
    active: string;
    inactive: string;
    published: string;
    unpublished: string;
    inStock: string;
    outOfStock: string;
  };
  sizeUnits: Record<TPackageSizeUnit, string>;
  currency: string;
  notAvailable: string;
  tableCaption: string;
}

interface IProps {
  packages: IAdminPackageRow[];
  locale: TLocale;
  labels: IPackagesTableLabels;
  canEdit: boolean;
}

const PackagesTable = ({ packages, locale, labels, canEdit }: IProps) => (
  <Table>
    <caption className="sr-only">{labels.tableCaption}</caption>
    <THead>
      <TR>
        <TH>{labels.columns.sku}</TH>
        <TH>{labels.columns.name}</TH>
        <TH>{labels.columns.size}</TH>
        <TH>{labels.columns.price}</TH>
        <TH>{labels.columns.visibility}</TH>
        <TH>{labels.columns.stock}</TH>
        <TH>{labels.columns.updatedAt}</TH>
        <TH className={DASHBOARD_TABLE_ACTION_HEAD_CLASS}>{labels.columns.actions}</TH>
      </TR>
    </THead>
    <TBody>
      {packages.map((row, index) => (
        <PackagesTableRow
          key={row.id}
          row={row}
          rowIndex={index}
          locale={locale}
          labels={labels}
          canEdit={canEdit}
        />
      ))}
    </TBody>
  </Table>
);

export default memo(PackagesTable);
