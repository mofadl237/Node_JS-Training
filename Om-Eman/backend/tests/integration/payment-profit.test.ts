import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Client } from "pg";
import { expect, it } from "vitest";
import { preparePayments } from "../../src/deployment/prepare-payments.js";
import { getAdminPaymentSummary } from "../../src/modules/adminViews/payment-summary.js";

const url = process.env.PROFIT_TEST_DATABASE_URL;
it.skipIf(!url)("migrates twice and counts receipts by Cairo date, excluding unpaid COD, missing costs and losses from the share", async () => {
  if (!url) throw new Error("Use a dedicated test database");
  const schema = `profit_test_${randomUUID().replaceAll("-", "")}`;
  const target = new URL(url);
  target.searchParams.set("options", `-csearch_path=${schema}`);
  const connectionString = target.toString();
  const client = new Client({ connectionString });
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  await client.connect();
  try {
    await client.query(`CREATE SCHEMA ${schema}`);
    expect((await client.query("SELECT current_schema() AS name")).rows[0].name).toBe(schema);
    await client.query(`
      CREATE TABLE "ProductPackage" (id text PRIMARY KEY);
      CREATE TABLE "Order" (id text, "orderNumber" text, status text, "grandTotal" numeric, "shippingTotal" numeric,
        "taxTotal" numeric, "incentiveSnapshot" jsonb);
      CREATE TABLE "OrderItem" ("orderId" text, "productPackageId" text, "skuSnapshot" text, "productNameArSnapshot" text,
        "productNameEnSnapshot" text, quantity numeric, "unitPrice" numeric, "lineTotal" numeric);
      CREATE TABLE "Payment" (id text, "orderId" text, method text, status text, amount numeric, "confirmedAt" timestamp);
      CREATE TABLE "Shipment" (id text, "orderId" text, status text, "codAmount" numeric, "codCollected" numeric,
        "codSettledAt" timestamp, "deliveredAt" timestamp, "carrierId" text);
      CREATE TABLE "ShippingCarrier" (id text, name text);
      INSERT INTO "ShippingCarrier" VALUES ('c','carrier');
      INSERT INTO "Order" SELECT id, id, 'DELIVERED', 255, 75, 10, '{}' FROM unnest(ARRAY['a','b','c','d']) id;
      INSERT INTO "Payment" VALUES ('a','a','ONLINE_TRANSFER','CONFIRMED',255,'2026-12-16 22:00'),
        ('b','b','COD','CONFIRMED',255,'2026-12-17'),('c','c','COD','PENDING',255,NULL),
        ('d','d','ONLINE_TRANSFER','CONFIRMED',255,'2026-12-17 22:00');
      INSERT INTO "Shipment" VALUES ('b','b','DELIVERED',255,255,'2026-12-17 21:59','2026-12-10','c'),
        ('c','c','DELIVERED',255,NULL,NULL,'2026-12-17','c');
      INSERT INTO "OrderItem" VALUES ('d','x','X','Product',NULL,2,100,200);
    `);
    await preparePayments(connectionString);
    await preparePayments(connectionString);
    await client.query(`INSERT INTO "OrderItem" VALUES
      ('a','x','X','Product',NULL,2,100,200,60,150,170),
      ('b','y','Y','Loss',NULL,2,100,200,90,120,170),
      ('c','z','Z','Pending',NULL,2,100,200,10,120,170)`);
    const day = await getAdminPaymentSummary({ from: "2026-12-17", to: "2026-12-17", receiptPage: 1 }, db);
    expect(day).toMatchObject({ receiptCount: 2, total: "510", cod: "255", online: "255", outstanding: "255", incomplete: 0 });
    expect(day.pending[0]?.due).toBe("2026-12-22");
    expect(day.products).toHaveLength(2);
    expect(Number(day.profit)).toBe(40);
    expect(Number(day.partner)).toBe(7.5);
    expect(Number(day.owner)).toBe(32.5);
    const all = await getAdminPaymentSummary({ receiptPage: 1 }, db);
    expect(all.incomplete).toBe(1);
    expect(all.partner).toBe(day.partner);
  } finally {
    await db.$disconnect();
    await client.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await client.end();
  }
});
