import type {
  IOrderActionContext,
  IOrderActionRule,
  TManualOrderStatus,
  TOrderStatus,
  TShipmentStatus,
} from "@/interface";
import {
  MANUAL_ORDER_STATUS_VALUES,
  SHIPMENT_STATUS_VALUES,
} from "@/validation/adminOrderCommon";
import { canManageOrders } from "./dashboardRoles";

const MANUAL_ORDER_STATUSES: readonly TOrderStatus[] = MANUAL_ORDER_STATUS_VALUES;

const ACTIVE_SHIPMENT_STATUSES: ReadonlySet<TShipmentStatus> = new Set(
  SHIPMENT_STATUS_VALUES.filter((status) => status !== "DELIVERED" && status !== "FAILED" && status !== "CANCELED"),
);

export const isManualOrderStatus = (
  status: TOrderStatus,
): status is TManualOrderStatus =>
  MANUAL_ORDER_STATUSES.includes(status);

export const isActiveShipmentStatus = (
  status: TShipmentStatus,
): boolean => ACTIVE_SHIPMENT_STATUSES.has(status);

export const activeShipmentStatusOf = (
  shipments: readonly { status: TShipmentStatus }[],
): TShipmentStatus | null =>
  shipments.find((shipment) => ACTIVE_SHIPMENT_STATUSES.has(shipment.status))
    ?.status ?? null;

export const buildOrderActionRules = (
  context: IOrderActionContext,
): IOrderActionRule[] => {
  if (!canManageOrders(context.role)) return [];

  const hasActiveShipment =
    context.activeShipmentStatus !== null &&
    ACTIVE_SHIPMENT_STATUSES.has(context.activeShipmentStatus);

  return context.allowedNextStatuses.flatMap<IOrderActionRule>((status) => {
    if (!isManualOrderStatus(status)) return [];
    if (context.role === "STAFF" && status !== "CONFIRMED" && status !== "PREPARING") return [];
    if (context.hasShipments && (status === "DELIVERED" || status === "FAILED_DELIVERY")) {
      return [];
    }
    if (hasActiveShipment && status === "CANCELED") {
      return [{ status, isEnabled: false, disabledReason: "ACTIVE_SHIPMENT" }];
    }
    return [{ status, isEnabled: true, disabledReason: null }];
  });
};
