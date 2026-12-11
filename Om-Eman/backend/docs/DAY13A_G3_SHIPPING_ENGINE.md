# Day 13A — G3 Shipping Pricing & Free Shipping Engine

**Status:** `G3 CLOSED — FREE-SHIPPING ENGINE IMPLEMENTED — CHECKOUT ENFORCES IT — TESTS PASSED — G4 NOT OPENED — NO COMMIT`

**Date:** 2026-12-09

**Authority:** Owner approved G1 and explicitly authorized G3, with a stop after G3. No G4 online-payment incentive work was started.

---

## 1. Scope

G3 turns the display-only free-shipping settings into backend-enforced shipping pricing.

Implemented:

- Order-threshold free shipping.
- Product/category/package/subcategory-specific free shipping.
- Mixed-cart behavior: product-specific free shipping applies only when every cart item is eligible.
- Precedence: any free-shipping rule wins, and online shipping discount is zero in G3.
- Shipping breakdown returned by the calculation service.
- Tax/grand-total integration through the existing checkout totals service.
- Persistence of the free-shipping split on newly created guest orders.

Not implemented in G3:

- Online-payment product discount.
- Online-payment shipping discount.
- Quote/recalculation API.
- Dashboard settings UI.
- Loyalty Shipping Rewards.

`onlinePaymentShippingDiscount` is returned as zero until G4 applies the configured online-payment incentive.

---

## 2. Source Path

| Area | Source |
| --- | --- |
| Original tariff | `src/services/shipping.service.ts` — `resolveShippingTariff` remains the single tariff source |
| Free-shipping settings parser | `src/services/shipping-pricing-config.service.ts` |
| Free-shipping calculation | `src/services/shipping-pricing.service.ts` |
| Checkout totals integration | `src/services/checkout-totals.service.ts` |
| Checkout item category context | `src/services/checkout-items.service.ts` |
| Order persistence | `src/services/guest-checkout.service.ts` |

No schema change, migration, dependency, API path, or Swagger change was needed.

---

## 3. Configuration Contract

### 3.1 Order threshold

`SystemSetting` key: `FREE_SHIPPING_THRESHOLD`

```json
{
  "amount": 250,
  "enabled": true
}
```

Rules:

- `enabled: false` disables the threshold.
- Missing, malformed, or negative amount = no threshold.
- An explicit amount of `0` means every order reaches the threshold.
- Threshold basis = `subtotal - onlinePaymentProductDiscount - couponDiscount`; shipping and tax are excluded.
- In G3, `onlinePaymentProductDiscount` is zero, so the basis is `subtotal - couponDiscount`.

### 3.2 Product-specific free shipping

`SystemSetting` key: `PRODUCT_FREE_SHIPPING`

```json
{
  "enabled": true,
  "productIds": ["prod_..."],
  "productPackageIds": ["pkg_..."],
  "categoryIds": ["cat_..."],
  "subcategoryIds": ["sub_..."],
  "excludeProductIds": [],
  "excludeProductPackageIds": [],
  "excludeCategoryIds": [],
  "excludeSubcategoryIds": []
}
```

Rules:

- `enabled` must be exactly `true`.
- At least one include selector is required; selector-less config grants no benefit.
- An item is eligible when it matches any include selector and no exclude selector.
- Exclusions override includes.
- Product-specific free shipping applies only when every cart item is eligible.
- If the cart is empty or any item is ineligible, product-specific free shipping does not apply.
- Missing, disabled, malformed, or selector-less config = no benefit.

Product/package availability is still validated by checkout before pricing. A product-specific free-shipping rule cannot make an inactive or out-of-stock item sellable.

---

## 4. Calculation Order

1. Validate cart items and resolve `subtotal`.
2. Resolve coupon and `onlinePaymentProductDiscount` (zero in G3).
3. Resolve original shipping from `resolveShippingTariff`.
4. Load free-shipping settings.
5. Evaluate threshold against `subtotal - onlinePaymentProductDiscount - couponDiscount`.
6. Evaluate product-specific eligibility against every cart item.
7. Free shipping wins when either rule applies:
   - `freeShippingApplied = true`
   - `freeShippingDiscount = originalShipping`
   - `effectiveShipping = 0`
   - `onlinePaymentShippingDiscount = 0`
8. If no free-shipping rule applies:
   - `freeShippingDiscount = 0`
   - `effectiveShipping = originalShipping`
9. Tax uses `taxableSubtotal = subtotal - onlinePaymentProductDiscount - couponDiscount`.
10. `grandTotal = taxableSubtotal + taxTotal + effectiveShipping`.
11. `totalSavings = onlinePaymentProductDiscount + couponDiscount + shippingDiscountTotal`.

Precedence when both free-shipping rules match: `THRESHOLD` is recorded as the reason (the amount is identical either way).

---

## 5. Result Contract

`computeShippingPricing` returns:

- `originalShipping`
- `onlinePaymentShippingDiscount` — zero in G3
- `freeShippingDiscount`
- `shippingDiscountTotal`
- `effectiveShipping`
- `freeShippingApplied`
- `freeShippingReason` — `THRESHOLD`, `PRODUCT_ALL_ELIGIBLE`, or `null`

`effectiveShipping` is clamped so it can never be negative or exceed `originalShipping`.

Monetary outputs are rounded to 4 decimal places with `ROUND_HALF_UP` at the boundary. Internal arithmetic uses `Prisma.Decimal` only.

---

## 6. Checkout Persistence

New guest orders now persist:

- `originalShippingTotal`
- `freeShippingDiscount`
- `taxableSubtotal`
- `totalSavings`

`shippingTotal` stores the effective shipping, so an order with free shipping stores `0.0000` while still preserving the original shipping fee and discount.

`onlinePaymentProductDiscount` and `onlinePaymentShippingDiscount` remain at their `0` defaults until G4. G4/G5 will add the full incentive snapshot.

---

## 7. Tests

Unit: `tests/unit/day13a-shipping-pricing.test.ts` — 11 tests.

Coverage:

- Missing settings do not invent free shipping.
- Threshold below/equal/above boundaries.
- Threshold basis after discounts.
- Product all-eligible vs mixed cart.
- Exclusions override includes.
- Product/package/category/subcategory selectors.
- Disabled and selector-less config.
- Invalid/negative/disabled threshold.
- Threshold precedence when both rules match.
- Negative/above-original shipping safety.
- 4dp `ROUND_HALF_UP` boundary.

Integration: `tests/integration/day13a-shipping-pricing.test.ts` — 6 tests.

Coverage:

- Original shipping below threshold.
- Inactive tariff is not used and still fails with `SHIPPING_AREA_NOT_CONFIGURED`.
- Exact threshold waiver.
- Product-specific all-eligible waiver.
- Mixed cart no waiver.
- Real guest checkout persists the free-shipping split.

Verification:

- `npm run typecheck` PASS.
- Unit G3: 11/11 PASS.
- Integration G3: 6/6 PASS.
- Existing `tests/integration/checkout-claim.test.ts`: 12/12 PASS.
- `npm run build` PASS.

---

## 8. Gate Status

- G3 is closed.
- G4 is not opened.
- No online-payment incentive, quote API, dashboard, live proof, commit, or push was performed.
- Missing tariff still fails with `SHIPPING_AREA_NOT_CONFIGURED`; free shipping is never implied by a missing tariff.

**STOP — G3 CLOSED. AWAITING EXPLICIT OWNER APPROVAL BEFORE G4.**
