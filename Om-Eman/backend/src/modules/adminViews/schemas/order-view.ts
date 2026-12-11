import { z } from "zod";
import {
  isoDateTime,
  orderStatusValues,
  paymentStatusValues,
} from "./common.js";
import {
  addressSchema,
  invoiceSchema,
  orderItemSchema,
  paymentSchema,
  shipmentSchema,
  statusHistorySchema,
} from "./order-parts.js";

export const adminOrderViewDataSchema = z.object({
  order: z.object({
    id: z.string(),
    orderNumber: z.string(),
    status: z.enum(orderStatusValues),
    paymentStatus: z.enum(paymentStatusValues),
    placedAt: isoDateTime,
    confirmedAt: isoDateTime.nullable(),
    preparedAt: isoDateTime.nullable(),
    shippedAt: isoDateTime.nullable(),
    deliveredAt: isoDateTime.nullable(),
    canceledAt: isoDateTime.nullable(),
    cancelReason: z.string().nullable(),
    subtotal: z.string(),
    discountTotal: z.string(),
    shippingTotal: z.string(),
    taxTotal: z.string(),
    grandTotal: z.string(),
    customerNotes: z.string().nullable(),
    createdAt: isoDateTime,
    updatedAt: isoDateTime,
  }),
  customer: z.object({
    id: z.string(),
    firstName: z.string().nullable(),
    lastName: z.string().nullable(),
    phone: z.string().nullable(),
    email: z.string().nullable(),
    isGuest: z.boolean(),
  }),
  items: z.array(orderItemSchema),
  address: addressSchema.nullable(),
  payments: z.array(paymentSchema),
  shipments: z.array(shipmentSchema),
  invoice: invoiceSchema.nullable(),
  statusHistory: z.array(statusHistorySchema),
  allowedNextStatuses: z.array(z.enum(orderStatusValues)),
});

export type IAdminOrderViewData = z.infer<typeof adminOrderViewDataSchema>;
