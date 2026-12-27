import { readFile } from "node:fs/promises";
import { connect } from "./prepare-shipping.js";

export async function preparePayments(url = process.env.DATABASE_URL) {
  if (!url) throw new Error("DATABASE_URL is required for payment setup");
  const sql = await readFile(new URL(
    "../../prisma/migrations/20261218_payment_profit_snapshots/migration.sql", import.meta.url,
  ), "utf8");
  const db = await connect(url);
  try {
    await db.query(sql);
  } finally {
    await db.end();
  }
}
