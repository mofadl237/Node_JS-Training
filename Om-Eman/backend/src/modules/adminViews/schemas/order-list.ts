import { z } from "zod";
import {
  isoDateTime,
  orderStatusValues,
  paymentMethodValues,
  paymentStatusValues,
  shipmentStatusValues,
} from "./common.js";

export const adminOrderListItemSchema = z.object({
  branchMode: z.enum(["pickup", "delivery"]).nullish(),
  id: z.string(),
  orderNumber: z.string(),
  status: z.enum(orderStatusValues),
  paymentStatus: z.enum(paymentStatusValues),
  placedAt: isoDateTime,
  grandTotal: z.string(),
  customer: z.object({
    firstName: z.string().nullable(),
    lastName: z.string().nullable(),
    phone: z.string().nullable(),
    isGuest: z.boolean(),
  }),
  paymentMethod: z.enum(paymentMethodValues).nullable(),
  itemsCount: z.number().int().nonnegative(),
  items: z.array(z.object({
    productNameArSnapshot: z.string(),
    productNameEnSnapshot: z.string().nullable(),
    packageNameArSnapshot: z.string().nullable(),
    packageNameEnSnapshot: z.string().nullable(),
    quantity: z.string(),
  })).default([]),
  activeShipmentStatus: z.enum(shipmentStatusValues).nullable(),
});

export type IAdminOrderListItem = z.infer<typeof adminOrderListItemSchema>;
