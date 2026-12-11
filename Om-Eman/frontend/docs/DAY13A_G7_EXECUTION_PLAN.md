# Day 13A G7 - Checkout Recalculation UX Execution Plan

**Status:** APPROVED FOR IMPLEMENTATION — 2026-12-10

**Execution status:** IMPLEMENTATION COMPLETE — 2026-12-10

## 1. Authority and Scope

G7 consumes the existing G5 public quote API. It does not change backend,
database, migrations, dependencies, credentials, production configuration,
customer API behavior, or dashboard behavior.

The backend remains the financial source of truth. The frontend must not
calculate discounts, taxes, shipping, savings, or totals.

## 2. Contract Findings

The quote contract is:

- Request: `POST /api/store/checkout/quote`
- Request fields: strict `address`, `items`, optional `couponCode`, and
  `paymentMethod`
- Response: decimal strings plus `quoteId`, `quoteExpiresAt`, `configVersion`,
  full pricing breakdown, free-shipping information, and applied incentives
- Quote TTL: 15 minutes, but an incentive boundary can shorten it
- The final checkout endpoint is `POST /api/store/checkout`
- `quoteId` is optional in the existing backend checkout schema for backwards
  compatibility
- G7 intentionally requires a valid frontend quote before submitting from this
  checkout UI
- Backend final checkout verifies signature, expiry, payment method, cart,
  address, coupon, prices, tariffs, tax, incentive config, and free-shipping
  config when `quoteId` is supplied

Relevant source:

- `backend/src/modules/store/checkout/routes.ts`
- `backend/src/modules/store/checkout/validation.ts`
- `backend/src/services/checkout-quote.service.ts`
- `backend/src/services/checkout-quote-hash.service.ts`
- `backend/src/services/guest-checkout.service.ts`
- `backend/docs/DAY13A_G5_CHECKOUT_QUOTE.md`

## 3. Existing Implementation to Reuse

- `components/ECommerce/Checkout/*`
- `hooks/useCheckoutForm.ts`
- `hooks/useCheckoutSubmit.ts`
- `lib/checkoutForm.ts`
- `lib/checkoutError.ts`
- `store/baseApi.ts`
- `store/checkoutApi.ts`
- `validation/checkout.ts`
- `interface/checkout.ts`
- Existing `PriceTag`, `Skeleton`, `Button`, `Shake`, `BorderBeam`,
  `Spotlight`, and translation structure

The existing separate `/store/shipping/quote` and `/store/coupons/validate`
calls are superseded by the unified quote within the checkout UI. They remain
out of scope and are not deleted unless unused elsewhere.

## 4. Task Breakdown

| Task | Scope | Acceptance |
|---|---|---|
| G7-01 | Quote interfaces and Zod schemas | Strict request/result schemas and `quoteId` final-payload support |
| G7-02 | RTK Query quote mutation | `POST /store/checkout/quote` added through `store/baseApi.ts` |
| G7-03 | Quote lifecycle hook | Requotes for address/city/coupon/payment/cart; debounce; race protection; expiry |
| G7-04 | Unified coupon/shipping truth | Separate coupon/shipping preview APIs stop driving checkout totals |
| G7-05 | Complete breakdown | Original subtotal, product discount, coupon, original/effective shipping, free shipping, tax, savings, grand total |
| G7-06 | Submission guard | `quoteId` is passed and submit is blocked without a current valid quote |
| G7-07 | State handling | Loading, API failure, stale, expired, retry, and quote refresh states |
| G7-08 | Localization and layout | Complete `ar/en` keys; RTL/LTR-safe classes and responsive layout |
| G7-09 | Tests and docs | Unit tests, lint, TypeScript/check, build diagnostics, documentation sync |

## 5. Proposed Files

New:

- `hooks/useCheckoutQuote.ts`
- `tests/checkoutQuote.test.ts`

Modified:

