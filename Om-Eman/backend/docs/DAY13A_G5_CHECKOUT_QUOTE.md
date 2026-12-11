# Day 13A G5 — Store Quote / Recalculation API

**Status:** G5 CLOSED — 2026-12-10  
**Scope:** public backend quote endpoint + checkout quote revalidation. No UI, dashboard, schema, migration, live proof, or commit.

## Endpoint

`POST /api/store/checkout/quote`

- Public; optional customer bearer token enables customer-specific coupon eligibility.
- Rate limit: 60 requests / 15 minutes per IP.
- Request is Zod-strict: unknown fields are rejected.
- Address requires only `governorate` and `city`; shipping is the only address-dependent calculation.
- Response uses decimal strings and exposes no address, phone, coupon/promotion IDs, raw config selectors, or raw incentive snapshot.

### Request

```json
{
  "address": { "governorate": "Cairo", "city": "Nasr City" },
  "items": [{ "productPackageId": "pkg_...", "quantity": 1 }],
  "couponCode": "SAVE10",
  "paymentMethod": "ONLINE_TRANSFER"
}
```

### Response

```json
{
  "quoteId": "signed-token",
  "quoteExpiresAt": "2026-12-10T12:15:00.000Z",
  "currency": "EGP",
  "paymentMethod": "ONLINE_TRANSFER",
  "configVersion": "cfg-1",
  "subtotal": "100.0000",
  "eligibleProductSubtotal": "100.0000",
  "onlinePaymentProductDiscount": "10.0000",
  "couponDiscount": "9.0000",
  "discountTotal": "19.0000",
  "originalShipping": "50.0000",
  "onlinePaymentShippingDiscount": "10.0000",
  "freeShippingDiscount": "0.0000",
  "shippingDiscountTotal": "10.0000",
  "effectiveShipping": "40.0000",
  "freeShippingApplied": false,
  "freeShippingReason": null,
  "taxableSubtotal": "81.0000",
  "taxRateSnapshot": "0.140000",
  "taxTotal": "11.3400",
  "grandTotal": "132.3400",
  "totalSavings": "29.0000",
  "appliedIncentives": [
    {
      "kind": "ONLINE_PRODUCT",
      "applied": true,
      "reasonCode": "APPLIED",
      "discountType": "PERCENTAGE",
      "configuredValue": "10.0000",
      "appliedAmount": "10.0000"
    }
  ]
}
```

The example values are illustrative; real values always come from the shared G1/G3/G4 engine.

## Shared Calculation Path

Quote and checkout both use:

1. `loadCheckoutPackages` for the same package/product/category/bundle context.
2. `prepareCheckoutItems` for the same saleability, stock, quantity, and line-total checks.
3. `computeCheckoutTotals` for shipping, free shipping, online product/shipping incentives, coupon ordering, tax, totals, and snapshot.

There is no parallel quote formula.

## Quote Token and Staleness

- `quoteId` is a stateless HMAC-signed token (no database table or migration).
- TTL: 15 minutes, capped at the next online-incentive `startsAt` or `endsAt` boundary.
- The token binds:
  - payment method;
  - normalized governorate/city;
  - coupon code;
  - sorted normalized cart item fingerprints (`productPackageId`, product/category/subcategory IDs, quantity, unit price, line total);
  - all result amounts;
  - online incentive config/version and application state;
  - free-shipping config fingerprint;
  - tax-rate snapshot;
  - coupon identity/config/amount when a coupon applies.
- The token contains only hashes, payment method, issue/expiry time, and a random ID. It contains no PII.
- Checkout accepts optional `quoteId`. When supplied, checkout:
  1. verifies signature and expiry;
  2. rejects a different payment method;
  3. recomputes every total with the shared engine;
  4. rejects changed cart, address-shipping area, coupon, price, tariff, tax, incentive config, or free-shipping config.

Checkout never accepts client-supplied totals.

## Error Codes

| Code | HTTP | Meaning |
|---|---:|---|
| `QUOTE_INVALID` | 409 | Malformed, unsigned, tampered, or otherwise invalid token |
| `QUOTE_EXPIRED` | 409 | Token or the incentive boundary expired |
| `QUOTE_PAYMENT_METHOD_MISMATCH` | 409 | Checkout payment method differs from the quoted method |
| `QUOTE_STALE` | 409 | Recalculated input/result differs from the quote |

Existing package, coupon, shipping-area, and validation errors still surface from the shared services.

## Verification

- `tests/unit/day13a-checkout-quote-contract.test.ts`: 9 PASS — schemas, routing/docs wiring, token round-trip, tamper/expiry, payment mismatch, changed cart/address/totals, expiry cap.
- `tests/integration/day13a-checkout-quote.test.ts`: 7 PASS — full breakdown, no internal IDs/PII, COD zero, matching checkout, payment switch, changed cart, changed price, changed incentive config.
- Full unit: **25 files / 208 tests PASS**.
- Full integration: **13 files / 75 tests PASS**.
- `npx tsx scripts/verify-swagger.ts`: **131 paths / 233 operations**, spec matches live routes.
- `npm run typecheck` PASS.
- `npm run build` PASS.

## Files

- `src/services/checkout-quote.service.ts`
- `src/services/checkout-quote-token.service.ts`
- `src/services/checkout-quote-hash.service.ts`
- `src/services/checkout-items.service.ts` — shared `loadCheckoutPackages`
- `src/services/checkout-totals.service.ts` — tax-rate snapshot + shipping-pricing fingerprint
- `src/services/guest-checkout.service.ts` — quote preflight/hash revalidation
- `src/services/checkout-contracts.ts`
- `src/modules/store/checkout/{validation,controller,routes}.ts`
- `src/config/swagger-store.ts`
- Unit/integration G5 tests listed above.

## Deferred

- No quote persistence table; stateless tokens intentionally avoid a schema/migration.
- No frontend quote UI, dashboard settings, live API/browser proof, or commit.
- G6+ is not open.
