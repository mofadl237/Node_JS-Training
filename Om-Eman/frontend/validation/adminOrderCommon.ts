import { z } from "zod";

export const ORDER_STATUS_VALUES = [
  "RECEIVED",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELED",
  "FAILED_DELIVERY",
] as const;

export const MANUAL_ORDER_STATUS_VALUES = [
  "CONFIRMED",
  "PREPARING",
  "DELIVERED",
  "FAILED_DELIVERY",
  "CANCELED",
] as const;

export const PAYMENT_STATUS_VALUES = [
  "PENDING",
  "PROOF_UPLOADED",
  "CONFIRMED",
  "REJECTED",
  "CANCELED",
] as const;

export const PAYMENT_METHOD_VALUES = ["ONLINE_TRANSFER", "COD"] as const;

export const SHIPMENT_STATUS_VALUES = [
  "PENDING",
  "PREPARING",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
  "CANCELED",
] as const;

export const INVOICE_STATUS_VALUES = ["ISSUED", "VOID"] as const;

export type TOrderStatusValue = (typeof ORDER_STATUS_VALUES)[number];
export type TManualOrderStatusValue = (typeof MANUAL_ORDER_STATUS_VALUES)[number];
export type TPaymentStatusValue = (typeof PAYMENT_STATUS_VALUES)[number];
export type TPaymentMethodValue = (typeof PAYMENT_METHOD_VALUES)[number];
export type TShipmentStatusValue = (typeof SHIPMENT_STATUS_VALUES)[number];
export type TInvoiceStatusValue = (typeof INVOICE_STATUS_VALUES)[number];

const ENTITY_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;

export const adminEntityIdSchema = z
  .string()
  .trim()
  .regex(ENTITY_ID_PATTERN, "dashboard.validation.idFormat");

export const adminOrderIdSchema = adminEntityIdSchema;
export const adminPaymentIdSchema = adminEntityIdSchema;
export const adminShipmentIdSchema = adminEntityIdSchema;
export const adminInvoiceIdSchema = adminEntityIdSchema;

export const adminIsoDateTimeSchema = z.iso.datetime({ offset: true });
export const adminDecimalStringSchema = z.string().regex(/^-?\d+(?:\.\d+)?$/);

export const adminNonNegativeAmountSchema = z
  .union([
    z.string().trim().regex(/^\d+(?:\.\d+)?$/),
    z.number().finite().min(0),
  ])
  .refine((value) => Number(value) >= 0);

export const adminEmptyBodySchema = z.union([
  z.undefined(),
  z.object({}).strict(),
]);
