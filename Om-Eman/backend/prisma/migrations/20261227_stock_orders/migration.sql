BEGIN;
SELECT pg_advisory_xact_lock(hashtext('om-eman:operations'));

CREATE OR REPLACE FUNCTION oe_take_order_stock() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  part record;
  rate numeric;
  weight numeric;
  full_cost numeric := 0;
  complete boolean := true;
  tracked boolean := false;
  from_branch boolean := coalesce(current_setting('om_eman.stock_source', true) = 'branch', false);
BEGIN
  IF NEW."productPackageId" IS NULL OR NEW.quantity <= 0 OR
     EXISTS (SELECT 1 FROM "Order" WHERE id=NEW."orderId" AND status='CANCELED') THEN
    RETURN NEW;
  END IF;
  FOR part IN
    WITH parts AS (
      SELECT pkg."productId" AS pid, pkg."sizeValue" AS size, pkg."sizeUnit" AS unit, 1::numeric AS units
      FROM "ProductPackage" pkg JOIN "Product" p ON p.id=pkg."productId"
      WHERE pkg.id=NEW."productPackageId" AND p."productType"='FINISHED'
      UNION ALL
      SELECT sub."productId", sub."sizeValue", sub."sizeUnit", component.quantity
      FROM "ProductPackage" pkg JOIN "Product" p ON p.id=pkg."productId"
      JOIN "ProductBundleComponent" component ON component."bundleProductId"=p.id
      JOIN "ProductPackage" sub ON sub.id=component."componentPackageId"
      WHERE pkg.id=NEW."productPackageId" AND p."productType"='PREDEFINED_BUNDLE'
    )
    SELECT pid, p."nameAr" AS name, bool_and(unit IN ('G','KG')) AS measurable,
      sum(CASE unit WHEN 'G' THEN size*units*0.001 WHEN 'KG' THEN size*units ELSE 0 END) AS kg
    FROM parts JOIN "Product" p ON p.id=pid GROUP BY pid,p."nameAr" ORDER BY pid
  LOOP
    IF NOT part.measurable THEN complete := false; END IF;
    IF part.kg <= 0 THEN CONTINUE; END IF;
    SELECT CASE WHEN from_branch THEN "branchRate" ELSE "mainRate" END INTO rate
    FROM "StockBalance" WHERE "productId"=part.pid FOR UPDATE;
    IF NOT FOUND THEN
      IF from_branch THEN RAISE EXCEPTION 'BRANCH_STOCK_INSUFFICIENT' USING ERRCODE='23514'; END IF;
      complete := false;
      CONTINUE;
    END IF;
    weight := part.kg * NEW.quantity;
    INSERT INTO "StockMovement" (id,"productId","productName",kind,"mainDelta","branchDelta","costPerKg",cost,"orderId")
    VALUES ('order:'||NEW.id||':'||part.pid,part.pid,part.name,'ORDER',
      CASE WHEN from_branch THEN 0 ELSE -weight END, CASE WHEN from_branch THEN -weight ELSE 0 END,
      rate,round(rate*weight,4),NEW."orderId")
    ON CONFLICT (id) DO NOTHING;
    IF FOUND THEN
      IF from_branch THEN
        UPDATE "StockBalance" SET "branchKg"="branchKg"-weight WHERE "productId"=part.pid AND "branchKg">=weight;
        IF NOT FOUND THEN RAISE EXCEPTION 'BRANCH_STOCK_INSUFFICIENT' USING ERRCODE='23514'; END IF;
      ELSE
        UPDATE "StockBalance" SET "mainKg"="mainKg"-weight WHERE "productId"=part.pid;
      END IF;
    END IF;
    tracked := true;
    full_cost := full_cost + part.kg*rate;
  END LOOP;
  IF complete AND tracked AND NEW."unitCostSnapshot" IS NULL THEN
    NEW."unitCostSnapshot" := round(full_cost,4);
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION oe_restore_order_stock() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  sale record;
BEGIN
  FOR sale IN SELECT * FROM "StockMovement" WHERE "orderId"=NEW.id AND kind='ORDER' ORDER BY "productId",id LOOP
    INSERT INTO "StockMovement" (id,"productId","productName",kind,"mainDelta","branchDelta","costPerKg",cost,"orderId")
    VALUES ('cancel:'||sale.id,sale."productId",sale."productName",'CANCEL',-sale."mainDelta",-sale."branchDelta",sale."costPerKg",sale.cost,NEW.id)
    ON CONFLICT (id) DO NOTHING;
    IF FOUND THEN
      IF sale."branchDelta" < 0 THEN
        UPDATE "StockBalance" SET "branchRate"=oe_stock_rate("branchKg","branchRate",-sale."branchDelta",sale."costPerKg"),
          "branchKg"="branchKg"-sale."branchDelta" WHERE "productId"=sale."productId";
      ELSE
        UPDATE "StockBalance" SET "mainRate"=oe_stock_rate("mainKg","mainRate",-sale."mainDelta",sale."costPerKg"),
          "mainKg"="mainKg"-sale."mainDelta" WHERE "productId"=sale."productId";
      END IF;
    END IF;
  END LOOP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS oe_stock_item ON "OrderItem";
CREATE TRIGGER oe_stock_item BEFORE INSERT ON "OrderItem" FOR EACH ROW EXECUTE FUNCTION oe_take_order_stock();
DROP TRIGGER IF EXISTS oe_stock_cancel ON "Order";
CREATE TRIGGER oe_stock_cancel AFTER UPDATE OF status ON "Order" FOR EACH ROW
  WHEN (NEW.status='CANCELED' AND OLD.status IS DISTINCT FROM NEW.status) EXECUTE FUNCTION oe_restore_order_stock();
COMMIT;
