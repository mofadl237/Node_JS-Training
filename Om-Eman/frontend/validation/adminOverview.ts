import { z } from "zod";
import { adminPaymentSummarySchema } from "./adminPaymentSummary";

const amount = z.string().regex(/^-?\d+(?:\.\d{1,4})?$/);
const count = z.number().int().nonnegative();
const id = z.string().trim().min(1).max(100);
const cost = z.string().regex(/^\d{1,14}(?:\.\d{1,4})?$/);
export const reconcileSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("item"), orderId: id, itemId: id, amount: cost }),
  z.strictObject({ kind: z.literal("shipping"), orderId: id, previous: cost.nullable(), amount: cost }),
]);
export const costResultSchema = z.object({ id });
export type TReconcile = z.infer<typeof reconcileSchema>;
export const monthSchema = z.string().regex(/^20\d\d-(0[1-9]|1[0-2])$/);
export const newOrdersSchema = z.object({ count });
export const adminOverviewSchema = adminPaymentSummarySchema.pick({
  total: true, online: true, cod: true, sales: true, tax: true, shipping: true,
  cost: true, profit: true, partner: true, owner: true, incomplete: true, currency: true,
  receiptCount: true, outstanding: true,
}).extend({
  month: monthSchema, sharePercent: z.number(), gross: amount, discounts: amount, coupons: amount, netOwner: amount,
  expenses: amount, purchases: amount, externalSales: amount, externalProfit: amount, externalPartner: amount,
  freightCost: amount, estimates: count, missingCost: count, ownerAfterShipping: amount,
  orders: count, delivered: count, canceled: count, shipments: count, pickups: count,
  pickupCustomers: count, pickupTotal: amount, branchShipping: count, inTransit: count, inTransitCod: amount,
  awaitingSettlement: count, unpricedShipping: count,
  shippingCoupons: amount, readyOrders: count,
  gaps: z.array(z.object({
    kind: z.enum(["item", "shipping", "shipment", "review"]), orderId: id, orderNumber: z.string(),
    itemId: id.nullable(), name: z.string().nullable(), pack: z.string().nullable(),
    quantity: amount.nullable(), estimate: cost.nullable(),
  })),
});

export type TAdminOverview = z.infer<typeof adminOverviewSchema>;
