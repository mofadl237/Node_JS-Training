import type { IOrderPayment, IOrderSummary, IShipmentView, TEmployeeRole, TShipmentStatus } from "@/interface";
import { canManageShipments } from "./dashboardRoles";
import { isActiveShipmentStatus } from "./orderActionRules";

const SHIPMENT_TRANSITIONS: Record<TShipmentStatus, readonly TShipmentStatus[]> = {
  PENDING: ["PREPARING", "CANCELED"],
  PREPARING: ["PENDING", "PICKED_UP", "CANCELED"],
  PICKED_UP: ["IN_TRANSIT"],
  IN_TRANSIT: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED", "FAILED"],
  DELIVERED: [],
  FAILED: [],
  CANCELED: [],
};

export const canCreateShipment = (
  role: TEmployeeRole,
  orderStatus: IOrderSummary["status"],
  shipments: readonly Pick<IShipmentView, "status">[],
): boolean => canManageShipments(role) && orderStatus === "PREPARING" &&
  !shipments.some(({ status }) => isActiveShipmentStatus(status));

export const nextShipmentStatuses = (
  role: TEmployeeRole,
  status: TShipmentStatus,
): readonly TShipmentStatus[] => canManageShipments(role) ? SHIPMENT_TRANSITIONS[status] : [];

export const canSettleShipmentCod = (
  role: TEmployeeRole,
  shipment: Pick<IShipmentView, "status" | "codAmount" | "codSettledAt">,
  orderPaymentStatus: IOrderSummary["paymentStatus"],
  payments: readonly Pick<IOrderPayment, "method" | "status">[],
): boolean => canManageShipments(role) &&
  shipment.status === "DELIVERED" && shipment.codAmount !== null && shipment.codSettledAt === null &&
  (orderPaymentStatus === "PENDING" || orderPaymentStatus === "PROOF_UPLOADED") &&
  payments.some(({ method, status }) => method === "COD" && status === "PENDING");
