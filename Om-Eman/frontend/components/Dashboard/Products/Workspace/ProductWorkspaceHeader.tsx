import { memo } from "react";
import ProductStatusBadge from "@/components/Dashboard/Products/ProductStatusBadge";
import type { IProductRow, TProductStatus, TProductType } from "@/interface";
import { pickLocalized } from "@/lib/localized";
import type { TLocale } from "@/lib/locale";

export interface IProductWorkspaceHeaderLabels {
  status: Record<TProductStatus, string>;
  productType: Record<TProductType, string>;
}

interface IProps {
  product: IProductRow;
  locale: TLocale;
  labels: IProductWorkspaceHeaderLabels;
}

const ProductWorkspaceHeader = ({ product, locale, labels }: IProps) => {
  const name = pickLocalized(locale, product.nameAr, product.nameEn) ?? product.nameAr;

  return (
    <header className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-display text-3xl text-ink">{name}</h1>
        <ProductStatusBadge
          kind="status"
          value={product.status}
          label={labels.status[product.status]}
        />
        <ProductStatusBadge
          kind="type"
          value={product.productType}
          label={labels.productType[product.productType]}
        />
      </div>
      <p className="break-all text-sm text-ink-soft" dir="ltr">{product.slug}</p>
    </header>
  );
};

export default memo(ProductWorkspaceHeader);
