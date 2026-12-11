# Day 13A — G1 Calculation Contract

**Status:** `G1 CLOSED — CONTRACT FINALIZED — OWNER DECISIONS RECORDED (ALL RECOMMENDATIONS APPROVED) — NO IMPLEMENTATION — NO SCHEMA/MIGRATION — NO DB WRITES — NO COMMIT`

**Written:** 2026-12-09  
**Finalized:** 2026-12-09 (Owner approved all G1 recommendations)

**Scope:** planning/contract only. This does not authorize code, schema migration, API, dashboard, or live-database changes. G2 is approved in principle by `Q-D13A-02=A` but requires a separate explicit execution gate before any migration/DB write.

---

## 1. Purpose

Day 13A moves checkout to one authoritative calculation engine that supports:

- Real `ONLINE_TRANSFER` product discount.
- Real `ONLINE_TRANSFER` shipping discount.
- Both incentives independently or together.
- Free-shipping threshold and product-specific free shipping.
- Coupon stacking under approved rules.
- A complete, historical, explainable order snapshot.

The same engine must be used by quote/recalculation and final checkout. Frontend never supplies monetary results.

Customer Loyalty Shipping Rewards is deferred to a future independent phase.

---

## 2. Source Audit Summary

| Area | Current source | Current behavior | Day 13A impact |
|---|---|---|---|
| Cart subtotal | `backend/src/services/checkout-items.service.ts` | Validates sellable/in-stock packages; sums `sellingPrice × quantity` | Base subtotal + per-item eligibility hooks |
| Totals | `backend/src/services/checkout-totals.service.ts` | coupon → shipping tariff → tax → grandTotal | Replace with unified engine |
| Coupon | `backend/src/services/coupon.service.ts` | One coupon, fixed/percentage, min/max, usage limits | Reuse; stacking/order fixed by contract |
| Shipping | `backend/src/services/shipping.service.ts` | Cheapest active tariff for governorate/city | Reuse for original shipping; add discounts/free-shipping |
| Checkout input | `backend/src/modules/store/checkout/validation.ts` | Accepts `paymentMethod: COD | ONLINE_TRANSFER` | Add quote token/payment-method consistency |
| Checkout write | `backend/src/services/guest-checkout.service.ts` | Creates Order/Items/address snapshot/redemption/Payment | Persist full split snapshot |
| Order storage | `backend/prisma/schema.prisma` | `subtotal`, `discountTotal`, `shippingTotal`, `taxTotal`, `grandTotal` | G2 adds split columns + JSON snapshot |
| Settings | `backend/src/modules/store/settings/service.ts` | Public whitelist; `FREE_SHIPPING_THRESHOLD` display-only | Add validated incentives config |
| Quote API | store shipping/coupon endpoints | Separate quote/preview | Add unified `POST /store/checkout/quote` |

**G2 decision:** schema change required/approved in principle (`Q-D13A-02=A`). No migration executed.

---

## 3. Calculation Input Contract

```ts
interface ICheckoutCalculationInput {
  customerId: string;
  items: ICheckoutItemInput[]; // existing validated shape
  address: IAddressSnapshotInput; // governorate/city required for shipping
  couponCode?: string;
  paymentMethod: "COD" | "ONLINE_TRANSFER";
  quoteId?: string; // required for checkout when quote flow is used; validated for staleness
}
```

Rules:
- Items must be non-empty, saleable, and in stock (existing checkout rules).
- `paymentMethod` is exactly `COD` or `ONLINE_TRANSFER`.
- Coupon resolves through the shared coupon service.
- Engine reads config in the same transaction/context as checkout.
- Client-supplied totals/discounts/shipping/tax/grand totals are never accepted.

---

## 4. Calculation Output Contract

```ts
interface ICheckoutCalculationResult {
  currency: string; // EGP
  paymentMethod: "COD" | "ONLINE_TRANSFER";

  subtotal: string;                 // original sellable subtotal
  eligibleProductSubtotal: string;  // subtotal eligible for online product discount

  onlinePaymentProductDiscount: string; // 0 for COD
  couponDiscount: string;
  discountTotal: string;            // onlinePaymentProductDiscount + couponDiscount

  originalShipping: string;
  onlinePaymentShippingDiscount: string; // 0 for COD or when free shipping wins
  freeShippingDiscount: string;
  shippingDiscountTotal: string;    // originalShipping - effectiveShipping
  effectiveShipping: string;
  freeShippingApplied: boolean;
  freeShippingReason: string | null; // THRESHOLD | PRODUCT_ALL_ELIGIBLE | null

  taxableSubtotal: string;          // subtotal - onlinePaymentProductDiscount - couponDiscount
  taxRateSnapshot: string;
  taxTotal: string;

  grandTotal: string;               // taxableSubtotal + taxTotal + effectiveShipping
  totalSavings: string;             // onlinePaymentProductDiscount + couponDiscount + shippingDiscountTotal

  quoteId?: string;
  quoteExpiresAt?: string;          // ISO UTC
  configVersion: string;

  appliedIncentives: IAppliedIncentive[];
  snapshot: ICheckoutRulesSnapshot;
}
```

