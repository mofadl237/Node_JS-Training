# Day 13A — G6a Merchant Settings API (Backend)

**Status:** `G6a CLOSED — BACKEND MERCHANT SETTINGS API + MANAGED-KEY GUARDS — AUTOMATED CHECKS PASSED — NO UI — G6b NOT OPENED — NO COMMIT`

**Date:** 2026-12-10

**Authority:** Owner approved the eight G6 recommendations (recorded as `Q-D13A-17..24`), opened **G6a only**, and required a STOP after implementation, verification and diff review. No G6b/G7/G8 work, no schema/migration, no dependency, no `.env`, no commit/push, no Production DB.

---

## 1. Scope

Implemented:

- `GET /api/merchant-settings`, `GET /api/merchant-settings/:key`, `PUT /api/merchant-settings/:key` — **OWNER/ADMIN only** (STAFF = 403).
- Three managed keys: `ONLINE_PAYMENT_INCENTIVES`, `FREE_SHIPPING_THRESHOLD`, `PRODUCT_FREE_SHIPPING`.
- Strict Zod writers, stricter than the lenient checkout readers; every accepted value round-trips as `OK`/`DISABLED` through the readers the engine uses.
- Selector-id existence validation (product, package, category, subcategory) inside the write transaction.
- Server-generated `configVersion` (client `configVersion`/`version` is rejected).
- One `AuditLog` entry per change (module `merchant-settings`) with actor/IP/user-agent/reason/old/new, written in the same transaction; identical value = no write, no audit, no version bump.
- Managed keys are closed on the generic `/system-settings` CRUD (create / rename-into / update / delete / read) and the audit rows that carry their values are hidden from STAFF.
- Public `GET /store/settings` now announces `freeShippingThreshold` only when the checkout engine would apply it.

Not implemented (by decision or by gate):

- Dashboard/Frontend, proxy routes, nav, i18n — **G6b**.
- Any numeric “preview” — owner decision `Q-D13A-22` (informational text only, in G6b; no second calculation path).
- Coupon / Promotion / ShippingTariff CRUD changes — **audit only** (`Q-D13A-20`); see `DAY13A_G6_COMMERCE_AUDIT_FOLLOWUPS.md`.
- Live HTTP proof / browser proof — G8.

No schema change, migration, dependency or `.env` change was needed.

---

## 2. Owner Decisions Applied

| ID | Owner decision | Where applied |
|---|---|---|
| Q-D13A-17 | Managed financial keys only through dedicated validated APIs; no unrestricted writes via `/system-settings` | `scripts/generate-modules.ts` guard → `systemSetting/service.ts` (`409 SETTING_KEY_MANAGED`) |
| Q-D13A-18 | STAFF cannot read the managed settings | `/merchant-settings` is OWNER/ADMIN; generic reads never serve managed keys; audit rows hidden from STAFF |
| Q-D13A-19 | Validate that selected IDs exist/are valid before saving | `merchant-settings-references.service.ts` (`400 SETTING_REFERENCE_NOT_FOUND`) |
| Q-D13A-20 | Coupons/Tariffs: audit-only review in G6; no CRUD UI; follow-ups tracked separately | `DAY13A_G6_COMMERCE_AUDIT_FOLLOWUPS.md` |
| Q-D13A-21 | `configVersion` server-generated, never trusted from the client | `generateConfigVersion` + `.strict()` rejection |
| Q-D13A-22 | Preview = informational text only | G6b (no backend calc added) |
| Q-D13A-23 | Reject `value = 0` when an incentive is enabled; disabled may keep zero | `schemas/incentive.ts` |
| Q-D13A-24 | Split G6a/G6b with STOP and owner review between | This gate stops here |

“Valid” in Q-D13A-19 is implemented as **the id exists** for all four selector kinds (product, package, category, subcategory — owner text named Product and Category; the brief’s Q3 covered all four, and a package/subcategory typo is the same silent no-op). No archived/inactive filtering was added (a draft/inactive item in a selector is harmless and may be prepared ahead of publishing).

---

## 3. API

| Method | Path | Roles | Notes |
|---|---|---|---|
| GET | `/api/merchant-settings` | OWNER, ADMIN | Always returns the 3 keys; absent = `status: MISSING` |
| GET | `/api/merchant-settings/:key` | OWNER, ADMIN | `:key` outside the 3 managed keys = 400 |
| PUT | `/api/merchant-settings/:key` | OWNER, ADMIN | Body `.strict()`: `{ value, reason? }` |

State shape: `{ key, id, status (MISSING|INVALID|DISABLED|OK), enforcement: "ENFORCED_IN_CHECKOUT", value, parts, configVersion, updatedAt }`. `status` is derived with the **same parsers checkout uses** (`parseOnlinePaymentIncentivesConfig`, `parseShippingPricingConfig`), so `OK` means “checkout applies it”. `parts` is `{product, shipping}` for incentives only.

