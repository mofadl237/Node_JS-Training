import { z } from "zod";
import { monthSchema } from "./adminOverview";

export const expenseCategories = ["LABOR", "TIP", "TOBACCO", "FOOD", "TRANSPORT", "PACKING", "RENT", "UTILITIES",
  "PHONE", "ADS", "MAINTENANCE", "CLEANING", "FEES", "SUPPLIES", "TAXES", "OTHER"] as const;
export const stockActions = ["BUY", "TRANSFER", "SELL", "TRANSFER_SALE"] as const;
const decimal = z.string().regex(/^-?\d+(?:\.\d{1,15})?$/);
const money = z.string().regex(/^\d{1,14}(?:\.\d{1,4})?$/).refine((value) => /[1-9]/.test(value));
const note = z.string().trim().max(300).optional();
const category = z.enum(expenseCategories);
export const entrySchema = z.strictObject({ id: z.uuid() });
export const newExpenseSchema = entrySchema.extend({
  amount: money, spentOn: z.iso.date().refine((value) => value.startsWith("20")), category,
  label: z.string().trim().max(80).optional(), note,
}).refine((row) => row.category !== "OTHER" || Boolean(row.label));
const group = z.object({ category, label: z.string().nullable(), amount: decimal });
export const expensesSchema = z.object({
  month: monthSchema, total: decimal, currency: z.string(), groups: z.array(group),
  entries: z.array(group.extend({ id: z.uuid(), spentOn: z.iso.date(), note: z.string().nullable(), voided: z.boolean() })),
});
export const newMovementSchema = entrySchema.extend({
  productId: z.string().min(1).max(100), kind: z.enum(stockActions), note,
  kg: z.string().regex(/^\d{1,7}(?:\.\d{1,4})?$/).refine((value) => /[1-9]/.test(value)),
  rate: money.optional(), proceeds: money.optional(),
}).refine(({ kind, rate, proceeds }) => (kind === "BUY") === Boolean(rate)
  && (kind === "SELL" || kind === "TRANSFER_SALE") === Boolean(proceeds));
export const inventorySchema = z.object({
  currency: z.string(),
  products: z.array(z.object({
    id: z.string(), nameAr: z.string(), nameEn: z.string().nullable(), tracked: z.boolean(), hasNonWeight: z.boolean(),
    mainKg: decimal, mainRate: decimal, branchKg: decimal, branchRate: decimal, valuation: decimal,
  })),
  movements: z.array(z.object({
    id: z.string(), productId: z.string(), productName: z.string(), kind: z.enum([...stockActions, "ORDER", "CANCEL"]),
    mainDelta: decimal, branchDelta: decimal, cost: decimal, costPerKg: decimal, proceeds: decimal,
    profit: decimal.nullable(), partner: decimal.nullable(), note: z.string().nullable(), orderNumber: z.string().nullable(), at: z.iso.datetime(),
  })),
});

const role = z.enum(["ADMIN", "STAFF"]);
export const newMemberSchema = z.strictObject({
  fullName: z.string().trim().min(2).max(100), email: z.email().max(200).toLowerCase(), role,
  phone: z.string().regex(/^\+?\d{8,15}$/).optional(),
  password: z.string().min(8).refine((value) => new TextEncoder().encode(value).length <= 72),
});
export const memberAccessSchema = z.strictObject({
  id: z.string().min(1).max(100), role, status: z.enum(["ACTIVE", "DISABLED"]),
});
export const memberSchema = memberAccessSchema.extend({
  fullName: z.string(), email: z.string(), phone: z.string().nullable(), lastLoginAt: z.iso.datetime().nullable(),
});
export const teamSchema = z.array(memberSchema);

export type TMember = z.infer<typeof memberSchema>;
export type TMemberAccess = z.infer<typeof memberAccessSchema>;
export type TExpenses = z.infer<typeof expensesSchema>;
export type TStock = z.infer<typeof inventorySchema>;
export type TNewExpense = z.infer<typeof newExpenseSchema>;
export type TNewMovement = z.infer<typeof newMovementSchema>;
