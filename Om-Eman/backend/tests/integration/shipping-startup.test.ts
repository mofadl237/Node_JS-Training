import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { describe, expect, it } from "vitest";
import { prepareShipping } from "../../src/deployment/prepare-shipping.js";

const testUrl = process.env.SHIPPING_TEST_DATABASE_URL;

describe.skipIf(!testUrl)("Shipping deployment on PostgreSQL", () => {
  it("rolls back failures, serializes concurrent initializations and preserves owner edits", async () => {
    if (!testUrl) throw new Error("A dedicated test URL is required");
    const schema = `shipping_test_${randomUUID().replaceAll("-", "")}`;
    const url = new URL(testUrl);
    url.searchParams.set("options", `-csearch_path=${schema}`);
    const connectionString = url.toString();
    const client = new Client({ connectionString });
    await client.connect();
    try {
      await client.query(`CREATE SCHEMA ${schema}`);
      expect((await client.query("SELECT current_schema() AS name")).rows[0].name).toBe(schema);
      await expect(prepareShipping(connectionString)).rejects.toMatchObject({ code: "42P01" });
      expect((await client.query(`SELECT to_regclass('"Location"') AS name`)).rows[0].name).toBeNull();
      await client.query(`CREATE TABLE "ShippingCarrier" (id text PRIMARY KEY, name text NOT NULL,
        code text NOT NULL UNIQUE, "updatedAt" timestamp NOT NULL)`);
      const results = await Promise.all([prepareShipping(connectionString), prepareShipping(connectionString)]);
      expect(results.map((row) => row.inserted).sort()).toEqual([0, 6108]);
      expect(results.filter((row) => row.baseCreated)).toHaveLength(1);
      expect(results.filter((row) => row.carrierCreated)).toHaveLength(1);
      const counts = await client.query(`SELECT type, count(*)::int AS count FROM "Location" GROUP BY type ORDER BY type`);
      expect(counts.rows.map((row) => row.count)).toEqual([27, 365, 5716]);
      const base = await client.query(`SELECT "baseCost" FROM "ShippingPricingConfig" WHERE "countryCode" = 'EG'`);
      expect(base.rows).toEqual([{ baseCost: "75.0000" }]);
      await client.query(`UPDATE "ShippingPricingConfig" SET "baseCost" = 81, "etaMinDays" = 2, "etaMaxDays" = 5;
        INSERT INTO "GovernorateShippingPrice" (id, "configId", "locationId", "baseCost")
          SELECT 'override-1', id, 'EG01', 99 FROM "ShippingPricingConfig";
        UPDATE "ShippingCarrier" SET name = 'Edited';
        DELETE FROM "Location" WHERE id = 'EG012601'`);
      expect(await prepareShipping(connectionString)).toMatchObject({
        verified: 6108, inserted: 1, baseCreated: false, carrierCreated: false,
      });
      const prices = await client.query(`SELECT b."baseCost" AS base, b."etaMaxDays" AS eta,
        g."baseCost" AS override FROM "ShippingPricingConfig" b JOIN "GovernorateShippingPrice" g ON b.id = g."configId"`);
      expect(prices.rows).toEqual([{ base: "81.0000", eta: 5, override: "99.0000" }]);
      expect((await client.query(`SELECT name FROM "ShippingCarrier"`)).rows).toEqual([{ name: "Edited" }]);
    } finally {
      await client.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
      await client.end();
    }
  });
});
