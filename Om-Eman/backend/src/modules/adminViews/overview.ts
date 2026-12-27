import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { readPaymentTotals } from "./payment-summary.js";
import { paymentSummarySchema } from "./schemas/payment-summary.js";

export const overviewQuery = z.strictObject({ month: z.string().regex(/^20\d\d-(0[1-9]|1[0-2])$/).optional() });
const money = z.string().regex(/^-?\d+(?:\.\d{1,4})?$/);
const count = z.number().int().nonnegative();
const overviewSchema = paymentSummarySchema.pick({
  total: true, online: true, cod: true, sales: true, tax: true, shipping: true,
  cost: true, profit: true, partner: true, owner: true, incomplete: true, currency: true,
  receiptCount: true, outstanding: true,
}).extend({
  month: z.string(), sharePercent: z.number(), gross: money, discounts: money, coupons: money, netOwner: money,
  expenses: money, purchases: money, externalSales: money, externalProfit: money, externalPartner: money,
  freightCost: money, estimates: count, missingCost: count, ownerAfterShipping: money,
  orders: count, delivered: count, canceled: count, shipments: count, pickups: count,
  pickupCustomers: count, pickupTotal: money, branchShipping: count, inTransit: count, inTransitCod: money,
  awaitingSettlement: count, unpricedShipping: count,
  readyOrders: count, shippingCoupons: money,
  gaps: z.array(z.object({
    kind: z.enum(["item", "shipping", "shipment", "review"]), orderId: z.string(), orderNumber: z.string(),
    itemId: z.string().nullable(), name: z.string().nullable(), pack: z.string().nullable(),
    quantity: money.nullable(), estimate: money.nullable(),
  })),
});

function currentMonth(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    year: "numeric", month: "2-digit", timeZone: "Africa/Cairo",
  }).formatToParts(new Date());
  return `${parts.find((part) => part.type === "year")!.value}-${parts.find((part) => part.type === "month")!.value}`;
}

export async function getOverview(month = currentMonth()) {
  const from = `${month}-01`;
  const end = new Date(`${from}T00:00:00Z`);
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  const to = end.toISOString().slice(0, 10);

  return prisma.$transaction(async (tx) => {
    const finance = await readPaymentTotals({ from, to, receiptPage: 1 }, tx, true);
    const [activity] = await tx.$queryRaw<Record<string, unknown>[]>`
      WITH bounds AS (
        SELECT (${from}::date::timestamp AT TIME ZONE 'Africa/Cairo') AT TIME ZONE 'UTC' AS lo,
          ((${to}::date + 1)::timestamp AT TIME ZONE 'Africa/Cairo') AT TIME ZONE 'UTC' AS hi
      ), sales AS (
        SELECT o.*, EXISTS (SELECT 1 FROM "AuditLog" a WHERE a."entityType" = 'Order' AND a."entityId" = o.id
          AND a.action = 'BRANCH_PICKUP_COLLECTED' AND a.result = 'SUCCESS') AS pickup,
          EXISTS (SELECT 1 FROM "AuditLog" a WHERE a."entityType" = 'Order' AND a."entityId" = o.id
          AND a.action = 'BRANCH_SHIPPING_CREATED' AND a.result = 'SUCCESS') AS branch
        FROM "Order" o, bounds WHERE o."placedAt" >= lo AND o."placedAt" < hi
      ), moving AS (
        SELECT s.* FROM "Shipment" s JOIN "Order" o ON o.id = s."orderId"
        WHERE s.status IN ('PICKED_UP','IN_TRANSIT','OUT_FOR_DELIVERY') AND o.status = 'SHIPPED'
      )
      SELECT count(*)::int AS orders, count(*) FILTER (WHERE pickup)::int AS pickups,
        count(DISTINCT "customerId") FILTER (WHERE pickup)::int AS "pickupCustomers",
        coalesce(sum("grandTotal") FILTER (WHERE pickup),0)::text AS "pickupTotal",
        count(*) FILTER (WHERE branch)::int AS "branchShipping",
        (SELECT count(*)::int FROM "Order", bounds WHERE "deliveredAt" >= lo AND "deliveredAt" < hi AND status='DELIVERED') AS delivered,
        (SELECT count(*)::int FROM "Order", bounds WHERE "canceledAt" >= lo AND "canceledAt" < hi) AS canceled,
        (SELECT count(*)::int FROM "Shipment", bounds WHERE "createdAt" >= lo AND "createdAt" < hi) AS shipments,
        (SELECT count(*)::int FROM moving) AS "inTransit",
        (SELECT coalesce(sum(m."codAmount"),0)::text FROM moving m WHERE m."codSettledAt" IS NULL
          AND EXISTS (SELECT 1 FROM "Payment" p WHERE p."orderId" = m."orderId" AND p.method='COD' AND p.status='PENDING')) AS "inTransitCod",
        (SELECT count(*)::int FROM "Shipment" s WHERE status='DELIVERED' AND "codSettledAt" IS NULL AND "codAmount" IS NOT NULL
          AND "deliveredAt" IS NOT NULL AND EXISTS (SELECT 1 FROM "Payment" p WHERE p."orderId"=s."orderId" AND p.method='COD' AND p.status='PENDING')) AS "awaitingSettlement"
      FROM sales`;
    return overviewSchema.parse({ ...finance, ...activity, month, sharePercent: 15 });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
}
