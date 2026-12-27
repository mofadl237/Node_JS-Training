BEGIN;

ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "carrierCostEstimate" numeric(18,4)
  CHECK ("carrierCostEstimate" IS NULL OR "carrierCostEstimate" >= 0);

-- Only reconstruct sales when every original line and the order header agree.
-- A targeted online discount on a mixed basket cannot be allocated from today's settings.
WITH original AS (
  SELECT o.id, o.subtotal, o."grandTotal" - o."shippingTotal" - o."taxTotal" AS net
  FROM "Order" o JOIN "OrderItem" i ON i."orderId"=o.id
  WHERE o.subtotal >= 0 AND o."discountTotal" BETWEEN 0 AND o.subtotal
    AND o.subtotal - o."discountTotal" = o."grandTotal" - o."shippingTotal" - o."taxTotal"
  GROUP BY o.id
  HAVING count(i."netSalesSnapshot")=0 AND sum(i."lineTotal")=o.subtotal AND min(i."lineTotal")>=0
    AND (count(*)=1 OR o."discountTotal"=0 OR o."discountTotal"=o.subtotal
         OR (o."onlinePaymentProductDiscount"=0 AND o."couponDiscount"=o."discountTotal"))
), cumulative AS (
  SELECT i.id,i."orderId",i."lineTotal",o.net,o.subtotal,
    sum(i."lineTotal") OVER (PARTITION BY i."orderId" ORDER BY i."createdAt",i.id ROWS UNBOUNDED PRECEDING) AS running
  FROM original o JOIN "OrderItem" i ON i."orderId"=o.id
), amounts AS (
  SELECT id, CASE WHEN subtotal=0 THEN 0 ELSE
    round(net*running/subtotal,4) - round(net*(running-"lineTotal")/subtotal,4) END AS value
  FROM cumulative
)
UPDATE "OrderItem" i SET "netSalesSnapshot"=a.value
FROM amounts a WHERE i.id=a.id AND i."netSalesSnapshot" IS NULL;

-- A current catalogue cost is historical evidence only if the SKU was unchanged since before the sale.
UPDATE "OrderItem" i SET "unitCostSnapshot"=p."costPrice"
FROM "ProductPackage" p, "Order" o
WHERE i."orderId"=o.id AND i."productPackageId"=p.id AND i."skuSnapshot"=p.sku
  AND i."unitCostSnapshot" IS NULL AND p."costPrice" IS NOT NULL
  AND p."createdAt" <= o."placedAt" AND p."updatedAt" <= o."placedAt";

COMMIT;
