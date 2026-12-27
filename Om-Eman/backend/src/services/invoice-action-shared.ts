import { EOrderStatus } from "@prisma/client";
import type { IInvoiceResponse } from "../modules/invoice/types.js";

export interface IInvoiceActor {
  employeeId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface IInvoiceVoidInput {
  reason: string;
}

export const INVOICEABLE_ORDER_STATUSES: EOrderStatus[] = [
  EOrderStatus.CONFIRMED,
  EOrderStatus.PREPARING,
  EOrderStatus.SHIPPED,
  EOrderStatus.DELIVERED,
];

export const selectInvoice = {
  id: true,
  invoiceNumber: true,
  orderId: true,
  status: true,
  issuedAt: true,
  issuedByEmployeeId: true,
  sellerName: true,
  approverName: true,
  approverRole: true,
  customerName: true,
  customerPhone: true,
  customerEmail: true,
  addressSnapshot: true,
  subtotal: true,
  discountTotal: true,
  shippingTotal: true,
  grandTotal: true,
  notes: true,
  voidedAt: true,
  voidReason: true,
  pdfUrl: true,
  pdfGeneratedAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

export type IInvoiceRecord = IInvoiceResponse;
