import { z } from "zod";

const positive = (value: string) => /[1-9]/.test(value);
const money = z.string().regex(/^\d{1,14}(?:\.\d{1,4})?$/).refine(positive);
const note = z.string().trim().max(300).optional();
export const monthQuery = z.strictObject({ month: z.string().regex(/^20\d\d-(0[1-9]|1[0-2])$/) });
export const expenseInput = z.strictObject({
  id: z.uuid(), spentOn: z.iso.date().refine((value) => value.startsWith("20")), amount: money, note,
  category: z.enum(["LABOR", "TIP", "TOBACCO", "FOOD", "TRANSPORT", "PACKING", "RENT", "UTILITIES",
    "PHONE", "ADS", "MAINTENANCE", "CLEANING", "FEES", "SUPPLIES", "TAXES", "OTHER"]),
  label: z.string().trim().max(80).optional(),
}).refine((row) => row.category !== "OTHER" || Boolean(row.label));
export const expenseId = z.strictObject({ id: z.uuid() });
export const movementInput = z.strictObject({
  id: z.uuid(), productId: z.string().trim().min(1).max(100), note,
  kg: z.string().regex(/^\d{1,7}(?:\.\d{1,4})?$/).refine(positive),
  kind: z.enum(["BUY", "TRANSFER", "SELL", "TRANSFER_SALE"]),
  rate: money.optional(), proceeds: money.optional(),
}).refine(({ kind, rate, proceeds }) => (kind === "BUY") === Boolean(rate)
  && (kind === "SELL" || kind === "TRANSFER_SALE") === Boolean(proceeds));
export type IExpenseInput = z.infer<typeof expenseInput>;
export type IMovementInput = z.infer<typeof movementInput>;
