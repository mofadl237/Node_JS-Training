import { getTranslations } from "next-intl/server";
import type { IOrderView, TEmployeeRole } from "@/interface";
import type { TLocale } from "@/lib/locale";
import { canManageInvoices, canReviewPayments } from "@/lib/dashboardRoles";
import { canCreateShipment, canSettleShipmentCod, nextShipmentStatuses } from "@/lib/shipmentActionRules";
import OrderSectionCard from "./OrderSectionCard";
import CreateShipmentDialog from "./Shipping/CreateShipmentDialog";
import ShipmentCard from "./Shipping/ShipmentCard";

interface IProps extends Pick<IOrderView, "order" | "shipments" | "payments"> {
  locale: TLocale;
  role: TEmployeeRole;
  hasInvoice: boolean;
}

const OrderShipmentsList = async ({ locale, role, order, shipments, payments, hasInvoice }: IProps) => {
  const t = await getTranslations({ locale, namespace: "dashboard.orders" });
  const isCod = role === "STAFF" ? order.paymentStatus === "PENDING" && order.incentiveSnapshot?.paymentMethod !== "ONLINE_TRANSFER"
    : payments.some(({ method, status }) => method === "COD" && status === "PENDING") && !payments.some(({ status }) => status === "CONFIRMED");
  const createAction = canCreateShipment(role, order.status, shipments) ? (
    <CreateShipmentDialog orderId={order.id} codDefault={isCod ? order.grandTotal : null}
      grandTotal={order.grandTotal} shipping={order.shippingTotal}
      allowInvoice={canManageInvoices(role) && !hasInvoice && order.paymentStatus !== "CANCELED"} />
  ) : null;

  return (
    <OrderSectionCard title={t("sections.shipments")} action={createAction}>
      {shipments.length === 0 ? (
        <p className="text-sm text-ink-soft">{t("shipments.empty")}</p>
      ) : (
        <ul className="space-y-4">
          {shipments.map((shipment) => (
            <ShipmentCard key={shipment.id} shipment={shipment} locale={locale}
              canEditCost={canReviewPayments(role) && shipment.status !== "CANCELED"}
              nextStatuses={nextShipmentStatuses(role, shipment.status)}
              canSettle={canSettleShipmentCod(role, shipment, order.paymentStatus, payments)} />
          ))}
        </ul>
      )}
    </OrderSectionCard>
  );
};

export default OrderShipmentsList;
