import { z } from "zod";
import {
  invoiceStatusValues,
  isoDateTime,
  orderStatusValues,
  paymentMethodValues,
  paymentStatusValues,
  shipmentStatusValues,
} from "./common.js";

export const addressSchema = z.object({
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

export const orderItemSchema = z.object({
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
  lineTotal: z.string(),
  bundleSnapshot: z.unknown().nullable(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
});

export const paymentSchema = z.object({
  id: z.string(),
  method: z.enum(paymentMethodValues),
  status: z.enum(paymentStatusValues),
  amount: z.string(),
  proofImageUrl: z.string().nullable(),
  proofUploadedAt: isoDateTime.nullable(),
  confirmedAt: isoDateTime.nullable(),
  confirmedByEmployeeId: z.string().nullable(),
  rejectionReason: z.string().nullable(),
  transactionReference: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
});

export const shipmentStatusHistorySchema = z.object({
  id: z.string(),
  fromStatus: z.enum(shipmentStatusValues).nullable(),
  toStatus: z.enum(shipmentStatusValues),
  changedByEmployeeId: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: isoDateTime,
});

export const shipmentSchema = z.object({
  id: z.string(),
  shipmentNumber: z.string(),
  carrierId: z.string(),
  trackingNumber: z.string().nullable(),
  status: z.enum(shipmentStatusValues),
  expectedCost: z.string().nullable(),
  actualCost: z.string().nullable(),
  codAmount: z.string().nullable(),
  codCollected: z.string().nullable(),
  codSettledAt: isoDateTime.nullable(),
  codSettlementReference: z.string().nullable(),
  shippedAt: isoDateTime.nullable(),
  deliveredAt: isoDateTime.nullable(),
  etaMinDays: z.number().int().nullable(),
  etaMaxDays: z.number().int().nullable(),
  notes: z.string().nullable(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
  statusHistory: z.array(shipmentStatusHistorySchema),
});

export const invoiceLineSchema = z.object({
  id: z.string(),
  descriptionAr: z.string(),
  descriptionEn: z.string().nullable(),
  sku: z.string(),
  quantity: z.string(),
  unitPrice: z.string(),
  discountAmount: z.string(),
  lineTotal: z.string(),
});

export const invoiceSchema = z.object({
  id: z.string(),
  invoiceNumber: z.string(),
  status: z.enum(invoiceStatusValues),
  issuedAt: isoDateTime,
  issuedByEmployeeId: z.string().nullable(),
  sellerName: z.string(),
  approverName: z.string().nullable(),
  approverRole: z.enum(["OWNER", "ADMIN", "STAFF"]).nullable(),
  customerName: z.string(),
  customerPhone: z.string(),
  customerEmail: z.string().nullable(),
  subtotal: z.string(),
  discountTotal: z.string(),
  shippingTotal: z.string(),
  grandTotal: z.string(),
  notes: z.string().nullable(),
  voidedAt: isoDateTime.nullable(),
  voidReason: z.string().nullable(),
  pdfUrl: z.string().nullable(),
  pdfGeneratedAt: isoDateTime.nullable(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
  lines: z.array(invoiceLineSchema),
});

export const statusHistorySchema = z.object({
  id: z.string(),
  fromStatus: z.enum(orderStatusValues).nullable(),
  toStatus: z.enum(orderStatusValues),
  changedByEmployeeId: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: isoDateTime,
});