All API monetary values are decimal strings with 4 decimal places. Internal arithmetic uses `Prisma.Decimal` only.

`IAppliedIncentive` minimum fields: `kind` (`ONLINE_PRODUCT` | `ONLINE_SHIPPING` | `COUPON` | `FREE_SHIPPING_THRESHOLD` | `PRODUCT_FREE_SHIPPING`), `sourceId?`, `discountType?`, `configuredValue?`, `appliedAmount`, `reasonCode`, `applied`.

---

## 5. Final Calculation Order (Decided)

**Q-D13A-04/06/08/09/15/16 = A.**

1. **Validate cart / subtotal**
   - Resolve sellable in-stock packages.
   - `subtotal = sum(sellingPrice * quantity)` using current selling prices (existing product-level discounts already reflected in selling price; do not re-apply).

2. **Resolve eligible product base (online product discount)**
   - Default: all products eligible.
   - Optional include/exclude by product/category/package (`Q-D13A-05`).
   - `eligibleProductSubtotal = sum(line subtotal for eligible items)`.
   - Discount types supported: `PERCENTAGE` or `FIXED_AMOUNT` (`Q-D13A-15`).
   - Product discount base = current selling price before coupon.

3. **Calculate online product discount**
   - If `paymentMethod !== ONLINE_TRANSFER` or incentive disabled/inactive/not started/expired/not eligible: `onlinePaymentProductDiscount = 0`.
   - `PERCENTAGE`: `min(eligibleProductSubtotal, eligibleProductSubtotal * value/100)`.
   - `FIXED_AMOUNT`: `min(eligibleProductSubtotal, configuredValue)`.
   - Apply optional min-order rule against original `subtotal` unless config states otherwise (default none). Cap result to `eligibleProductSubtotal`.

4. **Resolve coupon (one coupon max)**
   - Coupon eligibility/min-order is judged on original `subtotal` (existing behavior).
   - Coupon applies to remaining eligible subtotal after online product discount: `couponBase = subtotal - onlinePaymentProductDiscount` (or existing coupon base narrowed by coupon rules; never negative).
   - `couponDiscount` capped so `onlinePaymentProductDiscount + couponDiscount <= subtotal`.
   - Shipping is not couponable.

5. **Resolve original shipping**
   - Reuse `resolveShippingTariff` (cheapest active tariff). Missing tariff => `SHIPPING_AREA_NOT_CONFIGURED`.

6. **Evaluate free-shipping eligibility**
   - Threshold basis = `subtotal - onlinePaymentProductDiscount - couponDiscount` (after product discounts, before shipping/tax) (`Q-D13A-06`).
   - Product-specific free shipping applies only when every cart item is eligible (`Q-D13A-07`).
   - If threshold or product-all-eligible applies: `freeShippingApplied=true`, `effectiveShipping=0`, `freeShippingDiscount=originalShipping`, `onlinePaymentShippingDiscount=0` (`Q-D13A-08`).

7. **Apply online shipping discount (only if free shipping did not win)**
   - If `paymentMethod !== ONLINE_TRANSFER` or incentive disabled/inactive/not started/expired: zero.
   - `PERCENTAGE`: `min(originalShipping, originalShipping * value/100)`.
   - `FIXED_AMOUNT`: `min(originalShipping, configuredValue)`.
   - `effectiveShipping = originalShipping - onlinePaymentShippingDiscount`.
   - `freeShippingDiscount = 0` unless actually free.

8. **Tax**
   - Preserve current tax policy (`Q-D13A-09=A`).
   - `taxRate` from `SystemSetting.TAX_RATE`.
   - `taxableSubtotal = subtotal - onlinePaymentProductDiscount - couponDiscount` (never negative).
   - `taxTotal = taxableSubtotal * taxRate`.
   - Shipping is not taxed; shipping discounts do not affect tax.

9. **Grand total / totals**
   - `shippingDiscountTotal = originalShipping - effectiveShipping`.
   - `discountTotal = onlinePaymentProductDiscount + couponDiscount`.
   - `grandTotal = taxableSubtotal + taxTotal + effectiveShipping`.
   - `totalSavings = onlinePaymentProductDiscount + couponDiscount + shippingDiscountTotal`.

10. **Rounding / precision**
   - All arithmetic uses `Prisma.Decimal` (no float).
   - Round each exposed monetary output to 4 decimal places, `ROUND_HALF_UP`, at the API/snapshot boundary.
   - Intermediate calculations keep Decimal precision; final stored/API values are normalized to 4 dp.
   - No negative money fields; cap discounts at their base.

---

## 6. Configuration Contract (Decided)

