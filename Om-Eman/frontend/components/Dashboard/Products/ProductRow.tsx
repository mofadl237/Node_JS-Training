import { memo } from "react";
import { TD, TR } from "@/components/ui/Table";
import type { IProductRow, TProductStatus, TProductType } from "@/interface";
import { DASHBOARD_TABLE_ACTION_CELL_CLASS } from "@/lib/dashboardTableClasses";
import type { TLocale } from "@/lib/locale";
import { pickLocalized } from "@/lib/localized";
import { formatTrackDate } from "@/lib/trackFormat";
import ProductRowActions from "./ProductRowActions";
import type { IProductStatusActionLabels } from "./productStatusActionLabels";
import ProductStatusBadge from "./ProductStatusBadge";

export interface IProductRowLabels {
  status: Record<TProductStatus, string>;
  productType: Record<TProductType, string>;
  featured: string;
  notFeatured: string;
  notAvailable: string;
  edit: string;
  statusActions: IProductStatusActionLabels;
}

interface IProps {
  product: IProductRow;
  rowIndex: number;
  locale: TLocale;
  labels: IProductRowLabels;
  canEdit: boolean;
}

const ProductRow = ({ product, rowIndex, locale, labels, canEdit }: IProps) => {
  const name = pickLocalized(locale, product.nameAr, product.nameEn) ?? product.nameAr;
  const publishedAt = formatTrackDate(product.publishedAt, locale) ?? labels.notAvailable;
  const updatedAt = formatTrackDate(product.updatedAt, locale) ?? labels.notAvailable;
  const animationDelay = `${Math.min(rowIndex, 8) * 30}ms`;

  return (
    <TR className="motion-safe:animate-fade-up active:bg-surface-2/80" style={{ animationDelay }}>
      <TD>
        <span className="font-semibold">{name}</span>
      </TD>
      <TD className="text-ink-soft" dir="ltr">{product.slug}</TD>
      <TD>
        <ProductStatusBadge
          kind="type"
          value={product.productType}
          label={labels.productType[product.productType]}
        />
      </TD>
      <TD>
        <ProductStatusBadge
          kind="status"
          value={product.status}
          label={labels.status[product.status]}
        />
      </TD>
      <TD>{product.isFeatured ? labels.featured : labels.notFeatured}</TD>
      <TD className="whitespace-nowrap text-ink-soft">{publishedAt}</TD>
      <TD className="whitespace-nowrap text-ink-soft">{updatedAt}</TD>
      {canEdit ? (
        <TD className={DASHBOARD_TABLE_ACTION_CELL_CLASS}>
          <ProductRowActions
            id={product.id}
            name={name}
            status={product.status}
            publishedAt={product.publishedAt}
            editLabel={labels.edit}
            statusLabels={labels.statusActions}
          />
        </TD>
      ) : null}
    </TR>
  );
};

export default memo(ProductRow);
