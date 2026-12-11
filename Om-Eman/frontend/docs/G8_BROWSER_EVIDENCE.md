# Day 13A G8 — Browser Verification Evidence

**Date:** 2026-12-11

## Environment

- Frontend: production-built Next.js on `http://127.0.0.1:3005`
- Backend: test server on `http://127.0.0.1:3999`
- Database: `om_eman_g8_test_20261211t0304z`
- Host: local PostgreSQL `localhost:5432`
- Browser mode: production frontend, no Next dev HMR WebSocket
- Test cart: real test cart with package `ZZ-G8-A-20261211`

## HMR Investigation

The initial G8 browser attempts used Next development mode. Browser console
events showed failed `_next/hmr` WebSocket handshakes and stale/interrupted
checkout rendering. The stable browser rerun used `next build` followed by
`next start` on an isolated port. The stable rerun had no HMR errors.

Conclusion: the HMR blocker was the local Next dev/test environment, not the
checkout or quote implementation. A production-built test frontend removed
the HMR connection dependency and allowed cart-backed checkout verification.

## EN Desktop Verification

- Locale: `en`
- Viewport: 1440x900
- Cart loaded: 1 test item
- Governorate/city: Cairo / Nasr City
- Horizontal overflow: `0`

Initial COD quote:

- subtotal: `100.0000`
- shipping: `50.0000`
- effective shipping: `50.0000`
- online product discount: `0.0000`
- online shipping discount: `0.0000`
- tax: `14.0000`
- grand total: `164.0000`

Switched to ONLINE_TRANSFER:

- HTTP `200`
- quoteId was present
- product discount: `10.0000`
- shipping discount: `10.0000`
- effective shipping: `40.0000`
- tax: `12.6000`
- total savings: `20.0000`
- grand total: `142.6000`

The browser summary showed every backend-provided value.

## EN Final Submission

The browser submitted one test order with:

- recipient and phone test values
- Cairo / Nasr City / test street
- package quantity `1`
- `paymentMethod: "ONLINE_TRANSFER"`
- signed `quoteId` in the POST body

Final response:

- HTTP `201`
- order number: `ORD-2026-000010`
- total: `142.6000`
- payment method: `ONLINE_TRANSFER`

Persisted database evidence:

- subtotal `100.0000`
- discount total `10.0000`
- coupon discount `0.0000`
- online product discount `10.0000`
- online shipping discount `10.0000`
- effective shipping `40.0000`
- taxable subtotal `90.0000`
- tax `12.6000`
- total savings `20.0000`
- grand total `142.6000`
- `incentiveSnapshot` present
- payment status `PENDING`
- payment amount `142.6000`
- redemption count `0`

## AR Mobile Verification

- Locale: `ar`
- Viewport: 390x844
- Direction: `rtl`
- Horizontal overflow: `0`
- Real cart displayed 1 test item

COD:

- effective shipping `50.0000`
- tax `14.0000`
- grand total `164.0000`

Switched to ONLINE_TRANSFER:

- HTTP `200`
- product discount `10.0000`
- shipping discount `10.0000`
- effective shipping `40.0000`
- tax `12.6000`
- total savings `20.0000`
- grand total `142.6000`

Switched back to COD:

- HTTP `200`
- no online product/shipping discount
- effective shipping `50.0000`
- grand total `164.0000`

## Screenshots

Captured by the browser verification session:

- EN desktop checkout showing the backend-derived online-payment breakdown.
- AR mobile checkout showing the RTL layout and online-payment breakdown.
- AR mobile COD switch showing the recalculated COD totals.

The screenshots are browser-session attachments; no secret, token, or
customer PII was recorded.

## Frontend ESLint Baseline / Defect Review

Current full lint result:

- 3 errors in `frontend/tests/commerceSettingsRender.test.ts`
- 2 warnings in existing CategoryDialog RHF `watch()` usage

The three errors are React `createElement` children-prop style violations:

- `NextIntlClientProvider` receives `children` in an object.
- `ReduxProvider` receives `children` in an object.
- `MotionProvider` receives `children` in an object.

Baseline evidence:

- G6b execution report claims `npm run lint` PASS, but the test file is
  untracked and absent from Git history, so no committed pre-G6b/G7 baseline
  exists to prove that claim.
- G7 execution evidence records full lint FAIL with these 3 errors plus the
  2 existing RHF warnings.
- G7 modified-file lint passed; the G7 diff did not modify
  `commerceSettingsRender.test.ts`.

No unrelated test was modified. The issue remains G6b-era test code plus
documentation inconsistency.

## Remaining Browser/Defects

- Browser proof upload was not submitted from the browser; G8 API proof
  submission was already completed separately.
- Coupon browser apply is covered by API evidence but was not required for
  the browser closing scenario.
- Browser success redirect was not conclusively observed after submission,
  but the browser submitted HTTP 201 and the database verified the test order.
- No critical/high checkout implementation defect was found.
