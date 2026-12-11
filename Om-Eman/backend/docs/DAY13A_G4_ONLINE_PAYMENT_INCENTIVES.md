# Day 13A — G4 Online Payment Incentives, Coupons & Stacking

**Status:** `G4 CLOSED — ONLINE PRODUCT/SHIPPING INCENTIVES IMPLEMENTED — COD ZERO — COUPON ORDER ENFORCED — SNAPSHOT PERSISTED — TESTS PASSED — G5 NOT OPENED — NO COMMIT`

**Date:** 2026-12-10

**Authority:** Owner approved G1, G2, and G3, then explicitly authorized G4 and required stopping after G4. No G5 quote API, G6 dashboard, G7/G8 live proof, UI, commit, or push was performed.

---

## 1. Scope

Implemented:

- Real `ONLINE_TRANSFER` product discount.
- Real `ONLINE_TRANSFER` shipping discount.
- Independent product/shipping enable flags.
- `COD` always gets zero online incentives.
- Percentage and fixed-amount incentives.
- Product/package/category/subcategory include/exclude eligibility.
- Optional minimum order and maximum discount caps.
- Start-inclusive/end-exclusive UTC windows; missing dates are open-ended.
- Coupon resolution after the online product discount.
- Free shipping winning over the online shipping discount.
- Explainable incentive snapshot on the order.
- Enriched `PromotionRedemption.rulesSnapshot` for coupon explanation.

Not implemented in G4:

- New quote/recalculation API or `QUOTE_STALE` handling — G5.
- Dashboard settings UI / config audit UI — G6.
- Live API proof / browser proof — G7/G8.
- Automatic promotion offers outside the existing coupon path.
- `PromotionTarget`, `combinationRules`, or `allowOnDiscountedItems` behavior.
- Per-`OrderItem` discount allocation.

`ONLINE_PAYMENT_INCENTIVES` is the only new G4 config key. No schema change, migration, dependency, public API path, or Swagger change was needed.

---

## 2. Source Path

| Area | Source |
| --- | --- |
| Incentive config parser/loader | `src/services/online-payment-incentives-config.service.ts` |
| Product/shipping incentive calculation | `src/services/online-payment-incentives.service.ts` |
| Snapshot builder | `src/services/checkout-incentive-snapshot.service.ts` |
| Coupon discount base/rounding | `src/services/coupon.service.ts` |
| Unified calculation order | `src/services/checkout-totals.service.ts` |
| Checkout item eligibility context | `src/services/checkout-items.service.ts` |
| Order/redemption persistence | `src/services/guest-checkout.service.ts` |
| Existing tariff source | `src/services/shipping.service.ts` — `resolveShippingTariff` unchanged |

---

## 3. Configuration Contract

`SystemSetting` key: `ONLINE_PAYMENT_INCENTIVES`

```json
{
  "configVersion": "2026-12-10-a",
  "product": {
    "enabled": true,
    "type": "PERCENTAGE",
    "value": 10,
    "minOrderSubtotal": 0,
    "maxDiscountAmount": 100,
    "startsAt": "2026-12-10T00:00:00.000Z",
    "endsAt": "2027-01-01T00:00:00.000Z",
    "productIds": ["prod_..."],
    "productPackageIds": ["pkg_..."],
    "categoryIds": ["cat_..."],
    "subcategoryIds": ["sub_..."],
    "excludeProductIds": [],
    "excludeProductPackageIds": [],
    "excludeCategoryIds": [],
    "excludeSubcategoryIds": []
  },
  "shipping": {
    "enabled": true,
    "type": "FIXED_AMOUNT",
    "value": 20
  }
}
```

Rules:

- `product` and `shipping` are independent; one can be enabled without the other.
- `enabled` must be exactly `true` to apply. `false` is a safe disabled state.
- Missing, malformed, disabled, negative, percentage-over-100, or invalid-window config grants no benefit.
- `type` accepts `PERCENTAGE`, `FIXED_AMOUNT`, and `FIXED` as an alias for `FIXED_AMOUNT`.
- No default percentage/amount is invented; `value` is required for an enabled incentive.
- `minOrderSubtotal` is checked against the original `subtotal`, not the discounted subtotal.
- Start is inclusive; end is exclusive. Missing start/end means open-ended.
- If both dates exist, `startsAt >= endsAt` is invalid.
- Absent eligibility selectors mean all items are eligible.
- Include selectors match any configured product/package/category/subcategory.
- Exclude selectors override includes.
- An exclude-only config means “all items except the excluded ones.”
- Product discounts apply only to eligible line subtotals. Shipping discounts apply to original shipping.
- If a shipping incentive has selectors, every cart item must be eligible; otherwise it does not apply.

`configVersion` is read from the JSON key `configVersion` or `version`. If neither exists, the setting row's `updatedAt` ISO timestamp is used as a fallback. Free-shipping configuration is not combined into this version yet.

---

## 4. Calculation Order

