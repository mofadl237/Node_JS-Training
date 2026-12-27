import { z } from "zod";

const amount = z.string().regex(/^\d{1,14}(?:\.\d{1,4})?$/);
const item = z.strictObject({
  productPackageId: z.string().trim().min(1).max(100), quantity: z.number().int().positive().max(1000),
});
const address = z.strictObject({
  governorate: z.string().trim().min(2).max(60), city: z.string().trim().min(2).max(60),
  street: z.string().trim().min(2).max(200),
});

export const branchSearch = z.strictObject({ q: z.string().trim().max(100).default("") });
export const branchDraft = z.strictObject({
  fromBranchStock: z.boolean().optional(),
  name: z.string().trim().min(2).max(120), phone: z.string().trim().regex(/^\+?\d{8,15}$/),
  email: z.email().max(254).optional(),
  items: z.array(item).min(1).max(50).refine((items) => new Set(items.map((row) => row.productPackageId)).size === items.length),
  delivery: z.discriminatedUnion("kind", [
    z.strictObject({ kind: z.literal("pickup") }),
    z.strictObject({ kind: z.literal("shipping"), address, shipping: amount }),
  ]),
});

export const branchCreate = z.strictObject({
  draft: branchDraft, requestId: z.uuid(), total: amount, prices: z.array(amount).min(1).max(50),
  collected: z.boolean(),
}).refine(({ draft, collected }) => collected === (draft.delivery.kind === "pickup"));

export type IBranchDraft = z.infer<typeof branchDraft>;
export type IBranchCreate = z.infer<typeof branchCreate>;
