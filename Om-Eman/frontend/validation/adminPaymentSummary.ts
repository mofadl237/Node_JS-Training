import { z } from "zod";

const amountSchema = z.string().regex(/^\d+(?:\.\d{1,4})?$/);
const signed = z.string().regex(/^-?\d+(?:\.\d{1,4})?$/);
const order = z.object({ orderId: z.string(), orderNumber: z.string(), amount: amountSchema });

export const paymentPeriodSchema = z.object({
  from: z.iso.date().optional(), to: z.iso.date().optional(),
  receiptPage: z.coerce.number().int().positive().max(1000000).default(1),
}).strict().refine(({ from, to }) => !from || !to || from <= to);

export type TPaymentPeriod = z.infer<typeof paymentPeriodSchema>;

export const adminPaymentSummarySchema = z.object({
  cod: amountSchema,
  online: amountSchema,
  instapay: amountSchema,
  bank: amountSchema,
  wallets: amountSchema,
  unclassified: amountSchema,
  currency: z.string().min(1),
  total: amountSchema, shipping: amountSchema, tax: amountSchema, sales: signed,
  cost: amountSchema, profit: signed, partner: amountSchema, owner: signed, outstanding: amountSchema,
  receiptCount: z.number().int(), incomplete: z.number().int(),
  expenses: amountSchema, purchases: amountSchema, externalSales: amountSchema, externalProfit: signed, externalPartner: amountSchema,
  receipts: z.array(order.extend({ method: z.enum(["COD", "PICKUP", "BULK", "ONLINE_TRANSFER"]), at: z.iso.datetime() })),
  pending: z.array(order.extend({ carrier: z.string(), delivered: z.iso.date(), due: z.iso.date() })),
  products: z.array(z.object({
    sku: z.string(), name: z.string(), nameEn: z.string().nullable(), quantity: amountSchema,
    unitPrice: amountSchema, listPrice: amountSchema.nullable(), unitCost: amountSchema.nullable(),
    sales: signed.nullable(), discounts: signed.nullable(), profit: signed.nullable(),
    partner: amountSchema.nullable(), owner: signed.nullable(),
  })),
});
