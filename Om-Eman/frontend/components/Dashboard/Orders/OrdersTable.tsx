import { memo } from "react";
import { Table, TBody, TH, THead, TR } from "@/components/ui/Table";
import type { IOrderListRow } from "@/interface";
import { DASHBOARD_TABLE_ACTION_HEAD_CLASS } from "@/lib/dashboardTableClasses";
import type { TLocale } from "@/lib/locale";
import type { IOrderListLabels } from "./orderListLabels";
import OrderRow from "./OrderRow";

interface IProps {
  orders: IOrderListRow[];
  locale: TLocale;
  labels: IOrderListLabels;
}

const OrdersTable = ({ orders, locale, labels }: IProps) => (
  <Table>
    <THead>
      <TR>
        <TH>{labels.columns.orderNumber}</TH>
        <TH>{labels.columns.customer}</TH>
        <TH>{labels.columns.placedAt}</TH>
        <TH>{labels.columns.status}</TH>
        <TH>{labels.columns.payment}</TH>
        <TH>{labels.columns.items}</TH>
        <TH>{labels.columns.total}</TH>
        <TH>{labels.columns.shipment}</TH>
        <TH className={DASHBOARD_TABLE_ACTION_HEAD_CLASS}>{labels.columns.actions}</TH>
      </TR>
    </THead>
    <TBody>
      {orders.map((order, index) => (
        <OrderRow
          key={order.id}
          order={order}
          locale={locale}
          rowIndex={index}
          labels={labels}
        />
      ))}
    </TBody>
  </Table>
);

export default memo(OrdersTable);
