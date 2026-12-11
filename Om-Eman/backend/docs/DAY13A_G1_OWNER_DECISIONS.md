# Day 13A — G1 Owner Decision Sheet

**Status:** `G1 DECISIONS RECORDED — OWNER APPROVED ALL RECOMMENDATIONS — NO IMPLEMENTATION — NO SCHEMA/MIGRATION — NO DB WRITES — NO COMMIT`

**Recorded:** 2026-12-09

**Owner decision:** “Approve all recommendations” (accepted as Owner confirmation for G1 planning). No schema migration, code, API, dashboard, or DB write was executed by this approval.

**How to read:** each item below is recorded as `DECIDED (A)` unless a future Owner message overrides it.

**Already decided before this sheet:** `Q-D13A-03` — `ONLINE_TRANSFER` product and shipping discounts are independent, may be enabled together, and `COD` gets neither.

---

## A. Scope, Data, and Delivery

### Q-D13A-01 — Day 13A scope — DECIDED (A)

**Decision:** Full Day 13A: backend calculation + quote/checkout + dashboard + UX/I18N + automated/live proof.

**Impact:** matches current plan; G1-G9 remain in scope.

### Q-D13A-02 — Schema/migration permission — DECIDED (A)

**Decision:** Allow G2 schema change for explicit monetary split columns + JSON reason snapshot. No migration is executed now; G2 still requires a separate explicit migration/DB-write execution gate.

**Approved field direction:** `originalShippingTotal`, `couponDiscount`, `onlinePaymentProductDiscount`, `onlinePaymentShippingDiscount`, `freeShippingDiscount`, `taxableSubtotal`, `totalSavings`, `incentiveSnapshot` (JSON), `configVersion`/`configSnapshotAt` (exact names finalized in G2).

### Q-D13A-10 — Snapshot storage — DECIDED (A)

**Decision:** Explicit split columns + JSON snapshot for reasons/rules.

### Q-D13A-11 — Settings keys, shape, validation, roles — DECIDED (A)

**Decision:** One validated `ONLINE_PAYMENT_INCENTIVES` JSON key + separate free-shipping settings; `OWNER`/`ADMIN`; `AuditLog`; config version.

### Q-D13A-12 — Quote endpoint and stale-quote policy — DECIDED (A)

**Decision:** `POST /store/checkout/quote` with items/address/coupon/paymentMethod; returns full breakdown + signed quote id/hash + expiry (15 min). Checkout reuses the same engine and rejects `QUOTE_STALE` on expiry, payment-method mismatch, or config-version mismatch.

### Q-D13A-13 — Dashboard scope — DECIDED (A)

**Decision:** Full `OWNER`/`ADMIN` UI for both incentives: enable, type/value, eligibility, dates, validation, preview, `AuditLog`.

### Q-D13A-14 — Live-write permission for G8 — DECIDED (A)

**Decision:** No live writes until G8 explicit approval; then only a controlled test order with cleanup plan.

---

## B. Discount and Free-Shipping Rules

### Q-D13A-04 — Coupon stacking with online incentives — DECIDED (A)

**Decision:** One coupon max; coupon eligibility/min-order judged on original subtotal; online product discount first; coupon applies to remaining eligible subtotal; shipping not couponable; both capped at subtotal.

### Q-D13A-05 — Eligible/excluded products and min/max rules — DECIDED (A)

**Decision:** All products eligible by default; optional include/exclude by product/category/package; optional min order; no max unless configured.

### Q-D13A-15 — Supported discount types/values and discounted-item base — DECIDED (A)

**Decision:** Percentage and fixed amount for product and shipping. Product base = current selling price after existing product-level discounts, before coupon. Product cap = eligible subtotal. Shipping fixed cap = original shipping. Percentage cap = 100%. “Already-discounted items” means the current `sellingPrice`; do not re-apply an old discount.

### Q-D13A-06 — Free-shipping threshold basis — DECIDED (A)

**Decision:** Threshold compares against subtotal after online product discount + coupon, before shipping/tax.

### Q-D13A-07 — Product-specific free shipping and mixed carts — DECIDED (A)

**Decision:** Full shipping waiver only when every cart item is eligible; otherwise no product-specific waiver (threshold may still apply).

### Q-D13A-08 — Precedence of automatic shipping benefits — DECIDED (A)

**Decision:** Best single shipping benefit: if free shipping applies, `effectiveShipping=0` and online shipping discount is not additionally applied; otherwise apply online shipping discount.

### Q-D13A-16 — Date semantics and quote expiry — DECIDED (A)

**Decision:** Store UTC; dashboard displays Africa/Cairo; start inclusive; end exclusive; missing start/end = open-ended; evaluate at server calculation time; quote TTL 15 minutes; config change/expiry before checkout = `QUOTE_STALE` and re-quote.

---

## C. Calculation, Tax, and Rounding

### Q-D13A-09 — Calculation order, tax base, rounding — DECIDED (A)

**Decision:** Preserve current tax policy: tax rate from `SystemSetting.TAX_RATE`; taxable = `subtotal − onlinePaymentProductDiscount − couponDiscount`; shipping is not taxed; shipping discounts only affect shipping. Compute with high precision (`Prisma.Decimal`) and round each output to 4 decimals `ROUND_HALF_UP` at the boundary. `grandTotal = taxable + taxTotal + effectiveShipping`. `totalSavings = onlineProduct + coupon + shippingDiscountTotal`.

---

## D. Blocking Summary

- G1 contract decisions are recorded.
- G2 is **approved in principle** by Q-D13A-02=A, but **no schema/migration/DB write is executed**. G2 still needs an explicit execution gate before any migration.
- No code, API, dashboard, DB write, live proof, commit, or push.

**DECISIONS RECORDED — AWAITING G2 EXECUTION APPROVAL BEFORE ANY MIGRATION.**

---

## E. G6 Decisions (2026-12-10) — recorded after G5

Owner approved all eight G6 recommendations and opened **G6a only**. Full text and mapping in `frontend/docs/DAY13A_TASKS.md` §3 (`Q-D13A-17..24`):

- **Q-D13A-17 (YES)** — the three managed financial keys are written only through the dedicated validated `/merchant-settings` API; `/system-settings` rejects them.
- **Q-D13A-18 (YES)** — STAFF cannot read the managed settings.
- **Q-D13A-19 (YES)** — selected product/category (and package/subcategory) ids must exist before saving.
- **Q-D13A-20 (YES)** — Coupons and Shipping Tariffs: audit-only review in G6; no Dashboard CRUD UI; missing AuditLog coverage tracked separately (`backend/docs/DAY13A_G6_COMMERCE_AUDIT_FOLLOWUPS.md`). This narrows `Q-D13A-13`.
- **Q-D13A-21 (YES)** — `configVersion` is server-generated, never trusted from the client.
- **Q-D13A-22 (YES)** — Preview is informational text only; no separate financial calculation.
- **Q-D13A-23 (YES)** — `value = 0` is rejected for an enabled incentive; a disabled incentive may keep a zero value.
- **Q-D13A-24 (YES)** — G6 is split into G6a (backend) and G6b (frontend) with an explicit STOP and owner review between them.

**Open point:** enabled `FREE_SHIPPING_THRESHOLD` with `amount = 0` is currently accepted (G3 engine contract); owner to confirm or forbid.
