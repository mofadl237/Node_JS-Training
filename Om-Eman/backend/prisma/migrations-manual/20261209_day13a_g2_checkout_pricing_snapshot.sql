-- Day 13A G2 — checkout/pricing split snapshot (OWNER-APPROVED 2026-12-09)
-- Scope: add explicit online-payment/coupon/free-shipping snapshot fields to Order.
-- No table drops, no column drops, no index drops, no data rewrite.
-- Safe to run on existing DB; defaults keep existing rows valid.

BEGIN;

ALTER TABLE "Order"
  ADD COLUMN IF NOT EXISTS "originalShippingTotal"         DECIMAL(18,4) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "couponDiscount"                DECIMAL(18,4) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "onlinePaymentProductDiscount"  DECIMAL(18,4) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "onlinePaymentShippingDiscount" DECIMAL(18,4) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "freeShippingDiscount"          DECIMAL(18,4) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "taxableSubtotal"               DECIMAL(18,4) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "totalSavings"                  DECIMAL(18,4) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "pricingConfigVersion"          TEXT,
  ADD COLUMN IF NOT EXISTS "pricingSnapshotAt"             TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "incentiveSnapshot"             JSONB;

COMMIT;
