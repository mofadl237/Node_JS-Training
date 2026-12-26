import { z } from "zod";
import { decimalStringSchema } from "./checkout";
import { trackedOrderSchema } from "./track";

const shipmentStatus = z.enum([
  "PENDING", "PREPARING", "PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERED", "FAILED", "CANCELED",
]);
const shipment = z.object({
  status: shipmentStatus, carrier: z.string(), trackingNumber: z.string().nullable(),
  etaMinDays: z.number().int().nonnegative().nullable(),
  etaMaxDays: z.number().int().nonnegative().nullable(),
  history: z.array(z.object({ toStatus: shipmentStatus, createdAt: z.iso.datetime() })),
});

const item = z.object({
  id: z.string().min(1),
  nameAr: z.string(), nameEn: z.string().nullable(),
  packageAr: z.string().nullable(), packageEn: z.string().nullable(),
  quantity: decimalStringSchema, lineTotal: decimalStringSchema,
});

const accountOrder = trackedOrderSchema.pick({
  orderNumber: true, status: true, paymentStatus: true, placedAt: true, deliveredAt: true,
}).extend({
  paymentMethod: z.enum(["COD", "ONLINE_TRANSFER"]).nullable(),
  subtotal: decimalStringSchema, discountTotal: decimalStringSchema,
  shippingTotal: decimalStringSchema, taxTotal: decimalStringSchema, grandTotal: decimalStringSchema,
  currency: z.string().min(1),
  history: z.array(z.object({ toStatus: trackedOrderSchema.shape.status, createdAt: z.iso.datetime() })),
  shipment: shipment.nullable(),
  items: z.array(item),
});

const page = z.object({
  total: z.number().int().nonnegative(), pages: z.number().int().nonnegative(), orders: z.array(accountOrder),
});

export const accountOrdersSchema = z.object({ current: page, history: page });
export type TAccountOrders = z.infer<typeof accountOrdersSchema>;
export type TAccountOrder = z.infer<typeof accountOrder>;
