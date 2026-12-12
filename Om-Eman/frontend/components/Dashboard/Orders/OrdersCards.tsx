import type { IOrderListRow } from "@/interface";
import type { TLocale } from "@/lib/locale";
import type { IOrderListLabels } from "./orderListLabels";
import OrderCard from "./OrderCard";

interface IProps {
  orders: IOrderListRow[];
  locale: TLocale;
  labels: IOrderListLabels;
}

const OrdersCards = ({ orders, locale, labels }: IProps) => (
  <div className="space-y-3 lg:hidden">
    {orders.map((order, index) => (
      <OrderCard key={order.id} order={order} locale={locale} rowIndex={index} labels={labels} />
    ))}
  </div>
);

export default OrdersCards;
