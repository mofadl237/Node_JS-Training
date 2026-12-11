# Day 13A — G6 Commerce Modules Audit (Coupons / Promotions / Shipping Tariffs) & Tracked Follow-ups

**Status:** `AUDIT ONLY — NO CODE CHANGED — FOLLOW-UPS TRACKED, NOT SCHEDULED`

**Date:** 2026-12-10 · **Authority:** `Q-D13A-20` (owner): Coupons and Shipping Tariffs get an audit-only review in G6; no Dashboard CRUD UI in this Gate; missing `AuditLog` coverage and required follow-up work tracked separately. G6 Dashboard scope = the two online-payment incentives + the approved shipping settings only.

Method: source read of `coupon.service.ts`, `shipping.service.ts`, `checkout-totals.service.ts`, the generated `coupon/promotion/shippingTariff` validation + services, and `grep` for consumers/`auditLog.create`. One defect was reproduced with a throw-away script (not committed): `resolveCoupon` with `Promotion.value = -10`, `PERCENTAGE`, subtotal 100 returned `discount = -10`.

---

## 1. What checkout actually consumes

| Model | Fields read by checkout | Source |
|---|---|---|
| Coupon | `code` (exact `findUnique`), `isActive`, `startsAt`, `endsAt`, `usageLimit`, `perCustomerLimit`, `customerId`, `promotionId` | `coupon.service.ts` |
| Promotion (via coupon) | `isActive`, `startsAt`, `endsAt`, `discountType`, `value`, `maxDiscountAmount`, `minOrderValue`, `usageLimitTotal`, `usageLimitPerCustomer` | `coupon.service.ts` |
| ShippingTariff | `isActive`, `governorate` (exact), `city` (exact or `null`), `baseCost`, `etaMinDays`, `etaMaxDays`; plus `carrier.isActive` | `shipping.service.ts` |

Not read by any checkout/quote service (accepted by CRUD, **no effect**): `Promotion.promotionType`, `combinationRules`, `allowOnDiscountedItems`, `audienceMinOrders`, `audienceMaxOrders`, `audienceMinSpent`, and every `PromotionTarget` row.

## 2. AuditLog coverage

| Module | Writes (OWNER/ADMIN) | AuditLog |
|---|---|---|
| `coupon` | create / update / delete | **none** |
| `promotion` | create / update / delete | **none** |
| `promotionTarget` | create / update / delete | **none** |
| `shippingTariff` | create / update / delete | **none** |
| `shippingCarrier` | create / update / delete | **none** |
| `systemSetting` — managed keys | only via `/merchant-settings` | **yes (G6a)** |
| `systemSetting` — other keys (`TAX_RATE`, `STORE_CONTACT`, `STORE_SOCIAL`, …) | generic CRUD, `value: unknown` | **none**, **no shape validation** |

(`auditLog.create` today exists only in `productImage` and in the action services.)

## 3. Findings

Severity is about money/promise risk, not about effort.

| ID | Sev | Finding | Evidence |
|---|---|---|---|
| F-C1 | **High** | A `Promotion.value` (or `maxDiscountAmount`) below zero is accepted (`regex /^-?\d+…/`), and `resolveCoupon` has no lower clamp → a **negative coupon discount**, i.e. a surcharge added to `grandTotal`. | `promotion/validation.ts` regex allows `-`; reproduced: discount `-10` |
| F-C2 | Med | `resolveCoupon` never checks `promotionType`; a coupon attached to a `FREE_SHIPPING`/`STOREWIDE_DISCOUNT`/… promotion is still applied as a money discount. | `coupon.service.ts` select list has no `promotionType` |
| F-C3 | Med | Promotion fields that look like business rules (`combinationRules`, `allowOnDiscountedItems`, `audience*`, `PromotionTarget`) have **no runtime effect**; a dashboard exposing them would make false promises (R-D13A-07). | grep: no consumer |
| F-C4 | Med | `ShippingTariff` lookup is case/space-sensitive (`governorate = :x`, `city = :y`) while the duplicate pre-check normalizes (trim + lower-case). A tariff typed `cairo` is “unique” but never matched for `Cairo` → `SHIPPING_AREA_NOT_CONFIGURED`. | `shipping.service.ts` vs generated `assertNoDuplicateTariff` |
| F-C5 | Low | Tariff duplicate check is a non-atomic pre-check (documented in the generated code); no DB unique index. | generated `shippingTariff/service.ts` comment |
| F-C6 | Low | No `startsAt < endsAt` rule on `Coupon`/`Promotion`; no `>= 0` rule on `usageLimit*`/`perCustomerLimit` (negative ⇒ coupon permanently `COUPON_LIMIT_REACHED`, a safe failure). `minOrderValue`/`maxDiscountAmount` negatives accepted. | validation files |
| F-C7 | Low | Updating a `Promotion`/`Coupon`/`ShippingTariff` has no `configVersion` or snapshot beyond the order’s own snapshot; price changes affect only future orders (acceptable) but nothing records who changed what. | §2 |
| F-S1 | Med | `TAX_RATE` is read by checkout (`readTaxRate`, clamped to `[0,1]`, missing = 0) but writable through the generic CRUD with no validation and no audit. Tax policy is out of Day 13A scope (Q-D13A-09), tracked here only. | `checkout-totals.service.ts`, `systemSetting` CRUD |
| F-A1 | Med | `POST /api/audit-logs` lets OWNER/ADMIN insert audit rows with arbitrary `module`/`actor`/values (append-only afterwards). A `merchant-settings` row can therefore be forged by an OWNER/ADMIN; G6a hides such rows from STAFF but does not stop forging. | `auditLog/router.ts` |

## 4. Required follow-up work (not scheduled; each needs an owner-opened Gate)

1. **Money-safety validation for Promotion/Coupon (F-C1, F-C6)** — reject negative `value`/`maxDiscountAmount`/`minOrderValue`, `PERCENTAGE ≤ 100`, `startsAt < endsAt`, non-negative limits; add a defensive `max(0, discount)` clamp in `resolveCoupon`. Highest priority: it protects real totals today.
2. **Audit + validation for coupon/promotion/target/tariff/carrier writes (§2)** — same pattern as G6a (`AuditLog` in the write transaction; module name per area; hide from STAFF if values are sensitive).
3. **Decide the fate of non-enforced Promotion fields (F-C2, F-C3)** — either enforce (needs new owner decisions; `PromotionTarget`/`combinationRules` semantics are undefined) or mark/remove from any future UI. Do not build a UI on them as they are.
4. **Tariff matching/normalization (F-C4, F-C5)** — normalize governorate/city at write time and at lookup, or add a unique index (schema change ⇒ separate approval).
5. **Generic `SystemSetting` hardening (F-S1)** — per-key shape validation + audit for `TAX_RATE`/store contact/social; keep tax policy unchanged.
6. **Audit-log forging (F-A1)** — restrict `POST /audit-logs` (or reserved modules) so only services write audit rows.
7. **Dashboard UI for coupons/tariffs** — explicitly out of G6 (`Q-D13A-20`); a separate Gate after items 1–2.

Nothing above was changed in G6a.