PUT result: `{ setting, changed }`.

Error codes:

| Code | HTTP | When |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Any shape/value rule (message carries `value.<path>`) — including value 0 when enabled, client `configVersion`, missing selector for enabled `PRODUCT_FREE_SHIPPING` |
| `SETTING_REFERENCE_NOT_FOUND` | 400 | A selector id does not exist (`details.missing` lists them) |
| `SETTING_KEY_MANAGED` | 409 | Generic `/system-settings` create / rename-into / update / delete / getById of a managed key |
| `FORBIDDEN` | 403 | STAFF |

### Canonical stored JSON

- Money (`value`, `minOrderSubtotal`, `maxDiscountAmount`, `amount`) is stored as a normalized **decimal string** with 4 fraction digits (`"10.0000"`), never a float. Input accepts a JSON number or decimal string; scientific notation / more than 4 decimals / negatives are rejected; ceiling `99999999.9999` is a JSON/Decimal safety bound, not a business limit.
- `startsAt`/`endsAt`: ISO-8601 UTC ending in `Z`, stored as `toISOString()`; both optional (open-ended); `startsAt < endsAt` when both exist (Q-D13A-16).
- Selectors: always the 8 arrays, de-duplicated, ≤200 ids each.
- `ONLINE_PAYMENT_INCENTIVES`: `{ product?, shipping?, configVersion }` (at least one of product/shipping). `type` is `PERCENTAGE | FIXED_AMOUNT` only (the reader’s `FIXED` alias is not written).
- `FREE_SHIPPING_THRESHOLD`: `{ enabled, amount? }` — explicit `0` is accepted when enabled (G3 engine contract: every order reaches the threshold). **Open point for the owner** (§8).
- `PRODUCT_FREE_SHIPPING`: `{ enabled, ...8 selectors }`; enabled requires ≥1 include selector (otherwise the reader grants nothing — a silent no-op).

### Transaction (per PUT)

1. `pg_advisory_xact_lock(hashtext('merchant-settings:<key>'))` — serializes writers of the key, including the very first insert (no `P2002` race).
2. Read existing row → verify selector references → compare canonical value (ignoring `configVersion`/`version`).
3. Identical ⇒ return `changed:false` (no write, no audit, no version bump).
4. Else create/update (incentives get a fresh `configVersion`: `<ISO>-<8 hex>`), then `auditLog.create` (`MERCHANT_SETTING_CREATED|UPDATED`, `oldValues`/`newValues` = `{ key, value }`). Audit failure rolls the whole write back (integration-proven with a non-existent actor FK).

Other managed-key facts: `FREE_SHIPPING_THRESHOLD`/`PRODUCT_FREE_SHIPPING` have no stored version; their `configVersion` in the response is `updatedAt`. Quote staleness for them is already covered by the G5 free-shipping fingerprint. Any setting change makes in-flight quotes stale by design.

---

## 4. Bypass Closure (Q-D13A-17/18)

`scripts/generate-modules.ts` now emits, for `SystemSetting`:

- `create` / `update` (including `dto.key`) / `remove` → `409 SETTING_KEY_MANAGED` for managed keys.
- `list` → `where.key notIn managed keys`; `getById` of a managed row → `409`. This applies to **every role** (OWNER/ADMIN use `/merchant-settings`), so STAFF read is closed without a role special-case.

and for `AuditLog`:

- `list`/`getById` receive the viewer role from the JWT (`IAuthRequest`); non-OWNER/ADMIN (including an unknown role) never see rows with `module = "merchant-settings"` (`list` filters, `getById` → 404). Required because those rows hold the full old/new setting values.

Source: `src/shared/managed-settings.ts` (key list, audit module constant, `isManagedSettingKey`). `modules:generate` stays idempotent (two consecutive runs → identical tree hash; only `systemSetting/service.ts`, `auditLog/{service,controller}.ts` and `index.ts` changed vs the previous output).

---

## 5. Public Settings Fix

`src/modules/store/settings/service.ts`: `readAmount` ignored `enabled` and required a JSON number, so `{enabled:false, amount:250}` was advertised while checkout ignored it (false promise, R-D13A-03). It now calls `parseShippingPricingConfig` — the engine’s own parser — and returns the same 4-decimal string shape (`string | null`). Accepts the legacy number and the new decimal string. No response-shape change.

---

## 6. Files

New:

