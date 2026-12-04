# Day 11 — Stabilize Day 10, then make a product sellable (Packages + storefront readiness) — Planning Document

> Written: 2026-11-28 by Claude (independent reviewer/planner, commissioned by the owner).
> **Status: PLAN ONLY — NO GATE OPENED — NO IMPLEMENTATION AUTHORIZED — PENDING OWNER DISCUSSION AND APPROVAL.**
> This file does not open any Gate, does not authorize GLM (or anyone) to implement, and does not mark Day 10 complete.
> Paths are relative to `Om-Eman/frontend/` unless prefixed with `backend/`.
> Reading chain: `AGENTS.md` → `docs/PROGRESS.md §§72–84` → `docs/DAY10_TASKS.md` → this file.
> Evidence classes are kept strictly separate everywhere: **SOURCE · AUTOMATED · API · BROWSER (DOM) · VISUAL · OWNER ACCEPTED · PRODUCTION READY**.
> No historical report was edited. Corrections to earlier PASS/FAIL labels are recorded here as an appendix (§1.5), exactly as `PROGRESS §72.3` did for Day 9.
---
## 0) Working rules inherited (not repeated in full)

1. One Gate at a time, opened by the owner **by name**. File list (no code) → implementation → checks (one command at a time) → diff + untracked review → `PROGRESS.md` entry → handoff → STOP.
2. A PASS needs an evidence file. A screenshot that nobody opened is `NOT TESTED`. **New in this plan:** screenshots are opened and described by the reviewer (this reviewer *can* open PNGs; earlier executor models could not), screenshots are hashed to catch duplicates, and DOM-simulated states do not count as state variants (§13).
3. `AGENTS.md` architecture is binding: ≤150 lines per file (hard 200), one job per file, `I`/`T` prefixes, Zod at every boundary, RTK Query for client server-state, RSC reads via `lib/server/*`, no `baseApi` in the dashboard, no new dependency without an owner decision.
4. Owner's standing preference (end of `AGENTS.md`): **architecture and files first, then style and animation decided together with the owner.** This plan keeps styling/motion in an owner-led optional Gate (G6).
5. Never touch: `.env*`, credentials, backend/DB without a separate backend authorization, `package.json` without an explicit dependency decision, git history (no reset/clean/stash/checkout; commits are the owner's call).

---

## 1) Current-state baseline (verified by this review)

### 1.1 What exists today

| Area | State | Evidence class |
|---|---|---|
| Storefront | Home, catalog, product page, search, cart, **real** checkout (COD / online transfer), track, account (email + Google UI), FAQ, wishlist (stub). | SOURCE (route table + `useCheckoutSubmit` → `POST /store/checkout`); BROWSER evidence from Days 4–8 not re-run here |
| Dashboard | Employee login (httpOnly cookie), shell (sidebar/topbar/breadcrumb), overview (no fake KPIs), **products list** (search/sort/pagination, URL state), **product create/edit form** (core fields), **status actions** (activate/archive/restore, confirm dialog). Nav entries for orders/customers/reports/payments exist but `isAvailable:false` (hidden). | SOURCE |
| Admin plumbing | Same-origin proxy `app/api/admin/[...path]`, closed allowlist: `GET /auth/me`, `GET /products`, `GET /products/:id`, `POST /products`, `PATCH /products/:id`; Origin + `Sec-Fetch-Site` check on writes; cookie → Bearer on the server; DELETE refused. | SOURCE; API rejection matrix from G3/G7 (inherited, not re-run) |
| Data in the live backend | **Demo data only**: 10 products (all `ACTIVE`, one is a bundle), 11 packages, 19 images (all `picsum.photos`), 3 categories / 4 subcategories, 1 banner, 3 FAQs, 2 static pages. `GET /store/settings`: `taxRate`, `freeShippingThreshold`, all `contact` and `social` fields are **null**. Shipping tariffs: 4 governorates (demo). | API (read-only `GET` on `localhost:3002`, this review) |
| Working tree | `HEAD = 83b5802 "End Day9 OmEman"`. **All Day 10 work is uncommitted**: `git status --short -- frontend` = 70 entries (116 with untracked files expanded), `git diff --stat` = 39 files, +2308 / −470. Backend working tree is clean. | AUTOMATED (git, this review) |
| Automated checks | `npm run check` EXIT 0 (396 code files, 701 keys/locale, 0 failures); `tsc --noEmit` EXIT 0 (both re-run by this review). `npm run lint` EXIT 0 (re-run by the audit helper). `npm run build` **not re-run** (dev server on :3001; build wipes `.next`) — inherited from G8 §84.3 (EXIT 0). | AUTOMATED |
| Tests | **No unit/integration test framework in the frontend** (`package.json` has only `lint`, `check`, `dev`, `build`, `start`). All "automated" assurance is lint + the custom `scripts/check-rules.mjs` + `tsc` + `build`. Security-critical pure logic (allowlist, body schemas, status rules) has no regression tests. | SOURCE |

### 1.2 Day 10 verdict (independent)

**Day 10 = `IMPLEMENTED IN SOURCE — AUTOMATED PASS — BROWSER DOM PASS (inherited) — VISUAL: REVIEWER-INSPECTED WITH 3 FINDINGS — NOT OWNER ACCEPTED — NOT PRODUCTION READY — CANNOT BE FULLY ACCEPTED YET.`**

| Gate | SOURCE | AUTOMATED | API | BROWSER (DOM) | VISUAL (reviewer) | OWNER | Verdict |
|---|---|---|---|---|---|---|---|
| G0 docs | ✅ | ✅ | — | — | — | — | CLOSED |
| G1 stabilization (D9-A1..A4) | ✅ | ✅ | HTTP title/robots ✅ | ✅ (g1-after.json) | owner reviewed 8 images | **ACCEPTED (visual)** | CLOSED |
| G2 Day 9 re-verification | evidence | — | — | 27 PASS / 1 BLOCKED | NOT TESTED | pending | **CLOSED WITH BLOCKED (roles)** |
| G3 write plumbing | ✅ | ✅ | rejection matrix ✅, **no valid write** | — | — | pending | CLOSED |
| G4 product form | ⚠️ defect F1 | ✅ | — | G7 (partly intercepted) | **F2/F4/F9 seen** | pending | **CLOSED WITH OPEN HIGH** |
| G5 status actions | ✅ (see F6, F10) | ✅ | PATCH success never recorded | G7 (busy/error via intercept) | dialog seen OK | pending | CLOSED, success path undocumented |
| G6 style/motion | ✅ | ✅ | — | CSS/DOM ✅ | partially seen | pending | CLOSED |
| G7 browser evidence | evidence | ✅ | 11 calls | 42 PASS / 2 BLOCKED / 0 FAIL (counts re-verified from `g7-matrix.json`: 44 rows) | 25 PNGs, **I opened 7** | pending | EXECUTED; some PASS rows contradicted visually (F2) |
| G7.1 actions polish | ✅ | ✅ | no writes | 18 cases + focus | **I opened 4; states are not visually distinct (F11)** | pending | CLOSED, evidence weak |
| G8 review | docs | ✅ | — | — | — | — | CLOSED WITH FINDINGS |

**What blocks full acceptance of Day 10:** F1 (High, source-confirmed), F2 (High UX, visually confirmed), F3 (the Day 10 goal "saved product appears in store search" is unreachable), F7 (no storefront cache invalidation), no live evidence that **Create** works end-to-end, ADMIN/STAFF role paths untested (accounts do not exist), owner visual acceptance only given for G1, and the work is uncommitted.

### 1.3 Findings (new IDs `D10-F*`; all independently verified against source, data or screenshots)

| ID | Sev | Finding | Evidence |
|---|---|---|---|
| **D10-F1** | **High** | **Submit lock never clears after a client-side validation failure, and the early return skips `preventDefault`.** `submit` sets `inFlight.current = true` (`hooks/useProductForm.ts:75-76`), the only reset is in `onValid`'s `finally` (`:108-110`); `handleInvalid` (`:65-71`) never resets it. After one invalid submit every later submit returns at `:75` **without** `event.preventDefault()` (that call lives inside RHF `handleSubmit`), and `<form onSubmit={submit} noValidate>` (`ProductForm.tsx:30-34`) has no `action`, so the browser performs a **native GET navigation** that reloads the page and discards input. The sibling hook `useCheckoutSubmit` releases the lock on the invalid path (the correct pattern). The most common error path (empty create form) triggers it. | SOURCE (confirmed by reading); **not reproduced in a browser** (G7 submitted once only) |
| **D10-F2** | **High (UX)** | **Products toolbar collapses at tablet width with the sidebar open.** The grid uses a *viewport* breakpoint (`sm:grid-cols-[minmax(0,1fr)_…]`, `ProductsToolbar.tsx:96`) but the sidebar is a fixed 256 px from `md`, leaving ~497 px of content at 768. Result (screenshots `g7-E02-list-768-ar.png`, `g7.1-ar-768-zafran-ACTIVE.png`): the search input shrinks to ~0 px, its label wraps one word per line and overlaps the sort label. Search is effectively unusable on tablets. G7 recorded E02 as **PASS** (it only checks `scrollWidth ≤ innerWidth`). Also at ≤768 the Actions column is off-screen until the table is scrolled horizontally. | VISUAL (reviewer opened both PNGs) vs BROWSER DOM "PASS" |
| **D10-F3** | Medium | **Day 10 goal "after save the product appears in store search" is not reachable.** (a) `product/service.ts:35-41,98-105` pass the DTO to Prisma unchanged — no `searchText` derivation (BE-10); only the CSV importer derives it (`productImport/service.ts:73-118`). (b) A form-created product is `DRAFT`, has no package, and the storefront requires `ACTIVE` + an `isActive && isPublished` package (`store/products/list.ts:39-44,141`). (c) **No product created through the form exists in the live data** (10 demo slugs only), so **Create has never succeeded live**. | SOURCE + API |
| **D10-F4** | Medium | **Breadcrumb shows a generic "Page" for `new`, `edit` and the product id** ("Dashboard / Products / Page / Page" in `g7-B01-edit-hydrated-en-1440.png`; "…/ صفحة" in `g7-A02-required-ar-1440.png`). G1-07 only labelled the `products` segment; the label map is built from nav links only (`DashboardBreadcrumb.tsx:7-12`). | VISUAL + SOURCE |
| **D10-F5** | Medium | **Form semantics that will cause rework once packages exist.** The edit form PATCHes the *whole* body including `status`, `productType`, `isFeatured` (`useProductForm.ts:83`) — a stale tab silently overwrites a status changed by a row action; `productType` can be switched to `PREDEFINED_BUNDLE` on a product with several packages (the DB trigger only fires on the package table); `slug` can be changed with no warning although it is the public URL; the form can set `ACTIVE`/`ARCHIVED` without timestamps. **Reclassification of G8 finding #2:** this is a design inconsistency, **not** a visibility defect — the storefront treats `publishedAt IS NULL` as published (`list.ts:42`, `store/products/service.ts:25`), and the backend accepts the combination. | SOURCE |
| **D10-F6** | Medium | **Activate re-stamps `publishedAt`.** Live data: `fenugreek` and `chili-powder` were created 2026-11-16 but have `publishedAt` = 2026-11-28; the list column shows 28/11. The "first published" date is lost on every re-activation. Needs an owner rule. | API data |
| **D10-F7** | Medium | **No storefront cache invalidation after admin writes.** Storefront reads are tagged (`store-products`, `store-product-<slug>`, `store-categories`, `store-settings`, `store-banners`; `lib/server/storeQueries.ts`) with `cacheLife("minutes")`, but **no `revalidateTag`/`updateTag` exists anywhere** in the repo. Price/stock/status edits will lag by minutes (checkout itself uses backend prices, so orders stay correct, but the owner will see stale pages and think the save failed). Installed signature verified: `revalidateTag(tag, profile \| { expire })` (`node_modules/next/dist/server/web/spec-extension/revalidate.d.ts`). | SOURCE |
| **D10-F8** | Medium (low exploitability) | **Proxy hardening gaps.** (a) `adminProductIdSchema` is `trim().min(1)` (`validation/adminProduct.ts:27`); `..`/`.` pass `encodeURIComponent` and the WHATWG URL parser collapses them, so `/api/admin/products/..` reaches the backend base path with the Bearer attached (response then fails schema; still unintended routing). (b) `app/api/session` POST (login) and DELETE (logout) skip the Origin check → login-CSRF / forced logout. (c) No `.max()` on any string in `productFormSchema` and no request-body cap. (d) `next.config.ts` has no `headers()` (no `frame-ancestors`/`nosniff`/referrer policy). (e) A malformed GET query returns 404 instead of 400 (cosmetic). | SOURCE |
| **D10-F9** | Low | **Validation UX is generic and noisy.** Every field shows the same "invalid data" message regardless of cause, and one failure announces itself three times (top banner + field text + toast) (`g7-A02-required-ar-1440.png`); schema messages are hard-coded English and never shown (`validation/adminProductForm.ts:3,7,8,13`, `useProductForm.ts:102`). | VISUAL + SOURCE |
| **D10-F10** | Low | **Dead/over-exposed code and a11y detail.** `productFormLabels.slugConflict` unused; `handleInvalid` exported but unused by `ProductForm`; `isApiError` lives in `lib/cartError.ts` and is imported by admin code; `ProductStatusAction` renders 3 dialogs per row (up to 60 per page) and disabled actions lose their accessible name (`aria-label` replaced by the "unavailable" text). | SOURCE (audit helper + my read of the hook) |
| **D10-F11** | Low | **G7.1 "state variant" screenshots prove nothing.** Four EN 768 shots (ACTIVE/ARCHIVED/DRAFT/INACTIVE) are **byte-identical** (md5 `c8cbc8ef…`), and three AR 768 shots are identical; states were simulated by editing DOM attributes on 10 `ACTIVE` rows. G8 mentioned "some identical"; counts verified here: 4 + 3. | AUTOMATED (md5) |
| **D10-F12** | Low (process) | **Undocumented live writes and PII in docs.** Product rows were modified on 2026-11-28 UTC: `turmeric` 00:49, `fenugreek` 01:20, `home-starter-bundle` 11:29 (this is the G7 exploratory PATCH; G7 said it "did not know" whether `updatedAt` moved — it did), `chili-powder` 12:45. Three of these are not described in `PROGRESS.md`; they look like owner-run tests. They are **indirect** evidence that PATCH/status paths work and are **not** accepted as evidence. Also, `PROGRESS.md §76 (line 4287)` and `§82.2 (line 4629)` contain the owner's email and employee id, contradicting the evidence rule "no email/token/password" in `DAY10_TASKS §G2`. | API data + SOURCE (grep) |
| **D10-F13** | Process | **Loss risk and no regression net.** 70 uncommitted entries since `End Day9`; no test runner for the allowlist/schemas/status rules. | git + `package.json` |

Confirmed sound (no action): httpOnly/lax cookie (`secure` in production), proxy is not an open proxy (method+path+query+body re-built from Zod output, 8 s timeouts, no client headers forwarded, backend messages never echoed), no token in URL/DOM/bundles (G7 scan, inherited), no `any`/raw colors/physical direction classes in dashboard components (grep), largest file 150 lines, `ar`/`en` parity (701 keys), no dependency drift.

### 1.4 Reviewer visual inspection record (separate from OWNER)

Opened and described by this reviewer: `g7-A02-required-ar-1440`, `g7-A06-conflict-en-1440`, `g7-B01-edit-hydrated-en-1440`, `g7-C02-confirm-dialog-ar-1440`, `g7-E02-list-768-ar`, `g7-E02-new-360-ar`, `g7-E03-theme-cinnamon-ar-1440`, `g7.1-ar-1440-zafran-ACTIVE`, `g7.1-ar-360-zafran-ACTIVE`, `g7.1-ar-768-zafran-ACTIVE`, `g7.1-ar-768-zafran-DRAFT`. Good: slug-conflict message placement, confirm dialog, 360 px create form, RTL/LTR mirroring, dark theme legibility. Defects: F2, F4, F9, F11. **Not inspected:** the remaining ~30 PNGs, the G1 owner-review images, and all four theme variants of the list. This is *reviewer* inspection, not owner acceptance.

### 1.5 Classification appendix (G7 / G7.1 labels, history untouched)

| Test | Recorded | Correct classification | Reason |
|---|---|---|---|
| G7 `E02-list-768` | PASS | **PASS (DOM) / FAIL (VISUAL, F2)** | toolbar collapsed |
| G7 `A02`/`B01` breadcrumb | not examined | FAIL (VISUAL, F4) | generic "Page" |
| G7 `A03`–`A08` "create flows" | PASS | PASS (intercepted/negative only); **no successful create exists** | F3(c) |
| G7.1 DRAFT/INACTIVE/ARCHIVED | PASS | **NOT TESTED (visual)** — DOM simulation, identical images | F11 |
| G7 `C05` | PASS | PASS for busy/error only; **success path undocumented** | F12 |
| G8 finding #2 (status vs timestamps) | MEDIUM | **LOW / design** | F5 |

---

## 2) Day 11 objective

> **At the end of Day 11 an OWNER/ADMIN can take a product from nothing to *visible and purchasable in the storefront* using only the dashboard: create the product, add one or more packages (size, price, compare-at price, stock status, visibility), and see a live "storefront readiness" checklist explaining exactly why a product is or is not visible. Changes appear in the storefront within seconds (not minutes). Products created or renamed in the dashboard are findable in store search. All of this stands on a Day 10 base whose High findings are fixed, whose live write paths have documented evidence, and whose work is committed.**

Measurable acceptance (detailed in §13): (1) F1/F2/F4/F7/F8 closed with before/after evidence; (2) a throw-away product created via the dashboard is visible on the storefront listing + detail with the entered price within 10 s of the last save; (3) it is findable via store search (needs GB); (4) price/stock/visibility edits are reflected on the storefront within 10 s; (5) AR/EN, RTL/LTR, 360/768/1024/1440, no console errors, no token exposure; (6) ADMIN/STAFF behavior tested with real accounts or explicitly `BLOCKED`.

---

## 3) Business rationale and options considered

**Business context.** Om Eman sells natural herbs/spices in Egypt. The storefront can already take real orders, but the system is in a *demo-data, unconfigured* state: no real catalog, no tax/free-shipping/contact settings, demo shipping tariffs, placeholder images. Operating loop: **catalog → publish → orders arrive → confirm payment → ship → deliver → report.** The dashboard covers only the first step, partially (product shell, no price). A product shell cannot be sold: the storefront hides any product without an active+published package (`list.ts:141`).

**What has the highest practical value now:** getting a *sellable* catalog into the system. Packages (size + price) are the missing piece and the highest-volume data entry (a spice store has several sizes per product; the CSV importer cannot do this — it is create-only, **one package per product**, rejects a repeated slug, requires raw subcategory ids, has no dry-run and no images: `productImport/service.ts:183-191,197-261`).

| Option | Value | Backend dependency | Risk / rework | Decision |
|---|---|---|---|---|
| **A. Packages + readiness checklist (+ stabilization)** | **Highest** — unblocks selling | Low (generic CRUD works; BE-10 recommended) | Low; reuses Day 10 patterns | **Chosen** |
| B. Orders & payments UI | Highest *after* launch | **High** — no status transition, no payment confirm, no filters/aggregates (BE-1/2/3/4) | **High** — a UI over raw `PATCH /orders/:id` writes no history and skews reports | Defer until the backend domain actions exist (Day 13 backend → Day 14 UI) |
| C. Images / Cloudinary first | High, not blocking (storefront has image fallback; first-by-`sortOrder` is used when no primary) | Medium; Cloudinary config unverified | Medium (direct browser upload, CSP, primary-swap race) | Day 12 (after packages) |
| D. CSV import UI | Medium (bulk load) | Medium; importer limits above | Medium — no dry-run, no multi-package | Optional Day 12+, only with a real CSV in hand |
| E. Categories CRUD / store settings | Medium | Low | Low | Day 12 |

**Why this order is not arbitrary:** every later screen (orders, reports, coupons targeting products/categories) is exercised with real data only after a real sellable catalog exists; and the proxy/registry/readiness plumbing built here is reused by images, categories and orders.

---

## 4) Scope and exclusions

### 4.1 In scope (Required)
1. **Day 10 stabilization** (F1, F2, F4, F5, F6, F8, F9/F10 as P1) — source fixes with before/after evidence.
2. **Day 10 closure evidence**: owner visual review, authorized live write verification, role accounts (or explicit BLOCKED).
3. **Backend prerequisite (separate authorization)**: BE-10 `searchText` derivation (+ backfill).
4. **Admin proxy v2**: declarative route registry, package routes, conflict-field hint, storefront cache revalidation.
5. **Product workspace**: sub-navigation, packages list (read), **storefront readiness checklist**.
6. **Package create/edit** + quick actions (stock status, visibility).
7. Browser/API/visual evidence and final review.

### 4.2 Optional
G6 owner-led style/motion pass. Vitest for pure modules (needs a dependency decision, Q-D11-8).

### 4.3 Explicitly out of scope (and why)
Images/Cloudinary upload (Day 12; config unverified) · category/subcategory CRUD (Day 12) · store settings screen (Day 12) · CSV import UI (needs a real file + importer limits known) · bundle components UI · aliases/synonyms · **DELETE of anything** (deactivate/archive only) · orders/payments/shipments/invoices/customers/coupons/reports · multi-subcategory (D15, backend-blocked) · dark-mode redesign · production deployment/seal · any backend change except the separately-authorized GB items.

---

## 5) Backend capability audit (source-verified; classification per capability)

Source: `backend/src/modules/*`, `backend/prisma/schema.prisma`, `backend/prisma/mvp/manual_constraints.sql`, read-only live `GET`s. No backend or DB access was written. File:line references come from this review and the backend audit helper; the first four were re-read by me.

| # | Capability | Class | Evidence / gap |
|---|---|---|---|
| 1 | Product create/update/get/list | **PARTIALLY SUPPORTED** | Generic CRUD (`product/{router,service,validation}.ts`). List takes only `q,page,limit,sortBy,sortOrder`; **no filter by status/subcategory/type/featured** (BE-1, `validation.ts:46-52`); raw row only, **no aggregates** (price, package count, image) (BE-4). Reads are **public and include DRAFT/ARCHIVED** (`router.ts:21-30`; `GET /api/products` answers without a token). |
| 2 | **Derived search fields (`searchText`, normalized names)** | **NOT SUPPORTED** (BE-10) | `service.ts:35-41,98-105` pass-through; importer derives (`productImport/service.ts:73-118` via `normalizeArabic`). Manually created products are invisible to `search_products`. Rename does not refresh. Aliases/category names are *not* included even by the importer (schema comment `schema.prisma:525-528` promises it). |
| 3 | Product DELETE | **PARTIALLY SUPPORTED (unsafe)** | Hard delete (`service.ts:107-109`); blocked only by `ProductPackage` Restrict; cascades images/aliases/components/targets. Not exposed by the proxy — keep it that way. |
| 4 | Package CRUD | **PARTIALLY SUPPORTED** | `productPackage/{router,validation}.ts`: public read, OWNER/ADMIN write. Fields: `productId, sku*, barcode, nameAr/En, sizeValue*, sizeUnit*(G,KG,ML,L,PIECE,PACK,OTHER), sellingPrice*, compareAtPrice, saleEndsAt, stockStatus, isActive, isPublished(default **false**), sortOrder`. Decimals are strings. **No `productId` filter** (use `q=<productId>` + client-side equality filter). **No negative-value guard** in Zod or SQL. CHECK `compareAtPrice > sellingPrice` is DB-only (`manual_constraints.sql:461-465`). No stock counter by design (MVP). |
| 5 | Bundle single-package trigger | **NEEDS INVESTIGATION (probable bug)** | `manual_constraints.sql:601-653`: `BEFORE INSERT` counts existing rows without the new one and tests `count > 1`, so a **second** package on a bundle passes (a third fails). Read from SQL, not run. Also `PATCH product.productType` is unconstrained. |
| 6 | Constraint-violation error mapping | **NEEDS INVESTIGATION** | `prisma-error.mapper.ts` maps P2002→409 `CONFLICT` (message carries the target: `"Duplicate value for: sku"`), P2003→400 `FOREIGN_KEY_ERROR`, P2000→`VALUE_TOO_LONG`. CHECK/trigger violations (SQLSTATE 23514/55000) → unverified (`DB_CONSTRAINT_ERROR` or 500). Probe with a *failing* insert (no row persists) in G3. **The proxy currently strips the message, so the UI cannot tell `sku` from `barcode` conflicts** (`adminResponse.ts:9-13`). |
| 7 | Image CRUD + Cloudinary signing | **PARTIALLY SUPPORTED** | `POST /api/uploads/sign` (OWNER/ADMIN; `kind` = product/category/banner; folder chosen server-side; signature covers folder+allowed_formats+timestamp; no size limit) returns `cloudName, apiKey, timestamp, signature, folder, allowedFormats, uploadUrl`. `ProductImage.url` is typed optional-nullable in Zod but NOT NULL in DB. At most one `isPrimary` per product (partial unique index) with **no swap logic** (409 on a second primary). Day 12 material. |
| 8 | **Cloudinary configuration readiness** | **NEEDS INVESTIGATION** | `backend/.env` has `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET` **set (non-empty)**; the cloud name **no longer equals** the value recorded as invalid on 2026-11-16 (`BACKEND_PROGRESS.md:72`). Validity is **unverified** — the owner reports the previous key was revoked. Names/lengths only were inspected; no value was printed or changed. `scripts/verify-cloudinary.ts` (uploads then deletes a real asset) must be run by the owner before Day 12. |
| 9 | Category/Subcategory CRUD | **PARTIALLY SUPPORTED** | Public read; OWNER/ADMIN write; no `categoryId`/`isActive` filters; no bulk reorder; Restrict-blocked deletes return a misleading `FOREIGN_KEY_ERROR`; deactivating hides every product beneath. Public `GET /subcategories` is capped at `limit=100` (current form loads the first 100 by `nameAr`). |
| 10 | Multi-subcategory per product | **NOT SUPPORTED** | Single `primarySubcategoryId` (`schema.prisma:512,536`); join model exists only in `prisma/legacy/`. D15 spec in `DAY10_TASKS §13`. |
| 11 | Orders list/detail | **PARTIALLY SUPPORTED (raw)** | Generic CRUD; list returns the bare row, `q` only, no status/date filters; detail needs 4–5 extra `q=<orderId>` calls (BE-1/BE-4). STAFF can read orders, customers, employees, settings (BE-6). |
| 12 | **Order status change / payment confirm / shipment & invoice actions** | **NOT SUPPORTED** (BE-2/3/9) | `PATCH /orders/:id` writes any status/timestamp with no transition map and no history; `markOrderDelivered` exists (`services/order-payment-status.service.ts:101-160`) but is **wired to no route**; `PATCH /payments/:id` does not refresh `Order.paymentStatus` and writes no audit. Reports depend on `status='DELIVERED'`. **Do not build order/payment write UI on this.** |
| 13 | Customers, coupons/promotions | **PARTIALLY SUPPORTED** | CRUD + DB CHECKs; no filters; PII readable by STAFF; no `PERCENTAGE ≤ 100` rule. |
| 14 | Reports | **PARTIALLY SUPPORTED** | 10 fixed SQL-view endpoints under OWNER/ADMIN, no date params, no KPI summary (BE-7). |
| 15 | Banners/FAQ/pages/system settings | **PARTIALLY SUPPORTED** | CRUD; public reads leak DRAFT/inactive; `StaticPage.publishedAt` not auto-set; settings have no get-by-key/upsert and no per-key JSON validation. |
| 16 | CSV product import | **PARTIALLY SUPPORTED** | Create-only, 1 package per product, duplicate slug rejected, subcategory by **id**, no dry-run, per-row (non-atomic) creates, no images; derives `searchText`. |
| 17 | Employee auth | **PARTIALLY SUPPORTED** | Login/me/JWT 7d; per-request ACTIVE re-check; **no logout/revoke, no login rate limit (BE-5), no role-escalation guard (BE-6)**. |
| 18 | Public read of unpublished catalog | **PARTIALLY SUPPORTED / RISK** | `/products`, `/product-packages`, `/banners`, `/static-pages` return drafts and unreleased prices to anyone (BE-13, new). Matters the moment the owner starts creating DRAFT products. |

### 5.1 Backend work, by priority

| ID | Item | Needed for | Priority |
|---|---|---|---|
| **BE-10** | Derive `searchText`/normalized names on product create **and** update (shared helper with the importer; refresh on rename/brand/keywords change) + one-time backfill of products with null `searchText` + a vitest for the helper. Scope: parity with importer (ar/en normalized names + keywords + brand); aliases/category names documented as follow-up. | G7 search criterion, F3 | **Required for Day 11 acceptance** (UI work does not depend on it) |
| BE-1a | `productId` filter on `/product-packages` (and later `/product-images`) via the generator | cleaner G3 read | Recommended (workaround exists: `q` + equality filter) |
| BE-11 | Fix bundle trigger off-by-one; reject `productType→PREDEFINED_BUNDLE` when >1 package | bundle correctness | Recommended before any bundle UI |
| BE-12 | Zod: `sellingPrice ≥ 0`, `sizeValue > 0`, cross-field `compareAtPrice > sellingPrice`; map SQLSTATE 23514 to 400 `CHECK_VIOLATION` | UX of package form | Recommended |
| BE-13 | Stop anonymous reads of non-public rows (filter `ACTIVE`/published or require auth on admin-oriented reads) | confidentiality of drafts | **Before the real catalog is entered** |
| BE-1/2/3/4/9 | Order/payment/shipment domain actions, filters, aggregates | Orders UI | Day 13 (backend day) |
| BE-5/6/8 | Login rate limit, OWNER protection, auto-audit | production readiness | Before launch, not Day 11 |

---

## 6) Gate-by-Gate plan

> Required Gates: G0, GB, G1, G2, G3, G4, G5, G7, G8. Optional: G6. Each Gate is opened by the owner by name and ends with `⛔ STOP`. Hours are single-developer-equivalent, excluding owner wait time.
> **Delivery shape: two sessions.** **11A = G0, GB, G1, G2** ("stabilize and unblock", ≈15.5 h). **11B = G3, G4, G5, G7, G8** ("packages", ≈30 h). A hard checkpoint sits between them: Day 10 must be closed with evidence and committed before 11B starts. **Cut line if time is short:** ship G3+G4 (read-only packages + readiness checklist) as 11B-1 and G5 as 11B-2.

### G0 — `G0 — DAY 11 PREFLIGHT` (docs only) · ~1 h
Record owner decisions Q-D11-1..9 verbatim; baseline (HEAD, status hash, entry count); confirm **Day 10 is committed by the owner** (blocker: no 11A/11B code starts on an uncommitted tree); record the §1.5 appendix in `PROGRESS.md`; note the PII lines (owner decides redaction — history is not rewritten by us). DoD: decisions Q-D11-1..4 answered; commit hash recorded. `⛔ STOP — G0`

### GB — `GB — DAY 11 BACKEND PREREQUISITES` (backend, separate authorization, may run in parallel with G1) · ~4 h
BE-10 (+backfill script, dry-run first, owner approves the live run), optionally BE-1a, BE-12; BE-13 if the owner wants it before catalog entry. Backend DoD per `backend/AGENTS.md §13` (`prisma validate`, `tsc`, `build`, `npm test`), Swagger parity (`scripts/verify-swagger.ts`), no schema/migration unless explicitly approved (BE-10/1a/12 need none). Evidence: API (create a throw-away product via Swagger/curl with owner approval → `GET /store/search?q=` finds it) — **API class only**. `⛔ STOP — GB`

### G1 — `G1 — DAY 11 DAY-10 STABILIZATION` (source) · ~7.5 h (P0 5 h + P1 2.5 h)
| Task | P | What | Files (indicative) | Verification |
|---|---|---|---|---|
| D11-G1-00 | P0 | **Reproduce F1 and F2 in a browser before touching code** (two consecutive invalid submits on `/products/new`; list at 768 with sidebar open) | evidence only | before-evidence file + opened screenshots |
| D11-G1-01 | P0 | **F1**: remove the `inFlight` ref; guard with `form.formState.isSubmitting`/mutation state; always `preventDefault`; unexport `handleInvalid` | `hooks/useProductForm.ts` | two invalid submits then a valid one all behave; no navigation reload |
| D11-G1-02 | P0 | **F2**: replace viewport `sm:` grid with a container-aware layout (or `xl:`), and make the persistent sidebar start at `lg` (Sheet below 1024) — *owner choice Q-D11-7* | `ProductsToolbar.tsx`, `Sidebar.tsx`/`DashboardShell.tsx` | measured toolbar widths at 360/768/1024/1440 + **opened** screenshots |
| D11-G1-03 | P0 | **F4**: breadcrumb labels for `new`, `edit`, `packages`; hide opaque id segments | `DashboardBreadcrumb.tsx`, `messages` | AR+EN screenshots opened |
| D11-G1-04 | P0 | **F8**: id schema (`^[A-Za-z0-9_-]{8,64}$`, no dot-only), Origin check on `/api/session` POST/DELETE, `.max()` on every string (aligned to DB column limits — *NEEDS INVESTIGATION*: read `schema.prisma` for `@db.VarChar`), 64 KB body cap, 400 vs 404 for malformed query, security headers in `next.config.ts` (`X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors`/`X-Frame-Options` on `/dashboard` and `/api/admin`; **no CSP yet** — it needs the Cloudinary decision) | `validation/adminProduct*.ts`, `app/api/session/route.ts`, `lib/server/adminOrigin.ts`, `next.config.ts` | curl matrix (see §9.4) |
| D11-G1-05 | P0 | **F5** per owner decision Q-D11-3: create always `DRAFT` and no status field; edit shows status read-only; `productType` immutable after create; slug-change warning; PATCH sends only dirty fields | `ProductSettingsFields.tsx`, `lib/productFormValues.ts`, `useProductForm.ts`, `messages` | DOM + opened screenshots |
| D11-G1-06 | P1 | **F6** per owner decision: preserve first `publishedAt` on re-activation (or keep re-stamping and label the column "last published") | `lib/productStatusActions.ts`, `adminProductStatus.ts` | unit/behavior check |
| D11-G1-07 | P1 | **F9**: per-field messages (`required`, `slugFormat`, `tooLong`), one announcement (inline + `aria-describedby`, toast only for non-field errors), focus first invalid field | `validation/adminProductForm.ts` (keys, not text), `Product*Fields.tsx`, `messages` | DOM + screenshots |
| D11-G1-08 | P1 | **F10**: delete `slugConflict` label; move `isApiError` to `lib/apiError.ts` and update imports; `ProductStatusAction` → one shared dialog per table (or per row action) and keep accessible name on disabled actions | listed files | `check` + a11y DOM |

Out of scope: any new feature. DoD: before/after evidence for F1/F2/F4/F8, `lint/check/tsc/build` green, `git diff --stat` reviewed, no ECommerce↔Dashboard imports. `⛔ STOP — G1`

### G2 — `G2 — DAY 11 DAY-10 CLOSURE EVIDENCE` (evidence only; needs owner actions) · ~3 h + owner time
1. **Owner visual review** of the Day 10 screenshots after G1 (G6, G7, G7.1 never reviewed): I prepare a numbered review sheet; the owner marks each.
2. **Authorized live write verification** with a `zz-d11-` test product (owner explicitly authorizes the writes): create (valid) → appears in list → edit → status: activate → archive → restore. Record request/response status, `updatedAt` deltas, UI toast, list refresh. **No DELETE.** (Cleanup: archive; the owner may hard-delete via Swagger if desired.)
3. **Role accounts** (Q-D11-5): owner creates one ADMIN and one STAFF test employee through Swagger/existing flows; verify STAFF sees no write controls, direct URL `/products/new` redirects, backend 403 mapped to a translated message. If not provided: row stays `BLOCKED` (never PASS).
4. Optional: disabled-employee and expired-token cases.
DoD: every row PASS/FAIL/BLOCKED/NOT TESTED with a file; Create success is no longer "unproven". `⛔ STOP — G2`

### G3 — `G3 — DAY 11 ADMIN PROXY V2 + PACKAGE PLUMBING` (no UI) · ~7 h
| Task | Content |
|---|---|
| D11-G3-01 | Split `lib/server/adminAllowlist.ts` (126 lines, already at the scaling limit) into a **declarative resource registry** `lib/server/admin/` (route types, per-resource route files, `routeTable.ts`, `resolveTarget.ts`). Behavior-preserving first (same outputs for the existing 5 routes), then add routes. |
| D11-G3-02 | New routes: `GET /product-packages` (query `q`,`limit`≤100,`sortBy`,`sortOrder` only), `GET /product-packages/:id`, `POST /product-packages`, `PATCH /product-packages/:id` (two body schemas: full update **without `productId`** — the backend update schema would otherwise let a package be moved to another product — and *quick action* — `{stockStatus}` or `{isActive,isPublished}`), `GET /categories` (readiness needs `Category.isActive`). **DELETE stays refused everywhere.** |
| D11-G3-03 | `validation/adminPackageForm.ts`: decimal-string money `^\d{1,14}(\.\d{1,4})?$` and `> 0`; `compareAtPrice > sellingPrice` cross-field; `sizeValue > 0`; `sizeUnit` enum; `sku` pattern (per Q-D11-4); `saleEndsAt` ISO nullable; booleans/enums strict; `.strict()`; max lengths. Prices on PATCH are always sent together. |
| D11-G3-04 | `lib/server/adminResponse.ts`: add an optional **whitelisted `field`** for `CONFLICT`/`VALIDATION_ERROR` (parse the backend `"Duplicate value for: sku"` message server-side; never forward the raw message). |
| D11-G3-05 | **Storefront revalidation** (`lib/server/storefrontRevalidate.ts`): after any 2xx POST/PATCH on products/packages call `revalidateTag("store-products", { expire: 0 })` and `revalidateTag("store-product-<slug>", { expire: 0 })` for the new slug **and the old slug** (pre-read `GET /products/:id` before a PATCH; for package writes resolve slug from `productId`). Fail-open: a revalidation error is logged server-side and never turns a successful write into an error. *Runtime behavior NEEDS INVESTIGATION* (verify with a live write in G7). |
| D11-G3-06 | `store/dashboardPackageEndpoints.ts` via `dashboardApi.injectEndpoints` (`dashboardApi.ts` is at 150 lines; no new reducer/store registration), tag `AdminPackages`, Zod-parsed responses; types in new `interface/dashboardPackage.ts` (`interface/dashboard.ts` is at 143). |
| D11-G3-07 | `lib/server/adminQueries.ts` (+ split file if >150): `getAdminProductPackages(productId)` (`q` + `limit=100` + equality filter + truncation flag), `getAdminCategories()`. RSC reads go server→backend directly, as for products. |
Verification: lint/check/tsc/build; **API rejection matrix** (§9.4) including DELETE, foreign origin, missing cookie, unknown field, string too long, dot-segment id; **failing-insert probes** (compareAt ≤ price, duplicate sku) to learn real backend error shapes (no row persists; owner approves); no valid write in this Gate. `⛔ STOP — G3`

### G4 — `G4 — DAY 11 PRODUCT WORKSPACE + READINESS` (read-only UI) · ~7 h
| Task | Content |
|---|---|
| D11-G4-01 | Route-based workspace (no client tabs; deep-linkable, RSC-friendly): `products/[id]/layout.tsx` is *not* used for data (cacheComponents: dynamic params must be read inside `<Suspense>`, the G1 lesson); instead a `ProductWorkspaceHeader` + `ProductSubNav` (Details · Packages; Images later) composed by each page. Existing `/edit` URL unchanged. |
| D11-G4-02 | `products/[id]/packages/page.tsx` (thin) → `PackagesSection` (RSC) → `PackagesTable` with real states: loading skeleton, error, **empty ("this product cannot be sold until it has a published package")**, success. Columns: package name/size, SKU, price (messages-based currency via `PriceTag`/`lib/price.ts`), compare-at, stock badge, visibility badge, updated, actions. Bundle note: exactly one package; components are not managed in the dashboard yet. |
| D11-G4-03 | **`lib/productReadiness.ts`** (pure): inputs product + packages + subcategory + category → ordered checks: status `ACTIVE`; publish window open; ≥1 package with `isActive && isPublished`; that package has `sellingPrice`; subcategory active; category active; advisory: has image; advisory: `searchText` present. Output typed `IReadinessCheck[]` with a `fixHref`. Mirrors the storefront rule (`backend/src/modules/store/products/list.ts:39-44,141`) — **drift risk**, so the rule is covered by tests (Q-D11-8) and the source refs are listed in §9.5. |
| D11-G4-04 | `ProductReadinessPanel` (RSC-fed, shown in the workspace header and the products list as a badge "Visible / Not visible (n issues)"). Optional: list column via one extra `GET /product-packages?limit=100` grouped client-side **only while the catalog is small**; otherwise wait for BE-4 (do not N+1). |
| D11-G4-05 | `messages` (`dashboard.packages.*`, `dashboard.readiness.*`, unit labels for G/KG/ML/L/PIECE/PACK/OTHER), skeleton `PackagesTableSkeleton`. |
Out of scope: writes. `⛔ STOP — G4`

### G5 — `G5 — DAY 11 PACKAGE FORMS + QUICK ACTIONS` (writes) · ~9 h
| Task | Content |
|---|---|
| D11-G5-01 | Routes `packages/new` and `packages/[packageId]/edit` (dedicated pages: reuse the Day 10 pattern, no new modal primitive; dialog UX can be upgraded in G6 with the owner). |
| D11-G5-02 | `components/Dashboard/Packages/Form/{PackageForm,PackageIdentityFields,PackagePriceFields,PackageSettingsFields,PackageFormFooter,MoneyInput}.tsx`, each ≤150. `MoneyInput`: `dir="ltr"`, `inputMode="decimal"`, **normalizes Arabic-Indic digits and `٫`/`٬`** (`lib/normalizeDigits.ts`) before Zod. |
| D11-G5-03 | `hooks/usePackageForm.ts` (no ref lock — lesson F1): submit → mutation → toast → invalidate `AdminPackages` → `router.refresh()` → back to the packages list; map `CONFLICT` + `field` → inline error on `sku`/`barcode`; map CHECK violation → price field error; `FOREIGN_KEY_ERROR` → translated generic. |
| D11-G5-04 | `hooks/usePackageQuickAction.ts` + `PackageQuickActions`: toggle **stock status** (one click, optimistic-free, toast) and **visibility** (writes `isActive` and `isPublished` together per Q-D11-4, confirm dialog when hiding). |
| D11-G5-05 | Bundle guard: "Add package" disabled when the product is `PREDEFINED_BUNDLE` and already has one. |
| D11-G5-06 | UI states + RTL/LTR + 360 px; role mirror (`canManageProducts`) hides controls for STAFF; STAFF direct URL redirects. |
| D11-G5-07 | Live write test (**explicit owner authorization**): add 2 packages to the `zz-d11-` product; verify storefront reflects price within 10 s. |
`⛔ STOP — G5`

### G6 — `G6 — DAY 11 STYLE & MOTION (OWNER-LED, OPTIONAL)` · ~2 h
Reuse existing tokens/wrappers only (`animate-fade-up`, `Shake`, `CountUp` for price/readiness counters is a good fit); readiness checklist reveal; dialog-vs-route UX decision for package editing; owner reviews live. No new keyframes without a reason; `motion-safe`/`motion-reduce` mandatory. `⛔ STOP — G6`

### G7 — `G7 — DAY 11 BROWSER EVIDENCE` · ~5 h
Matrix in §12. Rules: **real states, not DOM simulation**; every screenshot opened and described by the reviewer; md5 duplicate scan; evidence outside the repo (`%TEMP%`), owner-review copies in `docs/evidence/` only on request; no email/token/id in docs. `⛔ STOP — G7`

### G8 — `G8 — DAY 11 FINAL REVIEW & HANDOFF` (docs/review only) · ~2 h
See §16. `⛔ STOP — G8`

---

## 7) Dependencies and critical path

```
G0 ─► G1 ─► G2 ─► (commit checkpoint) ─► G3 ─► G4 ─► G5 ─► (G6) ─► G7 ─► G8
 └──► GB (backend, parallel to G1) ─────────────────────────────────────┘ (feeds G7 search criterion)
Owner side: commit Day 10 · decisions Q-D11-* · ADMIN/STAFF accounts · authorize live writes · run verify-cloudinary (for Day 12)
```
Critical path: G0 → G1 (F1/F2) → G2 → G3 (registry + revalidation) → G4 → G5 → G7. GB is off the UI path but on the acceptance path. D15 multi-subcategory is independent; it must **not** be coupled to Day 11, but nothing built here may assume more than one subcategory per product in a way that blocks the later change (the readiness check reads `primarySubcategoryId` only).
Parallelizable *inside* a Gate by one executor: G1-03/04/08; G3-03/04/06; G4-02/05.

---

## 8) Expected files and responsibilities (indicative; the executor lists the final plan before coding)

| Area | File | Job |
|---|---|---|
| G1 | `hooks/useProductForm.ts` (edit), `ProductsToolbar.tsx`, `Sidebar.tsx`, `DashboardShell.tsx`, `DashboardBreadcrumb.tsx`, `ProductSettingsFields.tsx`, `lib/productFormValues.ts`, `lib/apiError.ts` (new; `isApiError`), `validation/adminProduct.ts`, `validation/adminProductForm.ts`, `app/api/session/route.ts`, `next.config.ts` (headers), `messages/*` | fixes F1–F10 |
| G3 | `lib/server/admin/{routeTypes,routeTable,resolveTarget}.ts`, `lib/server/admin/routes/{authRoutes,productRoutes,packageRoutes,categoryRoutes}.ts` (replace `adminAllowlist.ts`), `lib/server/storefrontRevalidate.ts`, `lib/server/adminResponse.ts`, `app/api/admin/[...path]/route.ts` (thin), `validation/{adminPackage,adminPackageForm}.ts`, `store/dashboardPackageEndpoints.ts`, `interface/dashboardPackage.ts`, `lib/server/adminQueries.ts` (+`adminPackageQueries.ts` if >150) | registry, schemas, revalidation |
| G4 | `app/[locale]/(Dashboard)/dashboard/(protected)/products/[id]/packages/{page,loading}.tsx`, `components/Dashboard/Workspace/{ProductWorkspaceHeader,ProductSubNav,ProductReadinessPanel}.tsx`, `components/Dashboard/Packages/{PackagesSection,PackagesTable,PackageRow,PackageStockBadge,PackageVisibilityBadge}.tsx`, `lib/productReadiness.ts`, `components/Skelton/PackagesTableSkeleton.tsx` | workspace + read UI |
| G5 | `…/packages/new/page.tsx`, `…/packages/[packageId]/edit/page.tsx`, `components/Dashboard/Packages/Form/*`, `hooks/{usePackageForm,usePackageQuickAction}.ts`, `lib/{packageFormValues,normalizeDigits}.ts`, `components/Skelton/PackageFormSkeleton.tsx` | write UI |
| All | `messages/{ar,en}.json` (identical keys), `docs/PROGRESS.md` (per-Gate entries) | i18n, history |
Not touched: `store/baseApi.ts`, `components/ECommerce/**`, `.env*`, `package.json` (unless Q-D11-8 approved), backend (except GB).

---

## 9) API contracts

### 9.1 Proxy routes after G3 (closed allowlist; everything else `404 ROUTE_NOT_ALLOWED`, any `DELETE` `405`)
| Method + path | Query | Body schema | Backend target |
|---|---|---|---|
| GET `/auth/me` | none | — | `/auth/me` |
| GET `/products` | `q,page,limit,sortBy,sortOrder` | — | `/products` |
| GET `/products/:id` | none | — | `/products/:id` |
| POST `/products` | none | `productFormSchema` (strict; no `search*`, no timestamps) | `/products` |
| PATCH `/products/:id` | none | status schema ∪ update schema | `/products/:id` |
| GET `/product-packages` | `q,limit≤100,sortBy,sortOrder` | — | `/product-packages` |
| GET `/product-packages/:id` | none | — | `/product-packages/:id` |
| POST `/product-packages` | none | `packageFormSchema` (strict) | `/product-packages` |
| PATCH `/product-packages/:id` | none | `packageUpdateSchema` ∪ `packageQuickActionSchema` | `/product-packages/:id` |
| GET `/categories` | `q,page,limit` | — | `/categories` |

### 9.2 Package payload (frontend → proxy → backend, matches `createProductPackageSchema`)
`productId` (cuid, create only) · `sku` (string, unique) · `barcode?` (nullable, unique) · `nameAr?`/`nameEn?` · `sizeValue` (decimal string > 0) · `sizeUnit` (`G|KG|ML|L|PIECE|PACK|OTHER`) · `sellingPrice` (decimal string > 0) · `compareAtPrice?` (decimal string, **must be > sellingPrice**) · `saleEndsAt?` (ISO or null) · `stockStatus` (`IN_STOCK|OUT_OF_STOCK`) · `isActive` · `isPublished` · `sortOrder` (int ≥ 0). Money is always a **string** both ways (backend returns Decimal strings).

### 9.3 Error envelope from the proxy
`{ success:false, message:"", code, field? }` — `message` is always empty (no raw backend text), `field` only for whitelisted names (`slug`, `sku`, `barcode`). The UI maps `code` (+`field`) to `messages`; unknown codes → generic translated text. New `adminError` keys expected: `CONFLICT_SKU`, `CONFLICT_BARCODE`, `CHECK_VIOLATION`, `PACKAGE_NOT_FOUND`.

### 9.4 API rejection matrix to execute in G1/G3 (all without persisted writes)
no cookie → 401 · foreign `Origin`/missing `Origin`/missing `Sec-Fetch-Site` → 403 (products, packages **and `/api/session`** after G1) · unknown field → 400 · string > max → 400 · body > 64 KB → 413/400 · id `..`, `.`, `%2e%2e`, `a/b` → 400 · DELETE anywhere → 405 · `GET /products?foo=1` → 400/404 · package `compareAtPrice ≤ sellingPrice` → 400 · STAFF cookie write → backend 403 mapped to `FORBIDDEN` (when accounts exist).

### 9.5 Storefront visibility rule the readiness check mirrors
`Product.status='ACTIVE'` ∧ `(publishedAt IS NULL ∨ publishedAt ≤ now())` ∧ `Subcategory.isActive` ∧ `Category.isActive` ∧ ∃ package `isActive ∧ isPublished` (`backend/src/modules/store/products/list.ts:18-19,34-44,117-118,141`; detail: `store/products/service.ts:21-27,45`). Checkout rejects `OUT_OF_STOCK` packages (`PACKAGE_OUT_OF_STOCK`).

---

## 10) Security and validation requirements

1. Token stays httpOnly; never in URL/body/log/DOM; `baseApi` never used by the dashboard; no `localStorage`.
2. Allowlist closed by default; every write route has a **strict** body schema; unknown keys rejected; **no `search*` fields, no timestamps from the browser** except the dedicated status schema; DELETE refused.
3. Same-origin check on **every** non-GET including `/api/session`; fail closed; verify behind the real deployment host (proxy host rewriting can turn it into a permanent 403 — NEEDS INVESTIGATION at deploy time).
4. Ids validated by pattern; path built from `encodeURIComponent(validatedId)` only.
5. Body cap (64 KB) and per-field `.max()` aligned with DB limits.
6. Roles: UI mirrors (`canManageProducts`) are cosmetic; **the backend is the authority**; STAFF must be shown no write control and get a translated 403 on direct attempts. Role tests with real accounts or `BLOCKED`.
7. Money handled as strings; no float arithmetic; display via `lib/price.ts` + messages currency; never invent prices/stock numbers (MVP has no stock counter — do not add one).
8. Revalidation must be server-side only (route handler), never callable from the browser as an endpoint.
9. Security headers on dashboard routes; **CSP deferred** until Cloudinary is decided (direct browser upload needs `connect-src https://api.cloudinary.com`).
10. Evidence hygiene: no email, employee id, token, cookie values in repo docs; evidence files outside the repo.

---

## 11) Arabic/English, RTL/LTR, responsive requirements

- All strings in `messages/{ar,en}.json` with identical keys (`npm run check` enforces); ICU single braces; Arabic plurals with all six categories where counts are shown ("N issues").
- Logical utilities only (`ms-/me-/start-/end-`, `rtl:`); **numbers, SKU, barcode and money inputs are `dir="ltr"`** inside RTL pages; **normalize Arabic-Indic digits (٠-٩) and Arabic decimal/thousand separators before validation** — Egyptian keyboards will produce them.
- Currency/units from `messages` (`common.currencyEgp`; size unit labels per locale); dates via the locale formatter already used in the list.
- Responsive targets 360 / 768 / 1024 / 1440. Persistent sidebar only from `lg` (decision Q-D11-7); tables degrade by horizontal scroll with a visible affordance **and** the primary row action reachable without scrolling (or a card layout ≤768); sub-navigation scrolls horizontally on 360 without wrapping.
- Dialogs/forms: visible labels, `aria-invalid` + `aria-describedby`, focus first invalid field, Escape/focus-return, 44 px touch targets, no color-only status (badge text + icon).
- Reduced motion respected; no content hidden by `opacity:0` above the fold.

---

## 12) Automated and browser testing strategy

**Automated (each command alone, from `frontend/`):** `npm run lint` · `npm run check` · `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` · `npm run build` (restart dev server afterwards) · `git status --short --untracked-files=all` · `git diff --check` · `git diff --stat` · `git diff -- package.json package-lock.json` (non-empty ⇒ STOP unless Q-D11-8 approved). `build` is never accepted as browser evidence.

**Unit tests (decision Q-D11-8).** Recommended: add `vitest` as a dev dependency (the backend already uses it) and test only pure modules: allowlist/registry resolution, body schemas (including Arabic digits), `productReadiness`, `productStatusActions`, `normalizeDigits`. If not approved: the §9.4 curl matrix is scripted and re-run in G3/G7, and readiness rules are verified by seeded browser states.

**API (G3/G7):** rejection matrix §9.4; authorized valid writes only on `zz-d11-*` products; record status codes and `updatedAt` deltas.

**Browser (G7, Chrome CDP on `localhost:3001`, not `127.0.0.1` — HMR socket):**
| ID group | Cases |
|---|---|
| A Day 10 fixes | F1 two invalid submits then valid; F2 toolbar at 768 with sidebar; F4 breadcrumb on new/edit/packages; F8 session CSRF + dot-id |
| B Product | create valid → appears in list; edit; status transitions; slug-change warning; productType locked |
| C Packages | create 1st package; create 2nd size; edit price; compare-at ≤ price error; duplicate SKU (409 + field); quick stock toggle; quick visibility toggle (confirm); bundle one-package guard; empty state; error state (stop backend / bad id); Arabic-digit price entry |
| D Readiness | each failing check shown with a working fix link; all-green state; before/after publishing |
| E Storefront reflection | product appears in listing + detail; price change visible ≤10 s; out-of-stock flag; hidden package disappears; search finds the product (needs GB) |
| F Roles/auth | OWNER; ADMIN; STAFF (no controls, redirect, 403 mapped); invalid cookie; logout |
| G Layout | AR/EN × 360/768/1024/1440; 4 themes; reduced motion; keyboard path (Tab order, Escape, focus return) |
| H Logs | console errors = 0; network failures = 0 unexpected; token scan (URL/DOM/bundles/API) |
Test products must be **real data states** (an actual DRAFT, INACTIVE, ARCHIVED product), not DOM edits.

---

## 13) Visual evidence and owner acceptance criteria

**Visual evidence rules.** (1) Capture with the real state. (2) Reviewer opens and describes **every** screenshot used for a PASS; unopened ⇒ `NOT TESTED`. (3) md5 scan: identical images for different claimed states are rejected. (4) The sidebar-open 768 case and the 360 case are mandatory for every new screen. (5) Reviewer visual inspection is recorded separately from **OWNER ACCEPTED**; the model never writes OWNER ACCEPTED.

**Owner acceptance checklist (the owner ticks each; unticked = not accepted):**
1. Day 10 screens after G1: list/toolbar at tablet width, breadcrumb, product form (AR+EN), status dialog, themes.
2. Packages list: readability of price/stock/visibility; empty state wording; where the primary action sits on tablet/mobile.
3. Package form: field order, money input behavior with Arabic digits, error wording.
4. Readiness checklist: wording and whether it answers "why can't customers see my product?".
5. Storefront shows the entered price/size/stock correctly (AR + EN) after a save.
6. Style/motion level (only if G6 runs) — decided together, not delivered unilaterally.
Owner acceptance of Day 11 is **separate** from PRODUCTION READY (which stays **NOT READY**: BE-5/6/8/13, Cloudinary, deployment checks, D15, role tests remain).

**Definition of Done (Day 11):** all Required Gates closed with evidence · F1/F2/F4/F7/F8 closed (before/after) · F5/F6/F9/F10 closed or explicitly deferred by the owner · a product built entirely in the dashboard is visible, priced and purchasable on the storefront and findable in search (or the search row is `BLOCKED` on GB with the reason) · rejection matrix green · `lint/check/tsc/build` green · no file >200 lines (target ≤150) · no `any`/raw colors/hard-coded strings · AR=EN keys · no token exposure · no dependency drift (unless Q-D11-8) · Day 10 and Day 11 committed by the owner · visual evidence opened and described · docs synced in G8.

---

## 14) Risks and unresolved decisions

### 14.1 Risks
| ID | Risk | Mitigation |
|---|---|---|
| R-D11-LOSS | Day 10 uncommitted (70 entries) | G0 blocks on a commit; never reset/clean |
| R-D11-REVALIDATE | `revalidateTag` semantics in a route handler under `cacheComponents` unproven at runtime | G3 builds it fail-open; G7 proves/disproves it live; fallback: shorten `cacheLife` for `store-products` |
| R-D11-RULE-DRIFT | Readiness check duplicates a backend rule | §9.5 refs, unit tests, and a note that BE-4 should later expose a server-computed `isSellable` |
| R-D11-N+1 | Per-row package lookups for list badges | Do not N+1; use a single grouped read while small, BE-4 when large |
| R-D11-DRAFT-LEAK | Public API exposes DRAFT products/prices once the real catalog starts | BE-13 before data entry (owner decision) |
| R-D11-BUNDLE | Bundle trigger off-by-one + unconstrained `productType` change | UI guard now; BE-11 before any bundle UI |
| R-D11-ERRSHAPE | CHECK/trigger violations map to unknown error shapes | G3 failing-insert probes before G5 |
| R-D11-D15 | Multi-subcategory migration later changes product DTO, form and storefront queries | Keep single-subcategory assumptions isolated (one select, one readiness check); do D15 backend before category-dependent features multiply |
| R-D11-SCOPE | Pressure to add images/CSV/categories | §4.3; any addition is a new Gate |
| R-D11-ROLES | No ADMIN/STAFF accounts since Day 9 | Q-D11-5; else BLOCKED, never PASS |
| R-D11-DEVSERVER | `build` wipes `.next` while dev runs | restart after every build |
| R-D11-ESTIMATE | ~45 h is large | two-session shape + cut line (§6) |

### 14.2 Decisions needed from the owner (trade-offs are discussed in the handoff message)
| # | Decision | Recommendation |
|---|---|---|
| Q-D11-1 | Commit Day 10 now (blocker) | Yes — before G1 |
| Q-D11-2 | Real catalog loading plan: size, packages per product, CSV ready? | Decides whether D12 adds CSV UI; Day 11 proceeds regardless |
| Q-D11-3 | Product form semantics (create=DRAFT only, status via actions, productType locked after create, slug-change warning, preserve first `publishedAt`) | Approve all |
| Q-D11-4 | Package rules: SKU convention; one "Visible in store" switch writing `isActive`+`isPublished` vs two switches; no package DELETE (deactivate only) | one switch; deactivate only; SKU free-text uppercase `[A-Z0-9-]` |
| Q-D11-5 | Create ADMIN + STAFF test accounts; authorize live writes on `zz-d11-*` products | Yes |
| Q-D11-6 | Backend timing: authorize GB (BE-10 required; BE-1a/12/13 optional) before G7 | Yes, BE-10 + BE-13 |
| Q-D11-7 | Sidebar becomes persistent from `lg` (Sheet below 1024) | Yes |
| Q-D11-8 | Add `vitest` (dev dependency) for pure-logic tests | Yes |
| Q-D11-9 | Redact owner email/employee id from `PROGRESS.md §76/§82.2` (history edit) | Owner's call |

---

## 15) Estimated effort (single-developer-equivalent hours)

| Gate | Hours | Session |
|---|---:|---|
| G0 | 1 | 11A |
| GB (backend) | 4 | 11A (parallel) |
| G1 | 7.5 | 11A |
| G2 | 3 (+owner time) | 11A |
| **11A subtotal** | **15.5** | |
| G3 | 7 | 11B |
| G4 | 7 | 11B |
| G5 | 9 | 11B |
| G6 (optional) | 2 | 11B |
| G7 | 5 | 11B |
| G8 | 2 | 11B |
| **11B subtotal** | **30 (+2 optional)** | |
| **Total Required** | **≈ 45.5 h** | ≈ 5–6 working days for one developer |

---

## 16) Final review and handoff Gate (G8)

Independent review in the same method as this document: separate SOURCE/AUTOMATED/API/BROWSER/VISUAL/OWNER/PRODUCTION; re-run `lint`, `check`, `tsc`, `build`; `git status`/`diff --stat`/untracked review; size and dead-code scan; verify every Day 11 claim against files, data and **opened** screenshots; re-verify counts from JSON evidence; confirm no secrets/PII in docs; sync `AGENTS.md` (registry folder, packages domain, test runner if added), `PROGRESS.md`, this file. **Forbidden inside G8:** fixing findings, opening Day 12, marking OWNER ACCEPTED or PRODUCTION READY on the owner's behalf, committing.

---

## 17) Deferred work and reasons

| Item | Target | Reason |
|---|---|---|
| Product images + Cloudinary upload (sign → direct upload → `ProductImage`, primary swap, reorder) | Day 12 | Config unverified; needs CSP decision, primary-swap race handling, upload UX/motion design with owner; not blocking sellability |
| Category/Subcategory CRUD + `isActive` | Day 12 | Low volume (Swagger works meanwhile); depends on D15 shape for subcategories |
| Store settings screen (`TAX_RATE`, `FREE_SHIPPING_THRESHOLD`, contact, social) + shipping tariffs | Day 12 | Settings need per-key JSON validation; currently all null |
| CSV import UI (template with real subcategory ids, dry-run, multi-package) | Day 12+ | Backend importer limits; wait for D15 contract and a real CSV |
| Bundle components UI, aliases/synonyms UI | Day 12+ | Needs BE-11 and the Arabic normalizer exposed or ported |
| **Orders / payments / shipments / invoices UI** | Backend Day 13 → UI Day 14 | BE-1/2/3/4/9 missing; writing through generic `PATCH` corrupts history and reports. *If the owner's launch date is imminent, re-order and do the backend day first — see Q below.* |
| Customers, coupons/promotions, reports/KPIs, audit log screens | Day 15+ | Depend on BE-1/7/8 |
| `D15-PRODUCT-MULTI-SUBCATEGORY` | Day 15 (backend first; consider pulling the **backend** part into Day 13) | Needs join model + migration + backfill + DTO + storefront queries; no frontend simulation (`DAY10_TASKS §13`) |
| `D15-SEO-SITEMAP`, production deployment/seal, Lighthouse, dark-mode polish | Day 15 | Not related to Day 11 |
| BE-5 login rate limit, BE-6 OWNER protection/STAFF read scope, BE-8 auto-audit, logout/revoke | Before launch | Production-readiness items |
| Package/product DELETE | Not planned | Archive/deactivate is the policy (`backend/AGENTS.md §5.13`) |

✅ DAY 11 EXECUTED — G0–G8 COMPLETE — G7.1 FIXES VERIFIED — NO LIVE WRITES — NO COMMIT — AWAITING OWNER ACCEPTANCE / PRODUCTION SEAL
