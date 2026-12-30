BEGIN;
SELECT pg_advisory_xact_lock(hashtext('om-eman:operations'));
ALTER TABLE "ProductPackage" ADD COLUMN IF NOT EXISTS "bundleSlot" integer NOT NULL DEFAULT 1 CHECK ("bundleSlot" IN (1,2));
ALTER TABLE "ProductBundleComponent" ADD COLUMN IF NOT EXISTS "bundleSlot" integer NOT NULL DEFAULT 1 CHECK ("bundleSlot" IN (1,2));
CREATE UNIQUE INDEX IF NOT EXISTS bundle_component_per_size ON "ProductBundleComponent" ("bundleProductId", "componentPackageId", "bundleSlot");
ALTER TABLE "ProductBundleComponent" DROP CONSTRAINT IF EXISTS "ProductBundleComponent_bundleProductId_componentPackageId_key";
DROP INDEX IF EXISTS "ProductBundleComponent_bundleProductId_componentPackageId_key";

CREATE OR REPLACE FUNCTION enforce_bundle_single_package() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE pid text;
BEGIN
  pid := CASE WHEN TG_OP='DELETE' THEN OLD."productId" ELSE NEW."productId" END;
  IF NOT EXISTS (SELECT 1 FROM "Product" WHERE id=pid AND "productType"='PREDEFINED_BUNDLE' FOR UPDATE) THEN
    RETURN COALESCE(NEW,OLD);
  END IF;
  IF TG_OP='DELETE' THEN
    IF NOT EXISTS (SELECT 1 FROM "ProductPackage" WHERE "productId"=pid AND id<>OLD.id) THEN
      RAISE EXCEPTION 'Cannot delete last bundle size' USING ERRCODE='23514';
    END IF;
    RETURN OLD;
  END IF;
  IF EXISTS (SELECT 1 FROM "ProductPackage" WHERE "productId"=pid AND id<>NEW.id AND "bundleSlot"=NEW."bundleSlot") THEN
    RAISE EXCEPTION 'Duplicate bundle size' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END;
$$;

DO $$
DECLARE definition text; original text := 'component."bundleProductId"=p.id';
BEGIN
  definition := pg_get_functiondef('oe_take_order_stock()'::regprocedure);
  IF position('component."bundleSlot"' in definition) = 0 THEN
    IF position(original in definition) = 0 THEN RAISE EXCEPTION 'Unexpected stock function'; END IF;
    EXECUTE replace(definition, original, original || ' AND component."bundleSlot"=pkg."bundleSlot"');
  END IF;
END;
$$;
COMMIT;
