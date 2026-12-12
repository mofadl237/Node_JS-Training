# Day 14 G8 — Final Review & Handoff (2026-12-12)

**G8 REVIEW COMPLETE — OWNER REVIEW PENDING. Day 14 is not accepted or production ready.** G8 is the last required review gate in the Day 14 plan. It does not erase the open results from G6 and G7. `GC`, the Day 12 carry-over gate, is recommended and has not been opened.

## Scope and evidence

- The owner requested G8 after the G7 findings. This opens review and documentation. No waiver of an individual row, Day 14 acceptance, or launch approval was given.
- Baseline: `908dc8e` (`End Day 13`). The working tree includes GB backend changes, G1–G5 frontend changes, and G6/G7 evidence notes, including files still untracked. Reviewed the tracked diff and the relevant new route, contract, component and verification files in the tree. No code change, DB write, hosted media upload, dependency change, commit or deployment was made for G8.
- The checked Day 14 areas are: GB aggregate reads and active-shipment cancellation guard; v4 proxy allowlist and explicit Zod response mapping; order details and role-gated payments; order/payment/shipment/COD/invoice action wiring; aggregate refresh and state conflict handling; isolated print preview; AR/EN and motion. The existing storefront and generated backend modules are outside G8 implementation scope.

| Check | G8 result |
|---|---|
| `npm run lint` | **PASS**, 0 errors; 2 existing RHF `watch()` warnings in CategoryDialog and SubcategoryDialog. |
| `npm run check` | **PASS**, 678 code files and 1,402 keys per locale; 0 failures, 3 existing soft-size warnings. |
| `npx tsc --noEmit` | **PASS**. |
| `npm run test` | **PASS**, 27 files / 164 tests. |
| `npm run build` | **PASS**, including both locales for Orders, Order Detail, Payments and the print route. A compiled route does not establish correct rendering or printing. |
| `git diff --check -- Om-Eman` | **PASS** on the tracked diff. |

## Gate disposition

| Gate | State at handoff |
|---|---|
| G0 / GB | Completed / implemented with historical preflight and backend evidence. |
| G1–G5 | Implemented and accepted by the owner. This is separate from runtime or visual acceptance. |
| G6 | **EXECUTED — NOT PASS**: 35 PASS / 1 FAIL / 1 BLOCKED. See [live proof](DAY14_G6_LIVE_PROOF.md). |
| G7 | **EXECUTED — NOT PASS**: 48 PASS / 5 FAIL / 4 BLOCKED. Twelve unique screenshots were opened and reviewed. See [browser evidence](DAY14_G7_BROWSER_EVIDENCE.md). |
| G8 | **REVIEW COMPLETE**. The report and handoff are ready for owner review. |
| GC | Recommended carry-over; **not opened**. |

## Open findings

Runtime findings below retain their original G6/G7 evidence. The new source findings were reviewed in code and were not reproduced by a live mutation in G8.

| ID | Evidence / priority | Finding and follow-up |
|---|---|---|
| D14-F10 | G7 BROWSER + VISUAL / high | Tablet navigation absent from `md` through before `lg`; `Topbar.tsx` hides its launcher at `md`, and `DashboardShell.tsx` shows the sidebar at `lg`. Align the breakpoints and retest 768px and both sides of the breakpoint. |
| D14-F11 | G7 BROWSER + VISUAL / high | Invoice preview loses the local CSS classes in the production DOM. At 360px it overflows; print controls remain visible and output is Letter. Restore the rendering and verify AR/EN A4, hidden controls and a real multi-page invoice. |
| `STAFF-PAYMENTS-URL` | G6 BROWSER + HTTP / medium | The direct payments page shows the restricted state, but returns `200` where the plan expects `403`. Staff payment content stays hidden and the proxy rejects with `403`. Resolve the page contract and recheck both layers. |
| `PROOF-MEDIA` | G6 BLOCKED | Real image retrieval needs an authorized Cloudinary test asset. Synthetic proof record and image fallback passed; a real rendered image was not verified. |
| D14-F12 | SOURCE / medium | `lib/server/adminBody.ts` can map a malformed non-empty body to the same value as an absent body. The confirm-payment allowlist expects absent body or `{}`. Preserve the absent-body case while rejecting malformed or unsupported non-empty input before forwarding; add a boundary regression test. |
| D14-F13 | SOURCE / low | `GET /auth/me` is still in the admin proxy route table, but `adminReadTarget` has no explicit schema after the fallback was removed. The proxy maps that registered path to `500 ROUTE_NOT_ALLOWED`. Current UI/session flow uses `/api/session`; remove the redundant registry entry or add an explicit schema and coverage. |
| D14-F14 | SOURCE / medium | Order list, item and total displays still use `formatPriceAmount`, which converts decimal strings to binary numbers and rounds fractional values to two digits. This changes presentation only; server totals are authoritative. Agree on display policy and use string-safe formatting consistently with G4. |
| D14-F15 | SOURCE + G7 VISUAL / medium | Guest order cards can show `Unnamed customer` even when the order address has a recipient. The list returns/searches `Customer.firstName`/`lastName`, not the recipient snapshot; the guest checkout collects the recipient separately. Decide whether to use the snapshot as a list/search fallback without adding unrelated customer data. |

`window.confirm` was not found in the Day 14 Order/Payments components. The two existing category calls remain in `CategoriesContent.tsx`, so the repo-wide zero-confirm criterion is still open under GC. The two non-atomic category ordering writes and legacy image dialogs are also independent carry-over concerns.

## What remains after G8

1. **Finish Day 14.** Open a focused fix pass for the tablet and print defects and the pending direct-page status/input validation. Close G6/G7 with the real proof asset, authorized fixtures for the missing states, and a production-built browser retest, or record any owner-approved scope exceptions explicitly. Leave no unacknowledged failures. Request owner acceptance for Day 14 separately.
2. **GC (optional gate within Day 14).** Category enable/disable confirmation and image dialogs; atomic reorder requires a separately approved backend change. See §5 in the [Day 14 plan](DAY14_TASKS.md).
3. **Dashboard completion (separate plan).** Customers, reports, audit/search logs and document sequences; promotions/coupons, shipping settings and content/notifications/settings. Schedule after the Day 14 repair pass. The [shipping pricing gates](../../backend/docs/SHIPPING_MANAGEMENT_GATES.md) are an independent track for governorates and separate online/COD prices; do not treat operational shipment UI as shipping administration.
4. **Before production / Day 15.** Review backend rate limiting and OWNER protections, audit integrity and money-safety follow-ups, then run the release gates for CSP, SEO, Lighthouse, dark-mode polish and deployment. The multi-subcategory work still requires independent schema authorization if included in the release. See §14 in the [Day 14 plan](DAY14_TASKS.md).

**⛔ STOP — G8 (REVIEW COMPLETE, DAY 14 NOT ACCEPTED).** No G9 is defined for Day 14.
