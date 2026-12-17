-- Egypt administrative locations + governorate shipping pricing (2026-12-14)
-- Scope: additive only. Existing carriers, tariffs, orders and settings are untouched.
-- The JSON under backend/data is the seed source; this migration creates storage only.
-- Safe to run once on an existing DB. No fallback/zero price is inserted.

BEGIN;

DO $$
BEGIN
  IF to_regtype('"ELocationType"') IS NULL THEN
    CREATE TYPE "ELocationType" AS ENUM ('GOVERNORATE', 'DISTRICT', 'SHIYAKHA');
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS "LocationDataset" (
  "id"              TEXT        NOT NULL,
  "key"             TEXT        NOT NULL,
  "name"            TEXT        NOT NULL,
  "sourceName"      TEXT        NOT NULL,
  "sourceUrl"       TEXT        NOT NULL,
  "license"         TEXT        NOT NULL,
  "licenseUrl"      TEXT        NOT NULL,
  "sourceUpdatedAt" TIMESTAMP(3) NOT NULL,
  "counts"          JSONB       NOT NULL,
  "isActive"        BOOLEAN     NOT NULL DEFAULT false,
  "createdAt"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "LocationDataset_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "LocationDataset_key_key" ON "LocationDataset"("key");

CREATE TABLE IF NOT EXISTS "Location" (
  "id"         TEXT          NOT NULL,
  "datasetId"  TEXT          NOT NULL,
  "externalId" TEXT          NOT NULL,
  "parentId"   TEXT,
  "type"       "ELocationType" NOT NULL,
  "nameAr"     TEXT          NOT NULL,
  "nameEn"     TEXT          NOT NULL,
  "slug"       TEXT,
  "isActive"   BOOLEAN       NOT NULL DEFAULT true,
  "createdAt"  TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"  TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Location_datasetId_externalId_key" ON "Location"("datasetId", "externalId");
CREATE INDEX IF NOT EXISTS "Location_datasetId_type_parentId_idx" ON "Location"("datasetId", "type", "parentId");
CREATE INDEX IF NOT EXISTS "Location_datasetId_type_nameEn_idx" ON "Location"("datasetId", "type", "nameEn");
CREATE INDEX IF NOT EXISTS "Location_datasetId_type_nameAr_idx" ON "Location"("datasetId", "type", "nameAr");
CREATE INDEX IF NOT EXISTS "Location_parentId_idx" ON "Location"("parentId");

CREATE TABLE IF NOT EXISTS "ShippingPricingConfig" (
  "id"          TEXT          NOT NULL,
  "datasetId"   TEXT          NOT NULL,
  "countryCode" TEXT          NOT NULL DEFAULT 'EG',
  "baseCost"    DECIMAL(18,4) NOT NULL,
  "etaMinDays"  INTEGER,
  "etaMaxDays"  INTEGER,
  "isActive"    BOOLEAN       NOT NULL DEFAULT true,
  "notes"       TEXT,
  "createdAt"   TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"   TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ShippingPricingConfig_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "ShippingPricingConfig_countryCode_key" ON "ShippingPricingConfig"("countryCode");
CREATE INDEX IF NOT EXISTS "ShippingPricingConfig_countryCode_isActive_idx" ON "ShippingPricingConfig"("countryCode", "isActive");

CREATE TABLE IF NOT EXISTS "GovernorateShippingPrice" (
  "id"         TEXT          NOT NULL,
  "configId"   TEXT          NOT NULL,
  "locationId" TEXT          NOT NULL,
  "baseCost"   DECIMAL(18,4) NOT NULL,
  "etaMinDays" INTEGER,
  "etaMaxDays" INTEGER,
  "isActive"   BOOLEAN       NOT NULL DEFAULT true,
  "createdAt"  TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"  TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "GovernorateShippingPrice_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "GovernorateShippingPrice_configId_locationId_key" ON "GovernorateShippingPrice"("configId", "locationId");
CREATE INDEX IF NOT EXISTS "GovernorateShippingPrice_configId_isActive_idx" ON "GovernorateShippingPrice"("configId", "isActive");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = '"Location"'::regclass AND conname = 'Location_datasetId_fkey') THEN
    ALTER TABLE "Location"
      ADD CONSTRAINT "Location_datasetId_fkey"
      FOREIGN KEY ("datasetId") REFERENCES "LocationDataset"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = '"Location"'::regclass AND conname = 'Location_parentId_fkey') THEN
    ALTER TABLE "Location"
      ADD CONSTRAINT "Location_parentId_fkey"
      FOREIGN KEY ("parentId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = '"ShippingPricingConfig"'::regclass AND conname = 'ShippingPricingConfig_datasetId_fkey') THEN
    ALTER TABLE "ShippingPricingConfig"
      ADD CONSTRAINT "ShippingPricingConfig_datasetId_fkey"
      FOREIGN KEY ("datasetId") REFERENCES "LocationDataset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = '"GovernorateShippingPrice"'::regclass AND conname = 'GovernorateShippingPrice_configId_fkey') THEN
    ALTER TABLE "GovernorateShippingPrice"
      ADD CONSTRAINT "GovernorateShippingPrice_configId_fkey"
      FOREIGN KEY ("configId") REFERENCES "ShippingPricingConfig"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = '"GovernorateShippingPrice"'::regclass AND conname = 'GovernorateShippingPrice_locationId_fkey') THEN
    ALTER TABLE "GovernorateShippingPrice"
      ADD CONSTRAINT "GovernorateShippingPrice_locationId_fkey"
      FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END
$$;

DO $$
DECLARE col RECORD;
BEGIN
  FOR col IN SELECT attrelid::regclass AS relation, attname FROM pg_attribute
    WHERE attrelid IN ('"ShippingPricingConfig"'::regclass, '"GovernorateShippingPrice"'::regclass)
      AND attname IN ('etaMinDays', 'etaMaxDays') AND attnotnull
  LOOP
    EXECUTE format('ALTER TABLE %s ALTER COLUMN %I DROP NOT NULL', col.relation, col.attname);
  END LOOP;
END
$$;

COMMIT;
