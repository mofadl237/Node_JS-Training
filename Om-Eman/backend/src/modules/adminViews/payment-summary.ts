import { env } from "../../config/env.js";
import { prisma } from "../../config/prisma.js";
import type { ITransactionClient } from "../../services/document-number.service.js";
import { paymentSummarySchema, type IPaymentPeriod } from "./schemas/payment-summary.js";

export async function getAdminPaymentSummary({ from, to, receiptPage }: IPaymentPeriod, db: ITransactionClient = prisma) {
  return paymentSummarySchema.parse(await readPaymentTotals({ from, to, receiptPage }, db, false));
}

export async function readPaymentTotals({ from, to, receiptPage }: IPaymentPeriod, db: ITransactionClient, overview: boolean) {
  const [summary] = await db.$queryRaw<Record<string, unknown>[]>`
    WITH bounds AS (
      SELECT (${from ?? null}::date::timestamp AT TIME ZONE 'Africa/Cairo') AT TIME ZONE 'UTC' AS start_at,
        ((${to ?? null}::date + 1)::timestamp AT TIME ZONE 'Africa/Cairo') AT TIME ZONE 'UTC' AS end_at
    ), movements AS (
      SELECT m.* FROM "StockMovement" m CROSS JOIN bounds
      WHERE (start_at IS NULL OR m."createdAt" >= start_at) AND (end_at IS NULL OR m."createdAt" < end_at)
        AND kind IN ('BUY','SELL','TRANSFER_SALE')
    ), external_sales AS (
      SELECT m.*, 'bulk:'||m.id AS ref, abs("mainDelta"+"branchDelta") AS kg FROM movements m
      WHERE kind IN ('SELL','TRANSFER_SALE')
    ), expense_months AS (
      SELECT date_trunc('month', "spentOn"::timestamp) AS month, sum(amount) AS expenses FROM "OperatingExpense"
      WHERE "voidedAt" IS NULL AND (${from ?? null}::date IS NULL OR "spentOn" >= ${from ?? null}::date)
        AND (${to ?? null}::date IS NULL OR "spentOn" <= ${to ?? null}::date)
      GROUP BY 1
    ), events AS (
      SELECT "orderId", 'ONLINE_TRANSFER' AS method, amount, "confirmedAt" AS received, id
      FROM "Payment" WHERE method = 'ONLINE_TRANSFER' AND status = 'CONFIRMED' AND "confirmedAt" IS NOT NULL
      UNION ALL
      SELECT p."orderId", 'PICKUP', p.amount, p."confirmedAt", p.id FROM "Payment" p
      WHERE p.method = 'COD' AND p.status = 'CONFIRMED' AND p."confirmedAt" IS NOT NULL
        AND EXISTS (SELECT 1 FROM "AuditLog" a WHERE a."entityType" = 'Order' AND a."entityId" = p."orderId"
          AND a.action = 'BRANCH_PICKUP_COLLECTED' AND a.result = 'SUCCESS')
      UNION ALL
      SELECT s."orderId", 'COD', s."codCollected", s."codSettledAt", s.id FROM "Shipment" s
      WHERE s.status = 'DELIVERED' AND s."codSettledAt" IS NOT NULL AND s."codCollected" IS NOT NULL
        AND EXISTS (SELECT 1 FROM "Payment" p WHERE p."orderId" = s."orderId" AND p.method = 'COD' AND p.status = 'CONFIRMED')
    ), counted AS (
      SELECT *, count(*) OVER (PARTITION BY "orderId") AS payments FROM events
    ), received AS (
      SELECT e.*, o."orderNumber", o."shippingTotal", o."taxTotal", o."grandTotal", o.subtotal, o."couponDiscount", o."discountTotal",
        o."incentiveSnapshot"->>'onlinePaymentChannel' AS channel,
        (payments = 1 AND e.amount = o."grandTotal" AND o.status NOT IN ('CANCELED','FAILED_DELIVERY')) AS eligible
      FROM counted e JOIN "Order" o ON o.id = e."orderId" CROSS JOIN bounds
      WHERE (start_at IS NULL OR received >= start_at) AND (end_at IS NULL OR received < end_at)
      UNION ALL
      SELECT ref,'BULK',proceeds,"createdAt",id,1,"productName",0,0,proceeds,proceeds,0,0,NULL,true FROM external_sales
    ), lines AS (
      SELECT i."orderId", i."productPackageId", i."skuSnapshot", i."productNameArSnapshot", i."productNameEnSnapshot",
        i.quantity,i."unitPrice",i."listPriceSnapshot",i."unitCostSnapshot",i."netSalesSnapshot",i."lineTotal",
        round(i."unitCostSnapshot" * i.quantity, 4) AS cost,
        i."netSalesSnapshot" - round(i."unitCostSnapshot" * i.quantity, 4) AS profit
      FROM received r JOIN "OrderItem" i ON i."orderId" = r."orderId" WHERE r.eligible
      UNION ALL
      SELECT ref,'bulk:'||"productId",'kg · '||left(id,8),"productName",NULL,round(kg,4),round(proceeds/kg,4),NULL,
        round("costPerKg",4),proceeds,proceeds,cost,proceeds-cost FROM external_sales
    ), reconciled AS (
      SELECT "orderId", sum("netSalesSnapshot") AS net, bool_and(profit IS NOT NULL) AS complete
      FROM lines GROUP BY "orderId"
    ), checked AS (
      SELECT r.*, (r.eligible AND c.net = r."grandTotal" - r."shippingTotal" - r."taxTotal"
        AND c.complete) IS TRUE AS ready
      FROM received r LEFT JOIN reconciled c ON c."orderId"=r."orderId"
    ), booked AS (
      SELECT l.*, date_trunc('month', c.received AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Cairo') AS month
      FROM lines l JOIN checked c USING ("orderId") WHERE c.ready
    ), months AS (
      SELECT month, coalesce(cost,0) AS cost, coalesce(profit,0) AS profit, coalesce(expenses,0) AS expenses
      FROM (SELECT month, sum(cost) AS cost, sum(profit) AS profit FROM booked GROUP BY month) sales_by_month
      FULL JOIN expense_months USING (month)
    ), booked_totals AS (
      SELECT coalesce(sum(cost),0) AS cost, coalesce(sum(profit),0) AS profit,
        coalesce(sum(expenses),0) AS expenses, coalesce(sum(profit-expenses),0) AS net,
        coalesce(sum(round(greatest(profit-expenses,0)*0.15,4)),0) AS partner FROM months
    ), products AS (
      SELECT "skuSnapshot" AS sku, "productNameArSnapshot" AS name, "productNameEnSnapshot" AS "nameEn",
        sum(quantity)::text AS quantity, "unitPrice"::text AS "unitPrice", "listPriceSnapshot"::text AS "listPrice",
        "unitCostSnapshot"::text AS "unitCost", sum("netSalesSnapshot")::text AS sales,
        sum("lineTotal" - "netSalesSnapshot")::text AS discounts, sum(profit)::text AS profit
      FROM lines GROUP BY "productPackageId", "skuSnapshot", "productNameArSnapshot", "productNameEnSnapshot",
        "unitPrice", "listPriceSnapshot", "unitCostSnapshot", ("netSalesSnapshot" IS NULL)
    ), waiting AS (
      SELECT s."orderId", o."orderNumber", c.name AS carrier, s."codAmount" AS amount,
        (s."deliveredAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Cairo')::date AS delivered
      FROM "Shipment" s JOIN "Order" o ON o.id = s."orderId" JOIN "ShippingCarrier" c ON c.id = s."carrierId"
      WHERE s.status = 'DELIVERED' AND s."codSettledAt" IS NULL AND s."codAmount" IS NOT NULL
        AND s."deliveredAt" IS NOT NULL AND EXISTS (SELECT 1 FROM "Payment" p WHERE p."orderId" = s."orderId"
          AND p.method = 'COD' AND p.status = 'PENDING')
    ), pending_shipping AS (
      SELECT r."orderId", r."orderNumber", o."carrierCostEstimate" AS estimate
      FROM received r JOIN "Order" o ON o.id=r."orderId"
      WHERE r.eligible AND r.method='ONLINE_TRANSFER' AND NOT EXISTS (
        SELECT 1 FROM "Shipment" s WHERE s."orderId"=r."orderId" AND s.status <> 'CANCELED')
    ), freight AS (
      SELECT coalesce(sum(coalesce(s."actualCost", s."expectedCost")),0) +
        (SELECT coalesce(sum(estimate),0) FROM pending_shipping) AS expense,
        (count(*) FILTER (WHERE s."actualCost" IS NULL AND s."expectedCost" IS NOT NULL) +
          (SELECT count(estimate) FROM pending_shipping))::int AS estimates,
        count(*) FILTER (WHERE s."actualCost" IS NULL AND s."expectedCost" IS NULL)::int AS "missingCost"
      FROM received r JOIN "Shipment" s ON s."orderId" = r."orderId"
      WHERE r.eligible AND s.status <> 'CANCELED'
    ), totals AS (
      SELECT coalesce(sum(amount),0)::text AS total, count(*)::int AS "receiptCount",
        coalesce(sum(subtotal) FILTER (WHERE eligible),0)::text AS gross,
        coalesce(sum("couponDiscount") FILTER (WHERE eligible),0)::text AS coupons,
        coalesce(sum("discountTotal") FILTER (WHERE eligible),0)::text AS discounts,
        coalesce(sum(amount) FILTER (WHERE method IN ('COD','PICKUP','BULK')),0)::text AS cod,
        coalesce(sum(amount) FILTER (WHERE method = 'ONLINE_TRANSFER'),0)::text AS online,
        coalesce(sum(amount) FILTER (WHERE method = 'ONLINE_TRANSFER' AND channel = 'INSTAPAY'),0)::text AS instapay,
        coalesce(sum(amount) FILTER (WHERE method = 'ONLINE_TRANSFER' AND channel = 'BANK_TRANSFER'),0)::text AS bank,
        coalesce(sum(amount) FILTER (WHERE method = 'ONLINE_TRANSFER' AND channel IN ('VODAFONE_CASH','WALLET')),0)::text AS wallets,
        coalesce(sum(amount) FILTER (WHERE method = 'ONLINE_TRANSFER' AND coalesce(channel,'') NOT IN
          ('INSTAPAY','BANK_TRANSFER','VODAFONE_CASH','WALLET')),0)::text AS unclassified,
        coalesce(sum("shippingTotal") FILTER (WHERE eligible),0)::text AS shipping,
        coalesce(sum("taxTotal") FILTER (WHERE eligible),0)::text AS tax,
        coalesce(sum("grandTotal" - "shippingTotal" - "taxTotal") FILTER (WHERE eligible),0)::text AS sales,
        count(DISTINCT "orderId") FILTER (WHERE NOT ready)::int AS incomplete,
        count(*) FILTER (WHERE ready)::int AS "readyOrders"
      FROM checked
    )
    SELECT totals.*,
      (SELECT count(*)::int FROM pending_shipping WHERE estimate IS NULL) AS "unpricedShipping",
      (SELECT coalesce(sum("shippingCouponDiscount"),0)::text FROM received r JOIN "Order" o ON o.id=r."orderId" WHERE r.eligible) AS "shippingCoupons",
      CASE WHEN ${overview} THEN coalesce((SELECT jsonb_agg(x ORDER BY x."orderNumber", x.kind) FROM (
        SELECT c."orderId", c."orderNumber", 'item' AS kind, i.id AS "itemId", i."productNameArSnapshot" AS name,
          i."packageNameArSnapshot" AS pack, i.quantity::text AS quantity, NULL::text AS estimate
        FROM checked c JOIN "OrderItem" i ON i."orderId"=c."orderId" WHERE c.eligible AND i."unitCostSnapshot" IS NULL
        UNION ALL
        SELECT "orderId", "orderNumber", 'shipping', NULL,NULL,NULL,NULL,estimate::text FROM pending_shipping
        UNION ALL
        SELECT DISTINCT c."orderId", c."orderNumber", 'shipment', NULL,NULL,NULL,NULL,NULL
        FROM checked c JOIN "Shipment" s ON s."orderId"=c."orderId" WHERE c.eligible AND s.status<>'CANCELED'
          AND s."expectedCost" IS NULL AND s."actualCost" IS NULL
        UNION ALL
        SELECT DISTINCT c."orderId",c."orderNumber",'review',NULL,NULL,NULL,NULL,NULL FROM checked c
        LEFT JOIN reconciled r ON r."orderId"=c."orderId" WHERE NOT c.eligible OR r.net IS DISTINCT FROM
          (c."grandTotal" - c."shippingTotal" - c."taxTotal") OR EXISTS (
          SELECT 1 FROM lines l WHERE l."orderId"=c."orderId" AND l."netSalesSnapshot" IS NULL)
      ) x),'[]') ELSE '[]'::jsonb END AS gaps,
      b.expenses::text AS expenses, b.net::text AS "afterExpenses",
      (SELECT coalesce(sum(cost),0)::text FROM movements WHERE kind='BUY') AS purchases,
      (SELECT coalesce(sum(proceeds),0)::text FROM external_sales) AS "externalSales",
      (SELECT coalesce(sum(proceeds-cost),0)::text FROM external_sales) AS "externalProfit",
      (totals.shipping::numeric - freight.expense + b.net - b.partner)::text AS "netOwner",
      freight.expense::text AS "freightCost", freight.estimates, freight."missingCost",
      b.cost::text AS cost, b.profit::text AS profit, b.partner::text AS partner, (b.net-b.partner)::text AS owner,
      (SELECT coalesce(sum(amount),0)::text FROM waiting) AS outstanding,
      CASE WHEN ${overview} THEN '[]'::jsonb ELSE coalesce((SELECT jsonb_agg(p ORDER BY name, sku) FROM products p), '[]') END AS products,
      CASE WHEN ${overview} THEN '[]'::jsonb ELSE coalesce((SELECT jsonb_agg(page) FROM (
        SELECT "orderId", "orderNumber", method, amount::text, to_char(received,'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS at
        FROM received ORDER BY received DESC, id DESC LIMIT 50 OFFSET ${(receiptPage - 1) * 50}
      ) page), '[]') END AS receipts,
      CASE WHEN ${overview} THEN '[]'::jsonb ELSE coalesce((SELECT jsonb_agg(jsonb_build_object('orderId', "orderId", 'orderNumber', "orderNumber", 'carrier', carrier,
        'amount', amount::text, 'delivered', delivered, 'due', (SELECT delivered + n FROM generate_series(1,7) n
          WHERE extract(isodow FROM delivered + n) NOT IN (5,6) ORDER BY n OFFSET 2 LIMIT 1)) ORDER BY delivered)
        FROM waiting), '[]') END AS pending
    FROM totals CROSS JOIN freight CROSS JOIN booked_totals b
  `;
  return { ...summary, currency: env.DEFAULT_CURRENCY };
}
