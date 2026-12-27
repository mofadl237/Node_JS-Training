import { z } from "zod";

export const paymentPeriodSchema = z.object({
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  receiptPage: z.coerce.number().int().positive().max(1000000).default(1),
}).strict().refine(({ from, to }) => !from || !to || from <= to, { path: ["to"] });

export type IPaymentPeriod = z.output<typeof paymentPeriodSchema>;
const money = z.string().regex(/^-?\d+(?:\.\d{1,4})?$/);
const order = z.object({ orderId: z.string(), orderNumber: z.string(), amount: money });
export const paymentSummarySchema = z.object({
  cod: money, online: money, instapay: money, bank: money, wallets: money, unclassified: money,
  total: money, shipping: money, tax: money, sales: money, cost: money, profit: money,
  partner: money, owner: money, outstanding: money, currency: z.string().min(1),
  incomplete: z.number().int(), receiptCount: z.number().int(),
  expenses: money, purchases: money, externalSales: money, externalProfit: money, externalPartner: money,
  receipts: z.array(order.extend({ method: z.enum(["COD", "PICKUP", "BULK", "ONLINE_TRANSFER"]), at: z.iso.datetime() })),
  pending: z.array(order.extend({ carrier: z.string(), delivered: z.iso.date(), due: z.iso.date() })),
  products: z.array(z.object({
    sku: z.string(), name: z.string(), nameEn: z.string().nullable(), quantity: money,
    unitPrice: money, listPrice: money.nullable(), unitCost: money.nullable(), sales: money.nullable(),
    discounts: money.nullable(), profit: money.nullable(), partner: money.nullable(), owner: money.nullable(),
  })),
});
