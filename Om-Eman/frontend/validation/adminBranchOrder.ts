import { z } from "zod";
import { adminOrderIdSchema } from "./adminOrderCommon";

const money = z.string().regex(/^\d{1,14}(?:\.\d{1,4})?$/);
const quantity = z.number().int().min(1).max(1000);
const id = z.string().trim().min(1).max(100);
export const branchSearchSchema = z.strictObject({ q: z.string().trim().max(100) });
export const branchOptionsSchema = z.array(z.object({
  id, sku: z.string(), productAr: z.string(), productEn: z.string().nullable(),
  nameAr: z.string().nullable(), nameEn: z.string().nullable(), sizeValue: money, sizeUnit: z.string(),
  price: money, currency: z.string().min(1),
}));
export const branchDraftSchema = z.strictObject({
  fromBranchStock: z.boolean().optional(),
  name: z.string().trim().min(2).max(120), phone: z.string().trim().regex(/^\+?\d{8,15}$/),
  email: z.email().max(254).optional(),
  items: z.array(z.strictObject({ productPackageId: id, quantity })).min(1).max(50),
  delivery: z.discriminatedUnion("kind", [
    z.strictObject({ kind: z.literal("pickup") }),
    z.strictObject({ kind: z.literal("shipping"), shipping: money, address: z.strictObject({
      governorate: z.string().trim().min(2).max(60), city: z.string().trim().min(2).max(60),
      street: z.string().trim().min(2).max(200),
    }) }),
  ]),
});
export const branchQuoteSchema = z.object({
  subtotal: money, shipping: money, total: money, missingCost: z.boolean(), currency: z.string().min(1),
  lines: z.array(z.object({ id, price: money, total: money })),
});
export const branchCreateSchema = z.strictObject({
  draft: branchDraftSchema, requestId: z.uuid(), total: money, prices: z.array(money).min(1).max(50), collected: z.boolean(),
}).refine(({ draft, collected }) => collected === (draft.delivery.kind === "pickup"));
export const branchResultSchema = z.object({ id: adminOrderIdSchema, orderNumber: z.string() });

export type TBranchPackage = z.infer<typeof branchOptionsSchema>[number];
export type TBranchDraft = z.infer<typeof branchDraftSchema>;
export type TBranchQuote = z.infer<typeof branchQuoteSchema>;
export type TBranchCreate = z.infer<typeof branchCreateSchema>;
export type TBranchResult = z.infer<typeof branchResultSchema>;
export interface IBranchLine { pack: TBranchPackage; quantity: number }
