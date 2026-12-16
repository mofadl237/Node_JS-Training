-- Add category memberships without removing the existing primary-subcategory relationship.
-- Re-running the backfill is safe; the composite primary key prevents duplicate links.
BEGIN;

CREATE TABLE IF NOT EXISTS "ProductCategory" (
  "productId" TEXT NOT NULL,
  "categoryId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ProductCategory_pkey" PRIMARY KEY ("productId", "categoryId"),
  CONSTRAINT "ProductCategory_productId_fkey"
    FOREIGN KEY ("productId") REFERENCES "Product"("id")
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "ProductCategory_categoryId_fkey"
    FOREIGN KEY ("categoryId") REFERENCES "Category"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "ProductCategory_categoryId_productId_idx"
  ON "ProductCategory"("categoryId", "productId");

INSERT INTO "ProductCategory" ("productId", "categoryId")
SELECT p."id", s."categoryId"
FROM "Product" p
JOIN "Subcategory" s ON s."id" = p."primarySubcategoryId"
ON CONFLICT ("productId", "categoryId") DO NOTHING;

COMMIT;
