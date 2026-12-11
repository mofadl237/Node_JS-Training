# Day 13A — G6b Commerce Settings Dashboard (Frontend)

**Status:** `G6b CLOSED — DASHBOARD UI FOR THE 4 MANAGED SETTINGS — AUTOMATED CHECKS PASSED — BROWSER NOT TESTED — TURBOPACK BUILD STILL FAILS (ENV, DIAGNOSED) — G7 NOT OPENED — NO COMMIT`

**Date:** 2026-12-10 · **Authority:** owner reviewed and accepted G6a, then explicitly opened **G6b**. No G7 checkout UI, no G8 live proof, no backend change, no schema/migration/dependency/`.env`, no commit/push.

**Backend contract:** `backend/docs/DAY13A_G6A_MERCHANT_SETTINGS.md` (the backend stays the authority; this UI mirrors its writer rules).

---

## 1. Scope

Implemented (OWNER/ADMIN only):

- Page `/{locale}/dashboard/commerce-settings` (nav item “Commerce settings” / “إعدادات التجارة”; STAFF does not see it and the page renders a translated no-access state).
- Four independent forms, each with status banner, “Enforced in checkout” badge, `configVersion` and last update in Cairo time:
  1. **Online payment — product discount** (`ONLINE_PAYMENT_INCENTIVES.product`)
  2. **Online payment — shipping discount** (`ONLINE_PAYMENT_INCENTIVES.shipping`)
  3. **Free shipping threshold** (`FREE_SHIPPING_THRESHOLD`)
  4. **Product-specific free shipping** (`PRODUCT_FREE_SHIPPING`)
- Fields: enable, type (percentage / fixed amount), value, optional minimum order and maximum discount, Africa/Cairo date window (start inclusive, end exclusive, both optional), eligibility (include/exclude × product, package, category, subcategory) with search-and-add pickers, optional audit reason.
- **Informational preview** (`Q-D13A-22`): a text summary of what the saved configuration will do (benefit, window in Cairo time, scope counts, caps, “COD never gets it”). It never computes a total, discount or price and is `null` (“complete the required fields”) until the form is valid.
- **Confirmation Dialog** (the shared `Dialog`, not `window.confirm`) before saving anything that is *enabled*; disabling saves directly. The dialog only opens after the form validates.
- Loading (`ImagesGridSkeleton` + route `loading.tsx`), error (`ErrorState` with translated code), empty/never-configured (“Not configured yet — customers get no benefit”), success/unchanged toasts, and a `Shake` on a rejected save.
- ar/en messages with identical keys (`dashboard.commerce.*`), RTL-safe logical classes, tokens only.

Not implemented: coupon/promotion/tariff UI (`Q-D13A-20`), checkout recalculation UI (G7), any new keyframe/colour/layout work (the owner decides look and motion together later; this gate only reuses `animate-fade-up`, `Shake`, `Badge`, `Button`, `Dialog`, `Input`, form controls).

## 2. Decisions applied

| ID | Applied as |
|---|---|
| Q-D13A-17/18 | The UI talks only to `/merchant-settings` through a closed proxy allowlist; STAFF has no nav item, a no-access page, and the backend returns 403 anyway |
| Q-D13A-19 | Selectors are **picked from search results** (products via `q`, packages via `q`/sku, categories, subcategories) so ids come from real rows; the backend still verifies existence (`SETTING_REFERENCE_NOT_FOUND` → translated error) |
| Q-D13A-21 | The UI never sends `configVersion`/`version` (proxy `.strict()` rejects it); it only displays the server version |
| Q-D13A-22 | Preview = text only |
| Q-D13A-23 | Enabled + value 0 is rejected client-side (and by the proxy and backend); a disabled form keeps zero |
| Q-D13A-16 | Inputs are Africa/Cairo wall time (`datetime-local`), stored/sent as UTC `…Z`; conversion in `lib/cairoTime.ts` follows the runtime tz database (UTC+2 winter, UTC+3 Egypt summer time) |

## 3. Architecture (files and single responsibilities)

| Layer | Files |
|---|---|
| Contracts | `interface/adminMerchantSettings.ts` (+ barrel) |
| Validation | `validation/adminMerchantSettingsFields.ts` (money/date/selectors), `adminMerchantSettingsPayload.ts` (writer mirror + `merchantPutBodySchema(key)`), `adminMerchantSettings.ts` (response schemas) |
| Form logic | `lib/commerceSettings/{formTypes,readStored,toPayload,buildPayloads,payloadResolver,preview,previewFromForm}.ts`, `lib/cairoTime.ts` |
| Proxy | `lib/server/admin/routes/merchantSettingsRoutes.ts` + `routeTable.ts`, `proxyTargets.ts`, `routeTypes.ts`/`resolveTarget.ts` (`parseBody` now also receives the path segments), `app/api/admin/[...path]/route.ts` (`PUT`), `adminWriteRevalidation.ts` (skip), `interface/dashboard.ts` + `lib/adminClientFetch.ts` (`PUT`) |
| Data | `lib/server/adminMerchantSettingsQueries.ts` (RSC read), `store/dashboardMerchantSettingsEndpoints.ts` (`putMerchantSetting`, tag `AdminMerchantSettings`), `hooks/useSaveMerchantSetting.ts`, `hooks/useSelectorSearch.ts`, `hooks/useFormValues.ts` |
| Route | `app/[locale]/(Dashboard)/dashboard/(protected)/commerce-settings/{page,loading,metadata}`, nav item in `components/Dashboard/data/dashboardNavLinks.ts`, `canManageCommerceSettings` in `lib/dashboardRoles.ts` |
| UI | `components/Dashboard/CommerceSettings/`: `CommerceSettingsGate` → `CommerceSettingsSection` → `CommerceSettingsContent` → `SettingSection` (+ `SettingStatusBanner`) → `IncentiveForm` / `ThresholdForm` / `ProductFreeShippingForm` with `IncentiveFields`, `DateWindowFields`, `EligibilityFields` → `SelectorPicker` → `SelectorChips`, `SettingPreview`, `SaveControls`, `FieldRow` |
| i18n | `messages/{ar,en}.json` (`dashboard.commerce.*`, `dashboard.nav.commerceSettings`, `dashboard.meta.commerce*`, `dashboard.errors.setting*`), `lib/adminError.ts` (`SETTING_REFERENCE_NOT_FOUND`, `SETTING_KEY_MANAGED`) |

