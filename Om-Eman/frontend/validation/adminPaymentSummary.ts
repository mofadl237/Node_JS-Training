import { z } from "zod";

const amountSchema = z.string().regex(/^\d+(?:\.\d{1,4})?$/);

export const adminPaymentSummarySchema = z.object({
  cod: amountSchema,
  online: amountSchema,
  instapay: amountSchema,
  bank: amountSchema,
  wallets: amountSchema,
  unclassified: amountSchema,
  currency: z.string().min(1),
});
