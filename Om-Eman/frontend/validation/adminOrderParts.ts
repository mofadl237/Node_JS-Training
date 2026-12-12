import { z } from "zod";
import {
  adminIsoDateTimeSchema,
  ORDER_STATUS_VALUES,
  PAYMENT_METHOD_VALUES,
  PAYMENT_STATUS_VALUES,
  SHIPMENT_STATUS_VALUES,
} from "./adminOrderCommon";

export const adminOrderAddressSchema = z.object({
  id: z.string(),
  recipientName: z.string(),
  phone: z.string(),
  governorate: z.string(),
  city: z.string(),
  district: z.string().nullable(),
  street: z.string(),
  building: z.string().nullable(),
  floor: z.string().nullable(),
  landmark: z.string().nullable(),
  latitude: z.string().nullable(),
  longitude: z.string().nullable(),
});

export const adminOrderItemSchema = z.object({
  id: z.string(),
  productId: z.string().nullable(),
  productPackageId: z.string().nullable(),
  productNameArSnapshot: z.string(),
  productNameEnSnapshot: z.string().nullable(),
  packageNameArSnapshot: z.string().nullable(),
  packageNameEnSnapshot: z.string().nullable(),
  skuSnapshot: z.string(),
  quantity: z.string(),
  unitPrice: z.string(),
  discountAmount: z.string(),
  taxRateSnapshot: z.string().nullable(),
  taxAmount: z.string(),
  lineTotal: z.string(),
  createdAt: adminIsoDateTimeSchema,
  updatedAt: adminIsoDateTimeSchema,
});

export const adminOrderPaymentSchema = z.object({
  id: z.string(),
  method: z.enum(PAYMENT_METHOD_VALUES),
  status: z.enum(PAYMENT_STATUS_VALUES),
  amount: z.string(),
  proofImageUrl: z.string().nullable(),
  proofUploadedAt: adminIsoDateTimeSchema.nullable(),
  confirmedAt: adminIsoDateTimeSchema.nullable(),
  rejectionReason: z.string().nullable(),
  transactionReference: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: adminIsoDateTimeSchema,
  updatedAt: adminIsoDateTimeSchema,
});

export const adminShipmentStatusHistorySchema = z.object({
  id: z.string(),
  fromStatus: z.enum(SHIPMENT_STATUS_VALUES).nullable(),
  toStatus: z.enum(SHIPMENT_STATUS_VALUES),
  notes: z.string().nullable(),
  createdAt: adminIsoDateTimeSchema,
});

export const adminShipmentSchema = z.object({
  id: z.string(),
  shipmentNumber: z.string(),
  carrierId: z.string(),
  trackingNumber: z.string().nullable(),
  status: z.enum(SHIPMENT_STATUS_VALUES),
  expectedCost: z.string().nullable(),
  actualCost: z.string().nullable(),
  codAmount: z.string().nullable(),
  codCollected: z.string().nullable(),
  codSettledAt: adminIsoDateTimeSchema.nullable(),
  codSettlementReference: z.string().nullable(),
  shippedAt: adminIsoDateTimeSchema.nullable(),
  deliveredAt: adminIsoDateTimeSchema.nullable(),
  etaMinDays: z.number().int().nullable(),
  etaMaxDays: z.number().int().nullable(),
  notes: z.string().nullable(),
  createdAt: adminIsoDateTimeSchema,
  updatedAt: adminIsoDateTimeSchema,
  statusHistory: z.array(adminShipmentStatusHistorySchema),
});

export const adminOrderStatusHistorySchema = z.object({
  id: z.string(),
  fromStatus: z.enum(ORDER_STATUS_VALUES).nullable(),
  toStatus: z.enum(ORDER_STATUS_VALUES),
  notes: z.string().nullable(),
  createdAt: adminIsoDateTimeSchema,
});
