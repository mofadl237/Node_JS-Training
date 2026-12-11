import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(import.meta.dirname, "..", "..");
const schema = readFileSync(path.join(root, "prisma", "schema.prisma"), "utf8");
const migration = readFileSync(
  path.join(
    root,
    "prisma",
    "migrations-manual",
    "20261209_day13a_g2_checkout_pricing_snapshot.sql",
  ),
  "utf8",
);
const rollback = readFileSync(
  path.join(
    root,
    "prisma",
    "migrations-manual",
    "20261209_day13a_g2_checkout_pricing_snapshot_rollback.sql",
  ),
  "utf8",
);
const orderValidation = readFileSync(
  path.join(root, "src", "modules", "order", "validation.ts"),
  "utf8",
);

const fields = [
  "originalShippingTotal",
  "couponDiscount",
  "onlinePaymentProductDiscount",
  "onlinePaymentShippingDiscount",
  "freeShippingDiscount",
  "taxableSubtotal",
  "totalSavings",
  "pricingConfigVersion",
  "pricingSnapshotAt",
  "incentiveSnapshot",
];

describe("Day 13A G2 schema contract", () => {
  it("declares every approved Order pricing snapshot field", () => {
    for (const field of fields) {
      expect(schema).toContain(field);
    }
  });

  it("migration is additive and idempotent", () => {
    for (const field of fields) {
      expect(migration).toContain(`ADD COLUMN IF NOT EXISTS "${field}"`);
    }
    expect(migration).not.toMatch(/DROP\s+(TABLE|COLUMN)/i);
  });

  it("rollback only drops the G2 fields", () => {
    for (const field of fields) {
      expect(rollback).toContain(`DROP COLUMN IF EXISTS "${field}"`);
    }
    expect(rollback).not.toMatch(/DROP\s+TABLE/i);
  });

  it("generated order PATCH cannot overwrite snapshot fields", () => {
    const updateSchema = orderValidation.slice(
      orderValidation.indexOf("export const updateOrderSchema"),
      orderValidation.indexOf("export const orderIdParamSchema"),
    );
    for (const field of fields) {
      expect(updateSchema).not.toContain(field);
    }
  });
});
