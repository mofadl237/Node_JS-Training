# Day 14 G6 — Live Proof (2026-12-12)

**Result: 35 PASS · 1 FAIL · 1 BLOCKED — G6 NOT PASS.** The owner later explicitly opened G7. This did not change either outstanding G6 row or accept G6.

## Environment and approval

- The owner accepted G5, opened G6, and explicitly authorized creating a separate local test database, temporary role accounts and tagged test writes.
- Database marker: `zz-d14-20261212T190626Z`. The schema and manual constraints were applied only after checking `current_database()` against the newly created test database. The test marker was rechecked before the matrix and database audit.
- Backend: loopback test endpoint on port `4014`. Frontend: production build and `next start` on port `3014`. Chrome used an isolated profile. No production credentials, application code or configured env files were changed.
- Same-origin login on the IPv4 numeric loopback URL returned `403` during preflight. The same browser flow against the same frontend on `localhost` succeeded. The evidence below uses `localhost` for the frontend.
- The local, sanitized row-by-row artifact is `d14-g6-evidence.json` under the session's `opencode` temporary directory. It contains no customer identifiers, object IDs, credentials, or proof URLs. Prior invoice and audit attempts remain in the artifact; the invoice retest began from the same delivered and uninvoiced order, waited for enabled dialog triggers, and passed.

## Matrix

| Row(s) | Evidence | Result | Observation |
|---|---|---|---|
| `PRE-01` | DB + HTTP | PASS | Isolated DB and marker verified; production frontend and test backend reached. |
| `AUTH-OWNER`, `AUTH-ADMIN`, `AUTH-STAFF` | Browser | PASS | Each role signed in through the real form; `/api/session` matched the expected role. |
| `CHECKOUT` | API | PASS | Three orders placed through real quote/checkout calls; two synthetic transfer proof records accepted. |
| `PROOF-MEDIA` | Browser | **BLOCKED** | No authorized test Cloudinary image available for real image retrieval. |
| `ONLINE-QUEUE`, `PROOF-FALLBACK`, `ONLINE-CONFIRM-PAYMENT` | Browser + API | PASS | Queue linked to the payment card; proof dialog handled a missing image; confirming updated the aggregate. |
| `NEG-TRANSITION`, `NEG-DOUBLE-SUBMIT`, `NEG-STALE` | Browser + API + DB | PASS | Rejected transition `409` with no added history; two clicks caused one POST; stale second employee saw a conflict notice and auto-refresh. |
| `ONLINE-PREPARE`, `NEG-ACTIVE-SHIPMENT` | Browser + API | PASS | Shipment creation with active test carrier and normalized inputs; cancellation disabled and guarded with `409`. |
| `ONLINE-{PREPARING,PICKED_UP,IN_TRANSIT,OUT_FOR_DELIVERY,DELIVERED}` | Browser + API | PASS | Every shipment step and synchronized order status matched. |
| `ONLINE-INVOICES` | Browser + API | PASS | Issued invoice with a line, voided with a reason, reissued with a new number, then voided the replacement for cleanup. |
| `PRINT-VOID-DOM`, `PRINT-OLD-LINK` | Browser | PASS | VOID preview showed the stamp; an old print link did not display the replacement. No browser print pagination or visual verdict. |
| `NEG-CANCEL-REASON`, `REJECT-FLOW` | Browser + API | PASS | Empty reason stopped before POST; reject with reason → resubmit proof record → cancel with reason. |
| `COD-PREPARE`, `COD-{PREPARING,PICKED_UP,IN_TRANSIT,OUT_FOR_DELIVERY,DELIVERED}`, `COD-SETTLE` | Browser + API | PASS | COD prefill matched order total; shipment delivered; reference recorded; collected amount equaled the COD amount and payment became confirmed. |
| `STAFF-ORDER`, `STAFF-PROXY` | Browser + API | PASS | Order read-only, empty payment details, no write controls. Payment-list proxy and order-write proxy returned `403 FORBIDDEN`. |
| `STAFF-PAYMENTS-URL` | Browser + HTTP | **FAIL** | The direct payments URL shows the restricted state without exposing payments, but the page response is `200`, not the required `403`. |
| `NEG-RAW-PATCH`, `NEG-EXPIRED-COOKIE` | Browser + API | PASS | Raw order PATCH refused with `404 ROUTE_NOT_ALLOWED`; expired test cookie rejected with `401 TOKEN_EXPIRED`, then redirect to sign-in. |
| `DB-HISTORY-AUDIT` | DB | PASS | 9 order-history and 12 shipment-history rows: no duplicates; exactly one audit match per history with the same employee. 32 audit rows total. |

## Closeout

- Two orders left `DELIVERED`, one `CANCELED`; the original and the replacement invoice are both `VOID`. Histories and audits were preserved. No DELETE or production/project-data write was used.
- Chrome reported zero uncaught runtime exceptions in the actor sessions. This is DOM/action evidence, not visual acceptance.
- Isolated frontend, backend and Chrome were stopped on ports `3014`, `4014` and `9214`. The normal frontend production build was rebuilt after the test-specific build.
- Resolve the direct URL HTTP status and obtain an authorized test asset or a written scope decision on real proof image verification before accepting G6.

**⛔ STOP — G6 (EXECUTED, NOT PASS).**
