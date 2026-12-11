# G7 — LIVE API PROOF (Day 13)

- **Status:** COMPLETE — 104 PASS / 0 FAIL / 0 BLOCKED / 0 NOT TESTED in the API matrix.
- **Executed:** 2026-12-08T13:00:12.474Z.
- **Scope:** G7 only, against a positively verified dedicated TEST database; no production DB/credentials.
- **Result:** `PASS` for every executed scenario. G7 is **not** owner accepted by this document.
- **Final marker:** `⛔ STOP — G7`.

## Test environment

| Item | Value |
|---|---|
| Database | `om_eman_g7_test_20261208t125747z` |
| Test marker | `zz-d13-20261208T125747Z` |
| Database verification | `current_database()` matched the dedicated test DB; test marker present |
| Server | Live HTTP server on port `3999`, `NODE_ENV=test` |
| Schema | Existing Prisma schema applied with `prisma db push`; no repo schema/migration change |
| Manual SQL | `manual_constraints.sql` not applied; no G7 failure depended on it |
| Proof media | Test proof URLs were constructed; no real Cloudinary upload was performed |
| Cleanup | Terminal orders, voided invoice, histories and audits preserved; **no DELETE used** |

## API scenario matrix

Canonical detailed evidence: `C:/Users/mohamed/AppData/Local/Temp/opencode/g7-report.json`.
All 104 evidence rows below are `PASS`:

- **PRE:** `PRE-01`.
- **AUTH:** `AUTH-owner`, `AUTH-admin`, `AUTH-staff`.
- **Online lifecycle:** `O1-01`..`O1-17`; `O1-18-PREPARING`, `O1-19-PICKED_UP`, `O1-20-IN_TRANSIT`, `O1-21-OUT_FOR_DELIVERY`, `O1-22-DELIVERED`; `O1-23`..`O1-33`.
- **Negative matrix:** `NEG-01`..`NEG-15`.
- **STAFF authorization:** `AUTHZ-01`..`AUTHZ-09`.
- **Missing token:** `NOAUTH-01`..`NOAUTH-08`.
- **Reject/cancel lifecycle:** `O2-01`..`O2-06`.
- **COD lifecycle:** `O3-01`..`O3-04`; `O3-05-PREPARING`, `O3-05-PICKED_UP`, `O3-05-IN_TRANSIT`, `O3-05-OUT_FOR_DELIVERY`, `O3-05-DELIVERED`; `O3-06`..`O3-09`.
- **G1 filters:** `G1-01`..`G1-07`.
- **G5 aggregates:** `G5-01`..`G5-04`.
- **Database/history/audit:** `DB-01`..`DB-05`.

## Key proof

```text
ORDER-1: DELIVERED / CONFIRMED — 4 order-history rows, 6 shipment-history rows,
         invoice VOID with line snapshot; customer completed=1, spent=310
ORDER-2: CANCELED / REJECTED — cancel reason present, 1 history row, no shipment/invoice
ORDER-3: DELIVERED / CONFIRMED (COD) — codCollected == codAmount == 253;
         1 COD settlement audit; customer completed=1, spent=253
History/audit: 0 duplicate order-history rows, 0 duplicate shipment-history rows;
               21 history rows and 29 audit rows preserved after cleanup
Authorization: STAFF rejected with 403 on all action routes; missing token rejected with 401
Negative actions: no unexpected order/history/audit writes
```

### G1 filters

| Check | Result |
|---|---|
| Orders by marker | 3 |
| Orders `DELIVERED` | 2 |
| Orders `CANCELED` | 1 |
| Payments `CONFIRMED` | 2 |
| Payments `REJECTED` | 1 |
| Product `ACTIVE` by marker | 1 |
| Admin products by marker | 1 product / 2 packages / min price `125` |

### G5 query count

Measured on `GET /admin-views/products` with the marker filter and `limit=1`:

| Query | Count |
|---|---:|
| Product page select | 1 |
| Subcategory relation select | 1 |
| ProductImage relation select | 1 |
| Product count | 1 |
| `ProductPackage` groupBy | 1 |
| **Total SELECT statements** | **5** |

`PASS`: the relation reads are batched for the page; no per-product/N+1 package reads.
Raw result: `C:/Users/mohamed/AppData/Local/Temp/opencode/g7-query-count.json`.

## Limitations / NOT TESTED

- No production database, production credentials, deploy, or production mutation.
- No browser/visual proof was performed in this Gate.
- No real Cloudinary media upload; proof submission used test URLs.
- No source fix was made during G7; no schema, migration, dependency, `.env`, or credential change.
- No commit/push was made.
- G7 is not owner accepted.

## Evidence locations

- Detailed sanitized report: `C:/Users/mohamed/AppData/Local/Temp/opencode/g7-report.json`.
- Query-count result: `C:/Users/mohamed/AppData/Local/Temp/opencode/g7-query-count.json`.
- Fixture data: `C:/Users/mohamed/AppData/Local/Temp/opencode/g7-fixture.json`.
- Test DB metadata: `C:/Users/mohamed/AppData/Local/Temp/opencode/g7-test-db.json` (URL is not reproduced).
- Temporary harness/server logs were removed after closeout; the server log contained object IDs and is not retained as evidence.

No tokens, emails, passwords, or object IDs are included in this document.