- `ONLINE_PAYMENT_INCENTIVES` JSON setting (validated) holds product and shipping incentive config; separate free-shipping settings remain explicit (`Q-D13A-11=A`).
- Each incentive: `enabled`, `type` (`PERCENTAGE|FIXED_AMOUNT`), `value`, optional `minOrderSubtotal`, optional eligibility includes/excludes, optional `startsAt`, optional `endsAt`, `configVersion`/updated metadata.
- Dates: store UTC; start inclusive; end exclusive; missing start/end = open-ended; dashboard displays Africa/Cairo (`Q-D13A-16=A`).
- Roles: `OWNER`/`ADMIN` only. Every config change writes `AuditLog`.
- No default percentages/amounts invented by code.

---

## 7. Quote / Stale Policy (Decided)

- `POST /store/checkout/quote` accepts items/address/coupon/paymentMethod and returns full breakdown + `quoteId`/hash + `expiresAt` (TTL 15 min) + `configVersion` (`Q-D13A-12=A`).
- Checkout recalculates using the same engine.
- Checkout rejects stale quote with `QUOTE_STALE` when quote expired, payment method mismatches, config version changed, pricing/shipping/config inputs changed, or incentive expired between quote and checkout.
- Frontend may display quote; backend remains authoritative.

---

## 8. Snapshot Contract (Decided)

Store explicit split columns plus JSON reason snapshot (`Q-D13A-02/10=A`).

Minimum persisted data:
- `subtotal`, `discountTotal` (legacy total), `shippingTotal`/effective shipping (legacy-compatible), `taxTotal`, `grandTotal`.
- New explicit columns (G2): `originalShippingTotal`, `couponDiscount`, `onlinePaymentProductDiscount`, `onlinePaymentShippingDiscount`, `freeShippingDiscount`, `taxableSubtotal`, `totalSavings`, `configVersion`/`configSnapshotAt` (exact names finalized in G2).
- `incentiveSnapshot` JSON: payment method, applied/rejected incentives, configured type/value, eligibility result, reason codes, free-shipping reason, quote/config version, timestamps.

No secrets/PII in JSON snapshot.

---

## 9. Error Codes

Existing (reuse): `COUPON_INVALID`, `COUPON_NOT_ACTIVE`, `COUPON_EXPIRED`, `COUPON_NOT_FOR_CUSTOMER`, `COUPON_MIN_ORDER`, `COUPON_LIMIT_REACHED`, `COUPON_PER_CUSTOMER_REACHED`, `SHIPPING_AREA_NOT_CONFIGURED`, `CHECKOUT_EMPTY`, `CHECKOUT_INVALID_QUANTITY`, `PACKAGE_NOT_FOUND`, `PACKAGE_NOT_SALEABLE`, `PACKAGE_OUT_OF_STOCK`.

New (G2/G4/G5 implementation): `QUOTE_STALE`, `QUOTE_PAYMENT_METHOD_MISMATCH`, `QUOTE_EXPIRED`, `ONLINE_INCENTIVE_INVALID_CONFIG`, `ONLINE_INCENTIVE_NOT_ACTIVE`, `ONLINE_INCENTIVE_EXPIRED`, `ONLINE_INCENTIVE_NOT_ELIGIBLE`, `COMBINATION_NOT_ALLOWED` (only if a configured rule explicitly blocks combination; default rules allow A decisions).

Exact trigger mapping is finalized during G4/G5 implementation with tests.

---

## 10. Invariants

- COD => `onlinePaymentProductDiscount=0` and `onlinePaymentShippingDiscount=0`.
- Product and shipping online incentives are independent.
- No negative money value; no discount exceeds its base.
- `effectiveShipping <= originalShipping`.
- `grandTotal >= 0`.
- Quote and checkout use the same engine.
- Final checkout recalculates server-side.
- Historical order remains explainable after config changes.
- Missing/invalid config => no benefit (safe failure), never invented default.

---

## 11. Test Matrix (minimum)

`T-D13A-OP-01..11` from `frontend/docs/DAY13A_TASKS.md`, plus:
- threshold boundary (exactly at/above/below after discounts)
- mixed cart (all eligible vs one ineligible for product-free-shipping)
- expired/not-started/open-ended incentive
- missing config / invalid config
- min-order fail/pass
- fixed > base cap
- percentage 100% cap
- rounding half-up at 4dp boundary
- quote expiry/config-version change/payment-method mismatch

Expected numeric values are set in G4 unit tests when implementation starts.

---

## 12. G1 Exit

G1 exit criteria are satisfied for documentation:
- Owner decisions recorded (`backend/docs/DAY13A_G1_OWNER_DECISIONS.md`).
- Calculation order, rounding, config, quote/stale, snapshot, and error-code contract finalized.
- G2 schema direction approved in principle; execution still gated.

Next allowed planning step: prepare G2 migration design only after explicit G2 execution approval. No code/schema/DB action taken now.

**G1 CLOSED (DOCS) — AWAITING EXPLICIT G2 EXECUTION APPROVAL BEFORE ANY MIGRATION/CODE.**
