BEGIN;

ALTER TABLE "OrderStatusHistory"
  ADD COLUMN IF NOT EXISTS "approverName" TEXT,
  ADD COLUMN IF NOT EXISTS "approverRole" "EEmployeeRole";
ALTER TABLE "Invoice"
  ADD COLUMN IF NOT EXISTS "approverName" TEXT,
  ADD COLUMN IF NOT EXISTS "approverRole" "EEmployeeRole";

CREATE OR REPLACE FUNCTION oe_capture_order_approval() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  SELECT e."fullName", e.role INTO NEW."approverName", NEW."approverRole"
  FROM "Employee" e WHERE e.id=NEW."changedByEmployeeId";
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS oe_order_approval ON "OrderStatusHistory";
CREATE TRIGGER oe_order_approval BEFORE INSERT ON "OrderStatusHistory" FOR EACH ROW
  WHEN (NEW."toStatus"='CONFIRMED' OR (NEW."fromStatus" IS NULL AND NEW."toStatus"='DELIVERED'))
  EXECUTE FUNCTION oe_capture_order_approval();

CREATE OR REPLACE FUNCTION oe_order_approver(order_id text)
RETURNS TABLE (name text, employee_role "EEmployeeRole") LANGUAGE sql STABLE AS $$
  SELECT coalesce(h."approverName",e."fullName"), coalesce(h."approverRole",e.role)
  FROM "OrderStatusHistory" h LEFT JOIN "Employee" e ON e.id=h."changedByEmployeeId"
  WHERE h."orderId"=order_id AND (h."toStatus"='CONFIRMED' OR (h."fromStatus" IS NULL AND h."toStatus"='DELIVERED'))
  ORDER BY (h."toStatus"='CONFIRMED') DESC,h."createdAt" DESC,h.id DESC LIMIT 1
$$;

CREATE OR REPLACE FUNCTION oe_capture_invoice_approval() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  SELECT name,employee_role INTO NEW."approverName", NEW."approverRole" FROM oe_order_approver(NEW."orderId");
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS oe_invoice_approval ON "Invoice";
CREATE TRIGGER oe_invoice_approval BEFORE INSERT ON "Invoice" FOR EACH ROW EXECUTE FUNCTION oe_capture_invoice_approval();

UPDATE "Invoice" i SET ("approverName","approverRole") =
  (SELECT name,employee_role FROM oe_order_approver(i."orderId"))
WHERE i."approverName" IS NULL AND EXISTS (SELECT 1 FROM oe_order_approver(i."orderId") WHERE name IS NOT NULL);

COMMIT;
