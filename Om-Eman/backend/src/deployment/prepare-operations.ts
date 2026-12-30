import "dotenv/config";
import { readFile } from "node:fs/promises";
import { connect } from "./prepare-shipping.js";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required for operations setup");
const db = await connect(url);
try {
  for (const folder of ["20261227_operations", "20261227_stock_orders", "20261228_invoice_approval", "20261229_order_gifts_campaigns",
    "20261231_reconcile_order_costs", "20270101_shipping_coupons", "20270102_newsletter_confirmation", "20270103_bundle_sizes"]) {
    const sql = await readFile(new URL(`../../prisma/migrations/${folder}/migration.sql`, import.meta.url), "utf8");
    if (folder === "20270102_newsletter_confirmation") {
      await db.query("BEGIN");
      try {
        await db.query("SELECT pg_advisory_xact_lock(hashtext('om-eman:operations'))");
        const table = await db.query(`SELECT to_regclass('"NewsletterConfirmation"') IS NOT NULL AS present`);
        if (!table.rows[0]?.present) await db.query(sql);
        await db.query("COMMIT");
      } catch (error) {
        await db.query("ROLLBACK");
        throw error;
      }
      continue;
    }
    await db.query(sql);
  }
} finally {
  await db.end();
}
