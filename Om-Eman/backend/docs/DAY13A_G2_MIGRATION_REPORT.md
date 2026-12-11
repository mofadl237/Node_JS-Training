# Day 13A — G2 Schema/Migration Report

**Status:** `G2 CLOSED — SCHEMA UPDATED — MANUAL MIGRATION APPLIED TO LOCAL DB — AUTOMATED CHECKS PASSED — G3 NOT OPENED — NO COMMIT`

**Date:** 2026-12-09

**Authority:** Owner approved all G1 recommendations and explicitly authorized the G2 migration and DB writes. Owner also required stopping after G2; G3+ remains unopened.

---

## 1. Scope

G2 was limited to the approved checkout/pricing snapshot schema and its generated module contract:

- Add explicit monetary split columns to `Order`.
- Add optional pricing config/version and incentive JSON snapshot fields.
- Apply additive SQL to the local development database.
- Regenerate modules and Swagger metadata from schema.
- Verify schema, generated contract, migration safety, and existing data.
- Do not implement the calculation engine, quote endpoint, dashboard, or checkout behavior.

No checkout calculation, API, dashboard, live HTTP proof, commit, or push was performed.

---

## 2. Schema Changes

`backend/prisma/schema.prisma` adds these `Order` fields:

| Field | Prisma type | DB type | Default |
| --- | --- | --- | --- |
| `originalShippingTotal` | `Decimal` | `DECIMAL(18,4)` | `0` |
| `couponDiscount` | `Decimal` | `DECIMAL(18,4)` | `0` |
| `onlinePaymentProductDiscount` | `Decimal` | `DECIMAL(18,4)` | `0` |
| `onlinePaymentShippingDiscount` | `Decimal` | `DECIMAL(18,4)` | `0` |
| `freeShippingDiscount` | `Decimal` | `DECIMAL(18,4)` | `0` |
| `taxableSubtotal` | `Decimal` | `DECIMAL(18,4)` | `0` |
| `totalSavings` | `Decimal` | `DECIMAL(18,4)` | `0` |
| `pricingConfigVersion` | `String?` | `TEXT` | `NULL` |
| `pricingSnapshotAt` | `DateTime?` | `TIMESTAMP(3)` | `NULL` |
| `incentiveSnapshot` | `Json?` | `JSONB` | `NULL` |

No relation, enum, model, or existing column was changed. No ERD relation update was required.

Existing rows remain valid: monetary fields default to `0`, which preserves the safe business meaning “no discount recorded”, and optional snapshot fields remain `NULL` until checkout starts writing them.

---

## 3. Migration Strategy and Files

The project has no Prisma migration history and the database is not managed by Prisma Migrate. The configured database also contains manual PostgreSQL objects, including trigram indexes, that `prisma migrate dev` / `prisma db push` would propose dropping.

For that reason G2 used additive manual SQL instead of a destructive Prisma migration.

Files:

- `backend/prisma/migrations-manual/20261209_day13a_g2_checkout_pricing_snapshot.sql`
- `backend/prisma/migrations-manual/20261209_day13a_g2_checkout_pricing_snapshot_rollback.sql`

The forward SQL uses `BEGIN`/`COMMIT`, `ADD COLUMN IF NOT EXISTS`, and has no table drop, column drop, index drop, data rewrite, or destructive statement.

---

## 4. Database Application Evidence

Applied command:

```bash
npx prisma db execute --file prisma/migrations-manual/20261209_day13a_g2_checkout_pricing_snapshot.sql
```

Target database: local PostgreSQL `om_eman`, schema `public`, host `localhost:5432`.

Post-apply verification:

- All ten columns exist with the expected types and defaults.
- Existing `Order` count remained `4`; no orders were deleted or rewritten.
- `npx prisma migrate status` reports no applied migrations and confirms the database is not managed by Prisma Migrate.
- `npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script` showed the intended new `Order` columns plus unrelated `DROP INDEX` statements for manual trigram indexes. The destructive diff was not applied.

---

## 5. Generated Modules

Ran:

```bash
npm run modules:generate
```

Result: generated 41 modules.

Generated Order contract now includes the new fields in:

- `backend/src/modules/order/types.ts`
- `backend/src/modules/order/service.ts`
- `backend/src/modules/order/validation.ts`
- `backend/src/modules/module-metadata.ts`

Swagger derives Order response/create/update fields from `moduleMetadata`, so the new fields are reflected in Swagger metadata without a manual generated-file edit.

`backend/scripts/generate-modules.ts` now locks the new snapshot fields from the generated Order `PATCH` endpoint through `updateLockedFields`: `originalShippingTotal`, `couponDiscount`, `onlinePaymentProductDiscount`, `onlinePaymentShippingDiscount`, `freeShippingDiscount`, `taxableSubtotal`, `totalSavings`, `pricingConfigVersion`, `pricingSnapshotAt`, `incentiveSnapshot`.

Note for a later gate: the generic generated Order `POST` still accepts these fields on create. Checkout must populate them from the authoritative pricing engine, not from client-supplied amounts.

---

## 6. Verification Results

| Check | Result |
| --- | --- |
| `npx prisma validate` | PASS |
| `npx prisma format` / `npm run db:format` | PASS |
| `npx prisma generate` | PASS — Prisma Client v7.10.1 |
| `npm run typecheck` | PASS |
| `npm run modules:generate` | PASS — 41 modules |
| Consecutive generator hash comparison | PASS — idempotent |
| `npx vitest run tests/unit/g2-schema-contract.test.ts` | PASS — 4 tests |
| Targeted unit files | PASS — 4 files / 34 tests |
| `npx vitest run tests/integration/module-filters.test.ts` | PASS — 4 tests |
| Full `npx vitest run --project unit` | Timed out at 120s; not a test failure |

Targeted unit files included the new G2 contract test plus the relevant existing module/order tests. The full unit project command needs a longer timeout if it is rerun.

---

## 7. Schema Sufficiency Evaluation

The existing schema is sufficient for G2 without adding new relations:

- `SystemSetting` stores the validated `ONLINE_PAYMENT_INCENTIVES` JSON and separate free-shipping settings/configuration.
- `Promotion` / `PromotionTarget` remain the source for coupon/promotion eligibility and targets.
- Online-payment incentive dates can live in the validated settings JSON, with optional start/end semantics from the G1 contract.
- No promotion-to-payment-method relation is needed; payment method is evaluated at quote/checkout time.
- No product-level shipping flag is added; product/category/package eligibility is represented by the incentive configuration.
- `Order` now has the approved split snapshots and reason/config snapshot fields.

No missing schema requirement was identified for the approved G1 contract.

---

## 8. Gate Status

- G2 is closed for schema/migration.
- G1 decisions remain the authoritative calculation contract.
- G3 is **not opened**.
- No commit or push was performed.
- Owner acceptance / production readiness is not claimed.

**STOP — G2 CLOSED. AWAITING EXPLICIT OWNER APPROVAL BEFORE G3.**
