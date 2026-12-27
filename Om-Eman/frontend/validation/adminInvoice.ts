import { z } from "zod";
import { adminIsoDateTimeSchema, INVOICE_STATUS_VALUES } from "./adminOrderCommon";

export const adminInvoiceLineSchema = z.object({
  id: z.string(),
  descriptionAr: z.string(),
  descriptionEn: z.string().nullable(),
  sku: z.string(),
  quantity: z.string(),
  unitPrice: z.string(),
  discountAmount: z.string(),
  lineTotal: z.string(),
});

export const adminInvoiceHeaderSchema = z.object({
  id: z.string(),
  invoiceNumber: z.string(),
  status: z.enum(INVOICE_STATUS_VALUES),
  issuedAt: adminIsoDateTimeSchema,
  sellerName: z.string(),
  approverName: z.string().nullish(),
  approverRole: z.enum(["OWNER", "ADMIN", "STAFF"]).nullish(),
  customerName: z.string(),
  customerPhone: z.string(),
  customerEmail: z.string().nullable(),
  subtotal: z.string(),
  discountTotal: z.string(),
  shippingTotal: z.string(),
  grandTotal: z.string(),
  notes: z.string().nullable(),
  voidedAt: adminIsoDateTimeSchema.nullable(),
  voidReason: z.string().nullable(),
  pdfUrl: z.string().nullable(),
  pdfGeneratedAt: adminIsoDateTimeSchema.nullable(),
  createdAt: adminIsoDateTimeSchema,
  updatedAt: adminIsoDateTimeSchema,
});

export const adminInvoiceSchema = adminInvoiceHeaderSchema.extend({
  lines: z.array(adminInvoiceLineSchema),
});
