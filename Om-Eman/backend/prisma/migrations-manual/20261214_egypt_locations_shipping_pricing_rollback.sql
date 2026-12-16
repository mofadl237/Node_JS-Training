-- Rollback for 20261214_egypt_locations_shipping_pricing.sql
-- Destructive: only run when you intentionally want to remove location data.

BEGIN;

DROP TABLE IF EXISTS "GovernorateShippingPrice";
DROP TABLE IF EXISTS "ShippingPricingConfig";
DROP TABLE IF EXISTS "Location";
DROP TABLE IF EXISTS "LocationDataset";

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ELocationType') THEN
    DROP TYPE "ELocationType";
  END IF;
END
$$;

COMMIT;
