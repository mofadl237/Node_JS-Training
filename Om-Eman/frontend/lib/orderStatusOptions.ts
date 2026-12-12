import type {
  TOrderStatus,
  TPaymentMethod,
  TPaymentStatus,
  TShipmentStatus,
} from "@/interface";

export const ORDER_STATUS_OPTIONS: readonly TOrderStatus[] = [
  "RECEIVED",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "FAILED_DELIVERY",
  "CANCELED",
];

export const PAYMENT_STATUS_OPTIONS: readonly TPaymentStatus[] = [
  "PENDING",
  "PROOF_UPLOADED",
  "CONFIRMED",
  "REJECTED",
  "CANCELED",
];

export const PAYMENT_METHOD_OPTIONS: readonly TPaymentMethod[] = [
  "ONLINE_TRANSFER",
  "COD",
];

export const SHIPMENT_STATUS_OPTIONS: readonly TShipmentStatus[] = [
  "PENDING",
  "PREPARING",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
  "CANCELED",
];
