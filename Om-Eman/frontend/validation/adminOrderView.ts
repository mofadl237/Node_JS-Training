import { z } from "zod";
import {
  adminIsoDateTimeSchema,
  ORDER_STATUS_VALUES,
  PAYMENT_STATUS_VALUES,
} from "./adminOrderCommon";
import { adminOrderIncentiveSnapshotSchema } from "./adminOrderIncentive";
import {
  adminOrderAddressSchema,
  adminOrderItemSchema,
  adminOrderPaymentSchema,
  adminOrderStatusHistorySchema,
  adminShipmentSchema,
} from "./adminOrderParts";
import { adminInvoiceSchema } from "./adminInvoice";

export const adminOrderCustomerSchema = z.object({
  id: z.string(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  isGuest: z.boolean(),
});

export const adminOrderSummarySchema = z.object({
  branchMode: z.enum(["pickup", "delivery"]).nullish(),
  id: z.string(),
  orderNumber: z.string(),
  status: z.enum(ORDER_STATUS_VALUES),
  paymentStatus: z.enum(PAYMENT_STATUS_VALUES),
  placedAt: adminIsoDateTimeSchema,
  confirmedAt: adminIsoDateTimeSchema.nullable(),
  preparedAt: adminIsoDateTimeSchema.nullable(),
  shippedAt: adminIsoDateTimeSchema.nullable(),
  deliveredAt: adminIsoDateTimeSchema.nullable(),
  canceledAt: adminIsoDateTimeSchema.nullable(),
  cancelReason: z.string().nullable(),
  subtotal: z.string(),
  discountTotal: z.string(),
  shippingTotal: z.string(),
  grandTotal: z.string(),
  originalShippingTotal: z.string(),
  couponDiscount: z.string(),
  shippingCouponDiscount: z.string().optional(),
  onlinePaymentProductDiscount: z.string(),
  onlinePaymentShippingDiscount: z.string(),
  freeShippingDiscount: z.string(),
  totalSavings: z.string(),
  pricingConfigVersion: z.string().nullable(),
  pricingSnapshotAt: adminIsoDateTimeSchema.nullable(),
  incentiveSnapshot: adminOrderIncentiveSnapshotSchema.nullable(),
  customerNotes: z.string().nullable(),
  createdAt: adminIsoDateTimeSchema,
  updatedAt: adminIsoDateTimeSchema,
});

export const adminOrderViewSchema = z.object({
  gift: z.object({
    url: z.url({ protocol: /^https?$/ }), qr: z.string().max(200000).regex(/^data:image\/png;base64,[\w+/]+=*$/),
  }).optional(),
  order: adminOrderSummarySchema,
  customer: adminOrderCustomerSchema,
  items: z.array(adminOrderItemSchema),
  address: adminOrderAddressSchema.nullable(),
  payments: z.array(adminOrderPaymentSchema),
  shipments: z.array(adminShipmentSchema),
  invoice: adminInvoiceSchema.nullable(),
  statusHistory: z.array(adminOrderStatusHistorySchema),
  allowedNextStatuses: z.array(z.enum(ORDER_STATUS_VALUES)),
});
