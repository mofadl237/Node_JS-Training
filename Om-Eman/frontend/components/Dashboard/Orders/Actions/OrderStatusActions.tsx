import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Button";
import type { IOrderActionContext } from "@/interface";
import { canManageOrders } from "@/lib/dashboardRoles";
import type { TLocale } from "@/lib/locale";
import { buildOrderActionRules } from "@/lib/orderActionRules";
import OrderSectionCard from "../OrderSectionCard";
import CancelOrderDialog from "./CancelOrderDialog";
import OrderStatusButton from "./OrderStatusButton";

interface IProps extends IOrderActionContext {
  orderId: string;
  locale: TLocale;
}

const OrderStatusActions = async ({ orderId, locale, ...context }: IProps) => {
  if (!canManageOrders(context.role)) return null;
  const rules = buildOrderActionRules(context);
  const hasShipmentHint = context.allowedNextStatuses.includes("SHIPPED");
  if (!rules.length && !hasShipmentHint) return null;
  const t = await getTranslations({ locale, namespace: "dashboard.orders.actions" });

  return (
    <OrderSectionCard title={t("title")}>
      <div className="flex flex-wrap items-start gap-2">
        {rules.map(({ status, isEnabled }) => {
          if (status !== "CANCELED") return <OrderStatusButton key={status} orderId={orderId} status={status} />;
          return isEnabled ? (
            <CancelOrderDialog key={status} orderId={orderId} />
          ) : (
            <div key={status} className="space-y-2">
              <Button variant="soft" disabled aria-describedby="cancel-shipment-hint">{t("cancelOrder")}</Button>
              <p id="cancel-shipment-hint" className="text-sm text-ink-soft">{t("cancelBlocked")}</p>
            </div>
          );
        })}
      </div>
      {hasShipmentHint ? <p className="text-sm text-ink-soft">{t("shipmentHint")}</p> : null}
    </OrderSectionCard>
  );
};

export default OrderStatusActions;
