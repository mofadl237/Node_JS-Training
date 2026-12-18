import { env } from "../../config/env.js";
import { prisma } from "../../config/prisma.js";
import type { ITransactionClient } from "../../services/document-number.service.js";
import { paymentSummarySchema, type IPaymentPeriod } from "./schemas/payment-summary.js";

export async function getAdminPaymentSummary({ from, to, receiptPage }: IPaymentPeriod, db: ITransactionClient = prisma) {
  const [summary] = await db.$queryRaw<Record<string, unknown>[]>`
    WITH bounds AS (
      SELECT (${from ?? null}::date::timestamp AT TIME ZONE 'Africa/Cairo') AT TIME ZONE 'UTC' AS start_at,
        ((${to ?? null}::date + 1)::timestamp AT TIME ZONE 'Africa/Cairo') AT TIME ZONE 'UTC' AS end_at
    ), events AS (
      SELECT "orderId", 'ONLINE_TRANSFER' AS method, amount, "confirmedAt" AS received, id
      FROM "Payment" WHERE method = 'ONLINE_TRANSFER' AND status = 'CONFIRMED' AND "confirmedAt" IS NOT NULL
      UNION ALL
      SELECT s."orderId", 'COD', s."codCollected", s."codSettledAt", s.id FROM "Shipment" s
      WHERE s.status = 'DELIVERED' AND s."codSettledAt" IS NOT NULL AND s."codCollected" IS NOT NULL
        AND EXISTS (SELECT 1 FROM "Payment" p WHERE p."orderId" = s."orderId" AND p.method = 'COD' AND p.status = 'CONFIRMED')
    ), counted AS (
      SELECT *, count(*) OVER (PARTITION BY "orderId") AS payments FROM events
    ), received AS (
      SELECT e.*, o."orderNumber", o."shippingTotal", o."taxTotal", o."grandTotal",
        o."incentiveSnapshot"->>'onlinePaymentChannel' AS channel,
        (payments = 1 AND e.amount = o."grandTotal" AND o.status NOT IN ('CANCELED','FAILED_DELIVERY')) AS eligible
      FROM counted e JOIN "Order" o ON o.id = e."orderId" CROSS JOIN bounds
      WHERE (start_at IS NULL OR received >= start_at) AND (end_at IS NULL OR received < end_at)
    ), lines AS (
      SELECT i.*, round(i."unitCostSnapshot" * i.quantity, 4) AS cost,
        i."netSalesSnapshot" - round(i."unitCostSnapshot" * i.quantity, 4) AS profit
      FROM received r JOIN "OrderItem" i ON i."orderId" = r."orderId" WHERE r.eligible
    ), products AS (
      SELECT "skuSnapshot" AS sku, "productNameArSnapshot" AS name, "productNameEnSnapshot" AS "nameEn",
        sum(quantity)::text AS quantity, "unitPrice"::text AS "unitPrice", "listPriceSnapshot"::text AS "listPrice",
        "unitCostSnapshot"::text AS "unitCost", sum("netSalesSnapshot")::text AS sales,
        sum("lineTotal" - "netSalesSnapshot")::text AS discounts, sum(profit) AS profit,
        round(sum(CASE WHEN profit > 0 THEN profit ELSE profit * 0 END) * 0.15, 4) AS partner
      FROM lines GROUP BY "productPackageId", "skuSnapshot", "productNameArSnapshot", "productNameEnSnapshot",
        "unitPrice", "listPriceSnapshot", "unitCostSnapshot", ("netSalesSnapshot" IS NULL)
    ), waiting AS (
      SELECT s."orderId", o."orderNumber", c.name AS carrier, s."codAmount" AS amount,
        (s."deliveredAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Cairo')::date AS delivered
      FROM "Shipment" s JOIN "Order" o ON o.id = s."orderId" JOIN "ShippingCarrier" c ON c.id = s."carrierId"
      WHERE s.status = 'DELIVERED' AND s."codSettledAt" IS NULL AND s."codAmount" IS NOT NULL
        AND s."deliveredAt" IS NOT NULL AND EXISTS (SELECT 1 FROM "Payment" p WHERE p."orderId" = s."orderId"
          AND p.method = 'COD' AND p.status = 'PENDING')
    ), totals AS (
      SELECT coalesce(sum(amount),0)::text AS total, count(*)::int AS "receiptCount",
        coalesce(sum(amount) FILTER (WHERE method = 'COD'),0)::text AS cod,
        coalesce(sum(amount) FILTER (WHERE method = 'ONLINE_TRANSFER'),0)::text AS online,
        coalesce(sum(amount) FILTER (WHERE method = 'ONLINE_TRANSFER' AND channel = 'INSTAPAY'),0)::text AS instapay,
        coalesce(sum(amount) FILTER (WHERE method = 'ONLINE_TRANSFER' AND channel = 'BANK_TRANSFER'),0)::text AS bank,
        coalesce(sum(amount) FILTER (WHERE method = 'ONLINE_TRANSFER' AND channel IN ('VODAFONE_CASH','WALLET')),0)::text AS wallets,
        coalesce(sum(amount) FILTER (WHERE method = 'ONLINE_TRANSFER' AND coalesce(channel,'') NOT IN
          ('INSTAPAY','BANK_TRANSFER','VODAFONE_CASH','WALLET')),0)::text AS unclassified,
        coalesce(sum("shippingTotal") FILTER (WHERE eligible),0)::text AS shipping,
        coalesce(sum("taxTotal") FILTER (WHERE eligible),0)::text AS tax,
        coalesce(sum("grandTotal" - "shippingTotal" - "taxTotal") FILTER (WHERE eligible),0)::text AS sales,
        count(DISTINCT "orderId") FILTER (WHERE NOT eligible OR NOT EXISTS (
          SELECT 1 FROM lines l WHERE l."orderId" = r."orderId") OR EXISTS (
          SELECT 1 FROM lines l WHERE l."orderId" = r."orderId" AND l.profit IS NULL))::int AS incomplete
      FROM received r
    )
    SELECT totals.*,
      (SELECT coalesce(sum(cost),0)::text FROM lines WHERE profit IS NOT NULL) AS cost,
      (SELECT coalesce(sum(profit),0)::text FROM products) AS profit,
      (SELECT coalesce(sum(partner),0)::text FROM products) AS partner,
      (SELECT coalesce(sum(profit - partner),0)::text FROM products) AS owner,
      (SELECT coalesce(sum(amount),0)::text FROM waiting) AS outstanding,
      coalesce((SELECT jsonb_agg(to_jsonb(p) || jsonb_build_object('profit', profit::text, 'partner', partner::text,
        'owner', (profit - partner)::text) ORDER BY name, sku) FROM products p), '[]') AS products,
      coalesce((SELECT jsonb_agg(page) FROM (
        SELECT "orderId", "orderNumber", method, amount::text, to_char(received,'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS at
        FROM received ORDER BY received DESC, id DESC LIMIT 50 OFFSET ${(receiptPage - 1) * 50}
      ) page), '[]') AS receipts,
      coalesce((SELECT jsonb_agg(jsonb_build_object('orderId', "orderId", 'orderNumber', "orderNumber", 'carrier', carrier,
        'amount', amount::text, 'delivered', delivered, 'due', (SELECT delivered + n FROM generate_series(1,7) n
          WHERE extract(isodow FROM delivered + n) NOT IN (5,6) ORDER BY n OFFSET 2 LIMIT 1)) ORDER BY delivered)
        FROM waiting), '[]') AS pending
    FROM totals
  `;
  return paymentSummarySchema.parse({ ...summary, currency: env.DEFAULT_CURRENCY });
}
