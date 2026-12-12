# Day 14 G7 — Browser Evidence (2026-12-12)

**Result: 48 PASS · 5 FAIL · 4 BLOCKED — G7 NOT PASS.** The owner explicitly opened G7 after G6. The outstanding G6 results were carried forward without a waiver. G8 was not opened.

## Environment and scope

- Same isolated G6 database, test marker and three existing checkout orders: two delivered and one canceled. Production-built Next.js on localhost port `3014`, test backend on port `4014`, Chrome `158.0.8127.108` via an isolated profile.
- Role logins used the existing test accounts. No fixtures or business states were created or changed for G7. Console/network evidence came from local browser events; the two synthetic proof image requests were deliberately blocked and identified as such on retest.
- Sanitized row-by-row evidence, MD5 values, and screenshots are in the session temporary directory `d14-g7-evidence-20261212T192733Z` (`report.json` and 12 PNGs). Visible fixture identifiers and phones were masked for captures only. No raw network responses, cookies, or proof URLs in the artifacts. The print output was measured in memory and was not retained as a PDF.

## Browser and DOM matrix

| Coverage | Result |
|---|---|
| Orders and Payments, ar/en × 360/768/1024/1440 | 16 PASS: desktop rows/cards at the right breakpoints, contained desktop action cells, no body overflow. Separate tablet navigation issue below. |
| Orders filters/search | PASS: canceled status, confirmed payment, order-number search, filtered no-results and out-of-range. Unfiltered empty, multi-page results and pending/preparing fixtures **BLOCKED**. |
| Detail fixtures | PASS: Arabic online detail, COD with settlement and no invoice, canceled order with reason and no shipment. No-payment, rejected-payment and active-shipment variants **BLOCKED**. |
| Keyboard, RTL and reduced motion | PASS: rejection and proof dialogs in Arabic; reissue in English. Tab and Shift+Tab trapped, Escape worked, focus returned. Badge, timeline and pulse were static with reduced motion. Other action dialogs **BLOCKED** on terminal fixtures. |
| Roles and invalid session | PASS: OWNER/ADMIN allowed, STAFF read-only with payment restriction, invalid cookie sent to login. Direct STAFF payments HTTP `200` remains the G6 finding. |
| Themes | All four themes sampled on orders, payments, detail and print preview: theme attribute and computed colors verified; four distinct order badge backgrounds. Print-theme PASS is about selection only, not the print sheet. |
| Print | VOID preview reached in both languages. **FAIL:** Arabic preview overflow at 360 and English actual print-media result below. Real ISSUED and multi-page invoices **BLOCKED** on retained fixtures. |
| Console, network, redaction | PASS: zero uncaught exceptions, console errors and unexpected network failures after differentiating the two intentionally blocked synthetic image requests. Checked live admin response for internal fields, document for the test order tracking token, and that page JS could not read the employee cookie. |

## Reproducible findings

| ID | Finding | Confirmed evidence |
|---|---|---|
| **D14-F10** | **Tablet navigation gap.** The mobile launcher is hidden from `md`, but the desktop sidebar is hidden until `lg`. | At 768px the launcher and sidebar were both absent on Orders, Payments and Order Detail (three failed rows). At 360px the Orders drawer opened; at 1440px the desktop sidebar was visible. |
| **D14-F11** | **Invoice print styles missing in the production page.** | The preview had no CSS Module class in the rendered DOM. Arabic at 360px overflowed by `10px`. At 768px, print media matched, the Print button remained visible, and Chrome produced a `612×792 pt` Letter page instead of A4 (two failed rows). |

The G6 Cloudinary test asset was unavailable. The synthetic proof dialog was used for keyboard testing only; this does not verify retrieval of a real proof image.

## Visual review — all 12 screenshots opened

| Screenshot | Observation |
|---|---|
| `orders-ar-360.png` | RTL order tabs wrap above the stacked filters; a delivered card begins below the filters. |
| `orders-ar-360-sidebar.png` | Arabic drawer fills the phone viewport; active Orders navigation and close button are visible. |
| `orders-en-768-navigation-gap.png` | English two-column filters and order card are visible. Neither navigation launcher nor sidebar is present. |
| `payments-ar-360.png` | Arabic queue shows one pending proof, a count indicator and the order link inside the card. |
| `payments-en-768-navigation-gap.png` | English proof row, count and refresh visible; tablet menu is missing. |
| `detail-ar-360.png` | Arabic detail has delivered/paid badges, customer and address stacked. Identifiers are masked. |
| `detail-en-768-navigation-gap.png` | COD order detail header, customer and address visible without tablet navigation. |
| `print-en-768.png` | VOID content is present, but preview controls have no layout spacing and the table headings run together. |
| `print-ar-360-overflow.png` | Arabic VOID preview has no sheet padding and the crowded table reaches the viewport edge; DOM overflow measured separately. |
| `orders-attar-1440.png` | Olive theme shows desktop sidebar, filters, full orders table and visible action column. |
| `detail-cinnamon-1440.png` | Dark cinnamon theme shows delivered/paid badges and side-by-side customer/address cards. |
| `payments-hibiscus-1440.png` | Hibiscus theme shows pending proof, badge and queue count beside the visible desktop sidebar. |

All 12 files have distinct MD5s. Observations describe the captured pixels; A4 size and print controls were checked separately with Chrome print media and `Page.printToPDF`.

**⛔ STOP — G7 (EXECUTED, NOT PASS).**
