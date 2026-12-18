import "dotenv/config";
import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { Client } from "pg";
import { readLocationSource } from "../modules/locations/source.js";
import { seedShipping } from "./seed-shipping.js";

const migration = new URL(
  "../../prisma/migrations-manual/20261214_egypt_locations_shipping_pricing.sql", import.meta.url,
);

export async function connect(connectionString: string): Promise<Client> {
  for (let attempt = 1; ; attempt++) {
    const db = new Client({ connectionString, connectionTimeoutMillis: 5000 });
    try {
      await db.connect();
      return db;
    } catch (error) {
      await db.end().catch(() => undefined);
      if (attempt >= 10) throw error;
      await delay(2000);
    }
  }
}

export async function prepareShipping(url = process.env.DATABASE_URL) {
  if (!url) throw new Error("DATABASE_URL is required for shipping setup");
  const source = await readLocationSource();
  const sql = await readFile(migration, "utf8");
  const body = sql.match(/^BEGIN;\s*([\s\S]+)\s*COMMIT;\s*$/m)?.[1];
  if (!body) throw new Error("Invalid shipping migration boundaries");
  const db = await connect(url);
  try {
    await db.query("BEGIN");
    await db.query("SET LOCAL statement_timeout = '120s'");
    await db.query("SELECT pg_advisory_xact_lock(hashtext('om-eman:egypt-shipping'))");
    await db.query(body);
    const result = await seedShipping(db, source);
    await db.query("COMMIT");
    return result;
  } catch (error) {
    await db.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    await db.end();
  }
}