- `src/shared/managed-settings.ts`
- `src/modules/merchantSettings/{router,controller,validation}.ts`, `schemas/{primitives,incentive,free-shipping}.ts` (preserved module)
- `src/services/merchant-settings.service.ts`, `merchant-settings-audit.service.ts`, `merchant-settings-references.service.ts`, `merchant-settings-state.service.ts`
- `src/config/swagger-merchant-settings.ts`, `swagger-merchant-settings-schemas.ts`
- `tests/unit/g6a-merchant-settings-validation.test.ts`, `g6a-merchant-settings-service.test.ts`, `g6a-managed-settings-guard.test.ts`
- `tests/integration/g6a-merchant-settings.test.ts`, `g6a-merchant-settings-http.test.ts`

Modified:

- `scripts/generate-modules.ts` (preserved folder + mount + SystemSetting/AuditLog guards)
- generated: `src/modules/index.ts`, `systemSetting/service.ts`, `auditLog/service.ts`, `auditLog/controller.ts`
- `src/modules/store/settings/service.ts`
- `src/config/swagger.ts` (merge new paths/schemas)

All new source files ≤ 200 lines; no `any`/`console`/`TODO`/`@ts-ignore`. Calculation services (`checkout-totals`, `online-payment-incentives`, `shipping-pricing`, quote services) were **not touched**.

---

## 7. Evidence

Baseline before changes (re-measured 2026-12-10): `tsc` PASS · `verify-swagger` 131 paths/233 operations · unit 25 files/208 · integration 13 files/75.

After G6a:

| Check | Result |
|---|---|
| `npm run db:validate` | PASS (no schema change) |
| `npm run typecheck` | PASS |
| `npm run modules:generate` ×2 | 41 modules; tree hash identical on both runs (idempotent) |
| `npx tsx scripts/verify-swagger.ts` | PASS — **133 paths / 236 operations**, spec matches live routes (+2 paths, +3 operations) |
| Unit (`vitest --project unit`) ×2 | **28 files / 247 tests PASS** both runs (+3 files, +39 tests: 16 validation, 9 service, 14 guard/wiring) |
| Integration (`vitest --project integration`) ×2 | **15 files / 87 tests PASS** both runs (+2 files, +12 tests: 7 service/DB, 5 HTTP) |
| `npm run build` | PASS |
| Local DB after tests | 0 leftover test employees/categories/carriers, 0 `merchant-settings` audit rows, 0 managed keys present (previous values are restored by the tests) |

Evidence categories:

- `SOURCE`: reviewed (§6).
- `AUTOMATED`: PASS as above.
- `API`: the HTTP integration test drives the real Express `app` on an ephemeral port with real JWTs against the **local development DB** (OWNER/ADMIN/STAFF: 401/403/400/409/200, audit rows, `/store/settings`, `/system-settings`, `/audit-logs`). It is **not** the G8 live proof against a running dev server, and no live write was made beyond the established integration-test pattern.
- `BROWSER`: NOT RUN (no UI in G6a).
- `OWNER ACCEPTED` / `PRODUCTION READY`: NOT GRANTED.

Key behaviours proven: STAFF 403 on all three routes; value 0 / client `configVersion` / percentage > 100 / unknown field → 400 with no row and no audit; unknown selector id → `SETTING_REFERENCE_NOT_FOUND`; audit failure rolls back; two concurrent first writes → one CREATED + one UPDATED, no unique-key crash; identical PUT → `changed:false`, one audit total; a saved incentive makes `computeCheckoutTotals` apply `10.0000` for `ONLINE_TRANSFER`, `0.0000` for `COD`, and `0.0000` after disabling; generic `/system-settings` cannot create/patch/delete/read managed keys (row unchanged); STAFF `/audit-logs` list is empty and `/audit-logs/:id` → 404 for merchant rows while OWNER/ADMIN see them; `/store/settings` returns `"350.0000"` then `null` after `enabled:false`.

---

## 8. Remaining Blockers / Open Points

1. **Owner confirmation:** enabled `FREE_SHIPPING_THRESHOLD` with `amount = 0` (free shipping on every order) is accepted because it is an explicit engine contract (G3), and `Q-D13A-23` covers incentives only. Say the word and it becomes a 400.
2. **Pre-existing, now relevant:** `POST /api/audit-logs` is open to OWNER/ADMIN with arbitrary `module`, so an audit row for `merchant-settings` can be forged by an OWNER/ADMIN. Not changed in G6a (tracked in the follow-ups doc).
3. **Frontend build** fails with Turbopack `0xc0000142` — diagnosed separately in `frontend/docs/FRONTEND_BUILD_DIAGNOSIS.md`; not touched.
4. **Commerce modules audit** found real defects (e.g. a negative `Promotion.value` yields a negative coupon discount = surcharge) — tracked, not fixed (`Q-D13A-20`).
5. No live HTTP/browser proof; G6b, G7, G8, G9 not opened.

**⛔ STOP — G6a CLOSED. AWAITING OWNER REVIEW AND EXPLICIT APPROVAL BEFORE G6b.**
