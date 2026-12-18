BEGIN;
SELECT pg_advisory_xact_lock(hashtext('om-eman:payment-profit-v1'));

ALTER TABLE "ProductPackage"
  ADD COLUMN IF NOT EXISTS "costPrice" DECIMAL(18,4) CHECK ("costPrice" >= 0);
ALTER TABLE "OrderItem"
  ADD COLUMN IF NOT EXISTS "unitCostSnapshot" DECIMAL(18,4) CHECK ("unitCostSnapshot" >= 0),
  ADD COLUMN IF NOT EXISTS "listPriceSnapshot" DECIMAL(18,4),
  ADD COLUMN IF NOT EXISTS "netSalesSnapshot" DECIMAL(18,4);

CREATE INDEX IF NOT EXISTS "Payment_online_confirmedAt_idx" ON "Payment" ("confirmedAt", "orderId")
  WHERE method = 'ONLINE_TRANSFER' AND status = 'CONFIRMED';
CREATE INDEX IF NOT EXISTS "Shipment_cod_receipts_idx" ON "Shipment" ("codSettledAt", "orderId")
  WHERE status = 'DELIVERED' AND "codAmount" IS NOT NULL;
COMMIT;