All new files ≤ 106 lines. The only added `as` is the single merge in `hooks/useFormValues.ts` (overlaying `useWatch`'s deep-partial snapshot on the complete defaults); no `any`, `console`, `@ts-ignore`, hard-coded text or raw colours.

### Behaviour worth knowing

- **One key, two forms:** `ONLINE_PAYMENT_INCENTIVES` stores product + shipping together. Saving one form re-sends the other half exactly as stored (legacy numbers are normalized to decimal strings, `FIXED` → `FIXED_AMOUNT`, instants are kept untouched — no Cairo round trip). If the stored other half is invalid the UI refuses to save and tells the owner to fix/disable it first, so a save never silently drops or alters the other incentive.
- Each form is remounted only when *its own* stored value changes (key = its stored JSON), so saving product does not discard unsaved shipping edits.
- Unknown/legacy stored shapes are read tolerantly into the form; nothing is defaulted: a never-configured setting renders empty (type “Choose a type”, no value, disabled).
- Proxy and RTK both validate with the same payload schema; the backend revalidates and remains authoritative. Field-level backend messages are not forwarded by the existing proxy envelope, so server rejections surface as the translated code (`VALIDATION_ERROR`, `SETTING_REFERENCE_NOT_FOUND`, …); the common mistakes are caught client-side per field first.

## 4. Evidence

| Check | Result |
|---|---|
| `npx tsc --noEmit` | PASS |
| `npm run lint` | PASS — 0 errors, 2 warnings (the same 2 pre-existing RHF `watch()` warnings in the category dialogs) |
| `npm run check` | PASS — 546 code files, 1055 message keys per locale, 0 failures, 2 warnings (`ProductSettingsFields.tsx` 168 lines pre-existing; `interface/index.ts` 160 lines, soft limit, barrel grew by one export block) |
| `npx vitest run` (×2) | **14 files / 82 tests PASS** both runs (was 10 / 52 + 4 files / 30 tests: proxy allowlist 7, Cairo time 5, form logic 15, SSR render smoke 3) |
| `npm run build` (Turbopack) | **FAIL** — the known `0xc0000142` PostCSS child-process crash, identical to `frontend/docs/FRONTEND_BUILD_DIAGNOSIS.md`; no config/script changed |
| `npx next build --webpack` (diagnostic only) | PASS, exit 0; the route `/{locale}/dashboard/commerce-settings` (`◐` partial prerender) and `/api/admin/[...path]` are listed |
| Backend ↔ frontend contract | One-off script (not committed): frontend Zod output for incentives/threshold/product-free-shipping is accepted by the backend `parseManagedSettingValue` and comes back byte-identical; backend `toMerchantSettingState` output parses with the frontend response schemas (list and write result) |

Render smoke test (`tests/commerceSettingsRender.test.ts`): server-renders `CommerceSettingsContent` with real `messages/ar.json` and `en.json` inside `NextIntlClientProvider` — **0 missing-translation errors**, section titles in both locales, stored UTC `10:00Z` shown as Cairo `12:00` in the date input, never-configured state shows no invented values.

Evidence categories: `SOURCE` reviewed · `AUTOMATED` PASS (build ❌ env) · `API`: NOT RUN (the proxy → backend path was not exercised live; the backend half has the G6a HTTP integration test) · **`BROWSER`: NOT TESTED** — no screenshot, no real login, no interaction was run; layout, RTL appearance, theme colours, dialog focus and motion are unverified visually · `OWNER ACCEPTED` / `PRODUCTION READY`: NOT GRANTED.

## 5. Remaining blockers / open points

1. **Frontend `npm run build` (Turbopack) fails** in this environment (see the diagnosis doc); the DoD item “build green” stays FAIL until the owner decides how to resolve it.
2. **No browser proof.** Needs an OWNER/ADMIN session; plan the visual/interaction pass with the owner (this is also where look & motion are decided together).
3. **Owner open point carried over:** enabled `FREE_SHIPPING_THRESHOLD` with `amount = 0` is accepted (G3 contract) and the UI allows it with the hint “Zero means every order ships for free”.
4. **Selected-item labels:** items chosen in a previous session show their id (not the name) until picked again; resolving names needs a by-id lookup per kind (not built).
5. **Search scope:** pickers show the first 10 matches per query (`limit 10`); the owner narrows by typing.
6. G7 (checkout recalculation UX), G8 (live proof), G9 (final sync incl. `frontend/docs/PROGRESS.md`) are not opened.

**⛔ STOP — G6b CLOSED. AWAITING OWNER REVIEW AND EXPLICIT APPROVAL BEFORE G7.**