- `interface/checkout.ts`
- `interface/index.ts` if needed
- `validation/checkout.ts`
- `validation/index.ts` if exports require updates
- `store/checkoutApi.ts`
- `hooks/useCheckoutForm.ts`
- `hooks/useCheckoutSubmit.ts`
- `lib/checkoutForm.ts`
- `lib/checkoutError.ts`
- `components/ECommerce/Checkout/CheckoutContent.tsx`
- `components/ECommerce/Checkout/CheckoutCoupon.tsx`
- `components/ECommerce/Checkout/CheckoutShipping.tsx`
- `components/ECommerce/Checkout/CheckoutSummary.tsx`
- `components/ECommerce/Checkout/CheckoutSubmit.tsx`
- `messages/ar.json`
- `messages/en.json`
- `docs/DAY13A_TASKS.md`
- `docs/PROGRESS.md`

No backend or database files are planned.

## 6. Verification Strategy

Automated:

- Zod quote request/result contract tests.
- Quote ID and payload mapping tests.
- Race/expiry/lifecycle pure helper tests where extracted.
- Stale and expired error mapping tests.
- Existing frontend unit suite.
- `npm run lint`
- `npm run check`
- `npx tsc --noEmit`
- `npm run test`
- `npm run build`
- `npx next build --webpack` only as a diagnostic if Turbopack repeats the
  diagnosed environment failure.

Behavior matrix:

- COD baseline
- Online payment product incentive
- Online payment shipping incentive
- Both incentives
- Coupon stacking
- Free-shipping threshold
- Product-specific free shipping
- Address and city changes
- Payment method switching
- Coupon apply/remove
- Cart change/remount
- Quote expiration
- Stale quote
- Quote API failure
- Final checkout with valid quote

Browser testing is conditional on a usable local/staging environment and
safe authorization. No browser pass will be claimed without real execution.

## 7. Risks and Stop Conditions

Stop and report rather than changing backend if:

- The public response is incompatible with the documented contract.
- `quoteId` validation or quote error envelopes differ at runtime.
- The backend rejects valid frontend payload shapes.
- Live DB credentials or write authorization are missing.

The frontend must keep all existing cart and checkout behavior when a quote
cannot be used. It must block submission instead of silently placing an
unquoted order.

## 8. Execution Record

### Implemented

- Strict frontend quote request/result schemas and interfaces.
- `getCheckoutQuote` RTK Query mutation through `store/baseApi.ts`.
- Quote lifecycle hook with 250 ms debounce, current-request sequencing,
  expiry detection, and no stale-response overwrite.
- Unified quote-driven coupon, shipping, tax, savings, and grand-total UI.
- Final checkout payload now carries `quoteId`.
- Submit guard blocks missing, loading, and expired quotes.
- `QUOTE_*` error codes are localized and stale/expired/API failures show a
  recalculation action.

### Verification

- Direct TypeScript check: PASS.
- Focused quote test: PASS, 3 tests.
- Full Vitest suite: PASS, 15 files / 85 tests.
- `npm run check`: PASS, 547 code files / 1072 keys per locale, 3 soft-limit
  warnings.
- G7 modified-file ESLint: PASS.
- Full ESLint: FAIL with 3 existing `react/no-children-prop` errors in
  `commerceSettingsRender.test.ts` and 2 existing RHF watch warnings.
- Turbopack production build: PASS; 96 static pages and `/ar/checkout`,
  `/en/checkout` generated.
- Local quote endpoint validation: PASS route reachability; an empty-items
  payload returned `400 VALIDATION_ERROR` with
  `"items: at least one item is required"`.
- Browser: local English/Arabic checkout route opened. Arabic is `dir=rtl`,
  English is `ltr`, both reported horizontal overflow `0`; the empty-cart
  state rendered in both locales. A cart-backed checkout and quote mutation
  were not live-tested because no safe cart fixture/authorized write was used.

### Remaining

- Valid cart-backed quote and checkout matrix is blocked until a safe API/cart
  fixture is authorized.
- COD, online incentives, coupon stacking, free shipping, payment switching,
  stale quote, and submission live behavior remain browser/API verification
  items, not source-only PASS items.
- Owner acceptance and production readiness remain pending.
