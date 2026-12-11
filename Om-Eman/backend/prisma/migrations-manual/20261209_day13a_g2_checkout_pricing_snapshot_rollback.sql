-- Rollback for Day 13A G2 (ONLY if owner explicitly requests rollback).
-- WARNING: drops Day 13A snapshot data. Do not run after production data depends on it.

BEGIN;

ALTER TABLE "Order"
  DROP COLUMN IF EXISTS "originalShippingTotal",
  DROP COLUMN IF EXISTS "couponDiscount",
  DROP COLUMN IF EXISTS "onlinePaymentProductDiscount",
  DROP COLUMN IF EXISTS "onlinePaymentShippingDiscount",
  DROP COLUMN IF EXISTS "freeShippingDiscount",
  DROP COLUMN IF EXISTS "taxableSubtotal",
  DROP COLUMN IF EXISTS "totalSavings",
  DROP COLUMN IF EXISTS "pricingConfigVersion",
  DROP COLUMN IF EXISTS "pricingSnapshotAt",
  DROP COLUMN IF EXISTS "incentiveSnapshot";

COMMIT;
