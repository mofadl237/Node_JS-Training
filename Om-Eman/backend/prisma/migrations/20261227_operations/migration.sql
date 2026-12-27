BEGIN;
SELECT pg_advisory_xact_lock(hashtext('om-eman:operations'));

CREATE TABLE IF NOT EXISTS "OperatingExpense" (
  id text PRIMARY KEY, category text NOT NULL, label text, amount numeric(18,4) NOT NULL CHECK (amount > 0),
  "spentOn" date NOT NULL, note text, "employeeId" text NOT NULL,
  "createdAt" timestamp(3) NOT NULL DEFAULT (now() AT TIME ZONE 'UTC'), "voidedAt" timestamp(3), "voidedBy" text
);
CREATE INDEX IF NOT EXISTS "OperatingExpense_spentOn_category_idx" ON "OperatingExpense" ("spentOn",category);

CREATE TABLE IF NOT EXISTS "StockBalance" (
  "productId" text PRIMARY KEY, "mainKg" numeric(26,15) NOT NULL DEFAULT 0,
  "branchKg" numeric(26,15) NOT NULL DEFAULT 0 CHECK ("branchKg" >= 0),
  "mainRate" numeric(24,10) NOT NULL DEFAULT 0 CHECK ("mainRate" >= 0),
  "branchRate" numeric(24,10) NOT NULL DEFAULT 0 CHECK ("branchRate" >= 0),
  "startedAt" timestamp(3) NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')
);
CREATE TABLE IF NOT EXISTS "StockMovement" (
  id text PRIMARY KEY, "productId" text NOT NULL, "productName" text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('BUY','TRANSFER','SELL','TRANSFER_SALE','ORDER','CANCEL')),
  "mainDelta" numeric(26,15) NOT NULL, "branchDelta" numeric(26,15) NOT NULL,
  "costPerKg" numeric(24,10) NOT NULL CHECK ("costPerKg" >= 0), cost numeric(24,4) NOT NULL CHECK (cost >= 0),
  proceeds numeric(24,4) NOT NULL DEFAULT 0 CHECK (proceeds >= 0), "orderId" text, "employeeId" text, note text,
  "createdAt" timestamp(3) NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')
);
CREATE INDEX IF NOT EXISTS "StockMovement_productId_createdAt_idx" ON "StockMovement" ("productId", "createdAt");
CREATE INDEX IF NOT EXISTS "StockMovement_kind_createdAt_idx" ON "StockMovement" (kind, "createdAt");
CREATE INDEX IF NOT EXISTS "StockMovement_orderId_idx" ON "StockMovement" ("orderId");

CREATE OR REPLACE FUNCTION oe_stock_rate(balance numeric, old_rate numeric, units numeric, rate numeric)
RETURNS numeric LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE WHEN balance <= 0 THEN rate ELSE round((balance*old_rate + units*rate)/(balance+units),10) END
$$;
COMMIT;