1. Validate cart and resolve `subtotal`.
2. Load `ONLINE_PAYMENT_INCENTIVES`.
3. Compute online product discount on eligible line subtotals.
4. Resolve one coupon against `discountBase = subtotal - onlinePaymentProductDiscount`. Coupon min-order remains based on original `subtotal`.
5. `discountTotal = onlinePaymentProductDiscount + couponDiscount`.
6. `thresholdBasis = subtotal - discountTotal` (never negative).
7. Resolve original shipping from `resolveShippingTariff`.
8. Evaluate free shipping using the G3 engine on `thresholdBasis`.
9. If free shipping applies, online shipping discount becomes zero with `FREE_SHIPPING_WINS`.
10. Else compute online shipping discount on `originalShipping`.
11. `shippingDiscountTotal = freeShippingDiscount + onlinePaymentShippingDiscount`.
12. `effectiveShipping = originalShipping - shippingDiscountTotal`, clamped to `[0, originalShipping]`.
13. `taxableSubtotal = thresholdBasis`.
14. `taxTotal = taxableSubtotal * TAX_RATE`; shipping is not taxed.
15. `grandTotal = taxableSubtotal + taxTotal + effectiveShipping`.
16. `totalSavings = onlinePaymentProductDiscount + couponDiscount + shippingDiscountTotal`.

All internal arithmetic uses `Prisma.Decimal`; exposed monetary values are rounded to 4 decimal places with `ROUND_HALF_UP`.

---

## 5. Result Contract

`computeCheckoutTotals` now returns:

- `subtotal`
- `eligibleProductSubtotal`
- `onlinePaymentProductDiscount`
- `couponDiscount`
- `discountTotal` — online product + coupon
- `originalShipping`
- `onlinePaymentShippingDiscount`
- `freeShippingDiscount`
- `shippingDiscountTotal`
- `effectiveShipping`
- `shippingTotal` — effective shipping for legacy compatibility
- `freeShippingApplied`
- `freeShippingReason`
- `taxableSubtotal`
- `taxTotal`
- `grandTotal`
- `totalSavings`
- `pricingConfigVersion`
- `pricingSnapshotAt`
- `incentiveSnapshot`
- `coupon`
- `onlineProductApplication`
- `onlineShippingApplication`

`discountTotal` deliberately excludes shipping discounts; `totalSavings` includes them.

---

## 6. Persistence

New guest orders persist:

- `originalShippingTotal`
- `couponDiscount`
- `onlinePaymentProductDiscount`
- `onlinePaymentShippingDiscount`
- `freeShippingDiscount`
- `taxableSubtotal`
- `totalSavings`
- `pricingConfigVersion`
- `pricingSnapshotAt`
- `incentiveSnapshot`

Existing legacy fields remain:

- `discountTotal` = online product + coupon
- `shippingTotal` = effective shipping
- `taxTotal`, `grandTotal`

`incentiveSnapshot` records:

- payment method
- config version
- calculation timestamp
- subtotal / eligible product subtotal
- product, coupon, shipping, and free-shipping amounts
- product and shipping application reason codes
- coupon type/value/base/applied amount
- combination flags: independent product/shipping, coupon-after-product, free-shipping precedence, no silent stacking

`PromotionRedemption.rulesSnapshot` now includes coupon discount type/configured value/discount base, the online product discount, and `appliedAfterOnlineProduct: true`.

---

## 7. Internal Reason Codes

Online incentive snapshot reason codes:

`APPLIED`, `PAYMENT_METHOD_COD`, `MISSING_CONFIG`, `INVALID_CONFIG`, `DISABLED`, `NOT_STARTED`, `EXPIRED`, `MIN_ORDER`, `NO_ELIGIBLE_ITEMS`, `NOT_ALL_ITEMS_ELIGIBLE`, `FREE_SHIPPING_WINS`.

No new public HTTP error code was introduced in G4. Missing/invalid incentive config is a safe zero-benefit result, not a request failure, per G1. Coupon failures keep the existing `COUPON_*` codes. Public quote/stale/incentive error mapping remains a G5 concern.

---

## 8. Deferred / Not Decided

- Automatic promotions beyond the existing coupon flow are not executed.
- `PromotionTarget`, `combinationRules`, and `allowOnDiscountedItems` remain unused because no owner decision defines them.
- No `OrderItem.discountAmount` distribution was added; G1 did not require per-item allocation.
- No quote ID / quote expiry / stale-quote check exists until G5.
- No dashboard validation or `AuditLog` for config changes exists until G6.
- `configVersion` does not yet combine `ONLINE_PAYMENT_INCENTIVES` with free-shipping settings.
- No live HTTP or browser proof; G4 proof is source + automated only.

---

## 9. Tests

Unit: `tests/unit/day13a-online-payment-incentives.test.ts` — 14 tests.

Coverage includes COD zero, product-only, shipping-only, both, disabled flags, switching, coupon-after-product, free-shipping precedence, caps, min/max, eligibility, invalid/missing config, dates, and rounding.

Integration: `tests/integration/day13a-online-payment-incentives.test.ts` — 10 tests.

Coverage includes real DB settings, COD zero, product/shipping/both, disable matrix, ONLINE→COD→ONLINE switching, coupon stacking order, expired/missing/invalid/min-order, mixed eligibility, and real guest-checkout snapshot persistence.

Verification:

- Full unit project: **24 files / 199 tests PASS**.
- Full integration project: **12 files / 68 tests PASS**.
- G3 integration + `checkout-claim` regression: **18 tests PASS**.
- `npm run typecheck` PASS.
- `npm run build` PASS.

The full suite was run with local PostgreSQL reachable; no environmental skips were counted as PASS.

---

## 10. Gate Status

- G4 is closed.
- G5 is not opened.
- No schema/migration, public API, Swagger, dashboard, quote, live proof, commit, or push was performed.
- G4 leaves G5 the quote contract and public error mapping; G6 leaves settings/audit UI; G7/G8 leave live proof.

**STOP — G4 CLOSED. AWAITING EXPLICIT OWNER APPROVAL BEFORE G5.**
