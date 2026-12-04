import { memo } from "react";
import { Table, TBody, TH, THead, TR } from "@/components/ui/Table";
import type { IProductRow } from "@/interface";
import { DASHBOARD_TABLE_ACTION_HEAD_CLASS } from "@/lib/dashboardTableClasses";
import type { TLocale } from "@/lib/locale";
import ProductRow, { type IProductRowLabels } from "./ProductRow";

export interface IProductsTableLabels extends IProductRowLabels {
  columns: {
    name: string;
    slug: string;
    productType: string;
    status: string;
    featured: string;
    publishedAt: string;
    updatedAt: string;
    actions: string;
  };
}

interface IProps {
  products: IProductRow[];
  locale: TLocale;
  labels: IProductsTableLabels;
  canEdit: boolean;
}

const ProductsTable = ({ products, locale, labels, canEdit }: IProps) => (
  <Table>
    <THead>
      <TR>
        <TH>{labels.columns.name}</TH>
        <TH>{labels.columns.slug}</TH>
        <TH>{labels.columns.productType}</TH>
        <TH>{labels.columns.status}</TH>
        <TH>{labels.columns.featured}</TH>
        <TH>{labels.columns.publishedAt}</TH>
        <TH>{labels.columns.updatedAt}</TH>
        {canEdit ? <TH className={DASHBOARD_TABLE_ACTION_HEAD_CLASS}>{labels.columns.actions}</TH> : null}
      </TR>
    </THead>
    <TBody>
      {products.map((product, index) => (
        <ProductRow
          key={product.id}
          product={product}
          rowIndex={index}
          locale={locale}
          labels={labels}
          canEdit={canEdit}
        />
      ))}
    </TBody>
  </Table>
);

export default memo(ProductsTable);
