import type { IOrderView, TEmployeeRole } from "@/interface";
import { canReviewPayments } from "@/lib/dashboardRoles";
import type { TLocale } from "@/lib/locale";
import { activeShipmentStatusOf } from "@/lib/orderActionRules";
import OrderStatusActions from "./Actions/OrderStatusActions";
import OrderAddressCard from "./OrderAddressCard";
import OrderCustomerCard from "./OrderCustomerCard";
import OrderHeader from "./OrderHeader";
import OrderGiftCard from "./OrderGiftCard";
import OrderIncentiveCard from "./OrderIncentiveCard";
import OrderInvoiceCard from "./OrderInvoiceCard";
import OrderItemsTable from "./OrderItemsTable";
import OrderPaymentsList from "./OrderPaymentsList";
import OrderShipmentsList from "./OrderShipmentsList";
import OrderTimeline from "./OrderTimeline";
import OrderTotalsCard from "./OrderTotalsCard";

interface IProps {
  locale: TLocale;
  view: IOrderView;
  role: TEmployeeRole;
}

const OrderDetailContent = ({ locale, view, role }: IProps) => {
  const phone = view.address?.phone ?? view.customer.phone;
  const pickup = view.order.branchMode === "pickup";
  const hasCodShipment = view.payments.some((payment) => payment.method === "COD" && payment.status === "PENDING") &&
    view.shipments.some((shipment) => shipment.codAmount !== null && !shipment.codSettledAt &&
      shipment.status !== "FAILED" && shipment.status !== "CANCELED");
  return (
    <div className="space-y-6">
      <OrderHeader locale={locale} order={view.order} phone={phone} items={view.items} showPaymentStatus={canReviewPayments(role)} />
      {canReviewPayments(role) && <OrderPaymentsList locale={locale} payments={view.payments} role={role} order={view.order} items={view.items} phone={phone} />}
      <OrderStatusActions locale={locale} orderId={view.order.id} role={role}
        allowedNextStatuses={view.allowedNextStatuses} hasShipments={view.shipments.length > 0}
        activeShipmentStatus={activeShipmentStatusOf(view.shipments)} />
      <div className="grid gap-4 lg:grid-cols-2">
        <OrderCustomerCard locale={locale} customer={view.customer} />
        {!pickup && <OrderAddressCard locale={locale} address={view.address} />}
      </div>
      <OrderItemsTable locale={locale} items={view.items} />
      <OrderTotalsCard locale={locale} order={view.order} />
      {view.gift && <OrderGiftCard gift={view.gift} phone={phone} number={view.order.orderNumber} />}
      <div className="grid gap-4 lg:grid-cols-2">
        <OrderTimeline locale={locale} entries={view.statusHistory} currentStatus={view.order.status} />
        <OrderIncentiveCard locale={locale} incentive={view.order.incentiveSnapshot} />
      </div>
      {canReviewPayments(role) && <OrderInvoiceCard locale={locale} role={role} order={view.order} invoice={view.invoice} hasCodShipment={hasCodShipment} giftUrl={view.gift?.url} />}
      {!pickup && <OrderShipmentsList locale={locale} role={role} order={view.order} shipments={view.shipments} payments={view.payments}
        hasInvoice={view.invoice?.status === "ISSUED"} />}
    </div>
  );
};

export default OrderDetailContent;
