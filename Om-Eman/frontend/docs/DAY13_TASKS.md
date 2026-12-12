# اليوم 13 — يوم الباك: دورة الطلبات (حالة الطلب · تأكيد الدفع · الشحن والفواتير · قراءات مجمّعة) — تاسكات التخطيط

> كُتب: 2026-12-07 (مراجعة Day 12 + تخطيط Day 13). المسارات نسبية لـ `Om-Eman/` إلا لو ذُكر غير كده.
> **حالة المستند: G0 CLOSED (وثائق/فحص) — GA COMPLETE (GA-01..05 ✅ 2026-12-07) — G1 COMPLETE (2026-12-07) — G2 COMPLETE (2026-12-07) — G3 COMPLETE (2026-12-07) — G4 COMPLETE (2026-12-07) — G5 COMPLETE (2026-12-08) — G7 COMPLETE (2026-12-08) — G8 COMPLETE (2026-12-09) — G6 لم يُفتح (موصى/مؤجل) — Day 13 Required Gates ✅ — NOT OWNER ACCEPTED — NO COMMIT. عقد Day 14 في `backend/docs/DAY14_HANDOFF.md`.**
> **تصحيح حالة الوثائق (D14-G0-01، 2026-12-11):** Day 13 + 13A اتضمّوا فعليًا في commit `908dc8e "End Day 13"` (223 ملف). جمل «NO COMMIT / غير مُلتزم» في السطور التاريخية مسجّلة كما كانت وقت الكتابة؛ الحالة الحالية **committed**. الـ commit مش Owner Acceptance ومش PRODUCTION READY. التفاصيل: `docs/DAY14_TASKS.md §17`.
> **سلسلة القراءة:** `frontend/AGENTS.md` → `backend/AGENTS.md` → `frontend/docs/DAY12_TASKS.md` (§1.5 + §5 + §14) → `frontend/docs/PROGRESS.md §§99–100` → **هذا الملف**.
> **فئات الأدلة (ثابتة):** `SOURCE` · `AUTOMATED` · `API` · `OWNER ACCEPTED` · `PRODUCTION READY`. (Day 13 يوم باك: مفيش BROWSER/VISUAL إلا لو الفرونت اتلمس.)
> **قاعدة Q-D12-14:** Day 13 ما يبدأش بالتوازي مع Day 12 — شرط الخروج من G0 في §6.

---

## 0) قواعد التعامل (موروثة — مش بتتكرر بالكامل)

1. Gate واحدة في المرة، المالك يفتحها **باسمها**: قايمة ملفات بلا كود ← تنفيذ ← فحوص (كل أمر لوحده) ← مراجعة diff ← تسجيل ← `⛔ STOP`.
2. PASS يحتاج دليل. `API` = رد حقيقي من الباك الشغّال؛ اختبار mock/unit مش بديل عنه (يتسجّلوا منفصلين).
3. بنية `backend/AGENTS.md`: **لا تعديل يدوي في generated modules بدون توثيق**؛ منطق الأعمال في `src/services/*.service.ts`؛ الـ controller رفيع؛ الـ service ما يبنيش HTTP response؛ كل action حسّاس = transaction + AuditLog في نفس الـ transaction؛ أي مسار جديد يتحدّث في `src/config/swagger.ts` و`npx tsx scripts/verify-swagger.ts` لازم يخضر.
4. ممنوع بدون إذن مستقل: schema/migration، dependencies، `.env*`/credentials، كتابة حية على DB، تاريخ git (الـ commit قرار المالك).
5. كل ID جديد بنفس نمط الخطة: `D13-G<n>-<nn>`.

---

## 1) مراجعة Day 12 (مستقلة — بأدلة اتشغّلت النهارده 2026-12-07)

### 1.1 الحكم

**`Day 12 = OWNER ACCEPTED (2026-12-07، حسب نطاق المراجعة الفعلي) — IMPLEMENTED LOCALLY — AUTOMATED GREEN ما عدا build — LIVE PROOF لـ G4/G5 لسه NOT RUN — الداشبورد المصادَق عليه ما اتفتحش بصريًا في G7 — NOT PRODUCTION READY — غير مُلتزم بـ commit.`**
> **فصل صريح (Q-D13-15):** قبول المالك لا يساوي Production Readiness، ولا يعوّض أي Live Proof/Browser proof لم يُنفَّذ (G4-08/G5-07 لسه NOT RUN؛ G7 لسه 18 BLOCKED).

### 1.2 فحوص اتشغّلت فعلًا (كل أمر لوحده)

| الأمر | النتيجة |
|---|---|
| `frontend: npx tsc --noEmit` | EXIT 0 |
| `frontend: npx vitest run` | 10 ملف / **52** اختبار PASS |
| `frontend: npm run check` | 509 ملف / 948 مفتاح — 0 failures، تحذير واحد (`ProductSettingsFields.tsx` = 168 سطر) |
| `frontend: npm run lint` | 0 errors، **2 warnings** (RHF `watch()` في `CategoryDialog`/`SubcategoryDialog`) |
| **`frontend: npm run build`** | ❌ **FAIL** — Turbopack `app/globals.css.css` / node `0xc0000142` (اتكرر؛ نفس G6/G7/G8) |
| `backend: npx tsc --noEmit` | EXIT 0 |
| `backend: npx vitest run` | 16 ملف / **93** اختبار PASS |
| **`backend: npx tsx scripts/verify-swagger.ts`** | ❌ **FAIL** — `MISSING FROM SPEC: POST /product-images/reorder` (live 122/225 مقابل spec 121/224) |
| `git diff --check` | ملاحظة: trailing whitespace في `frontend/components/Animation/BackToTop.tsx:41` |

### 1.3 جدول الـ Gates

| Gate | SOURCE | AUTOMATED | API/LIVE | BROWSER | OWNER | الحكم |
|---|---|---|---|---|---|---|
| G0/GB(RU1–5)/G1 | ✅ | ✅ | — | ✅ DOM | ✅ | CLOSED |
| G2 (إثبات Day 11 حيًّا) | ✅ | ✅ | ✅ حي كامل (صفر BLOCKED وظيفي) | 10 لقطات | ✅ OWNER ACCEPTED 2026-12-05 | **CLOSED** |
| G3 (proxy v3 + upload) | ✅ | ✅ | رفض بـ resolver فقط | — | ✅ | CLOSED |
| G4 (صور المنتج) | ✅ | ✅ | **NOT RUN** (G4-08) | **NOT TESTED** | ✅ reviewed | ACCEPTED (live proof NOT RUN) |
| XR-01 (reorder ذرّي) | ✅ | ✅ (7 اختبارات باك) | **NOT RUN** | — | ✅ reviewed | ACCEPTED — D12-F1 ✅ اتحلّ في GA |
| G5 (الأقسام) | ✅ | ✅ | **NOT RUN** (G5-07) | **NOT TESTED** | ✅ reviewed | ACCEPTED (live proof NOT RUN) |
| G6 (شكل وحركة) | ✅ | ✅ (build ❌) | — | **NOT TESTED** | ✅ reviewed | ACCEPTED (build/D12-F3 مفتوح) |
| G7 (أدلة متصفح) | evidence | — | read-only | **10 PASS / 0 FAIL / 18 BLOCKED / 4 NOT TESTED** | ✅ reviewed | ACCEPTED مع تسجيل 18 BLOCKED |
| G8 (مراجعة) | docs | ✅ (build ❌) | — | — | ✅ reviewed | ACCEPTED WITH FINDINGS |

الهدف الأساسي لـ Day 12 (§2 البنود 3–4: رفع صور على Cloudinary + إدارة الأقسام بدون Swagger + روابط الإصلاح تشتغل) **متنفّذ في الكود ومش مُثبت حيًّا** — نفس نمط Day 10/11 اللي G2 اتعمل أصلًا عشان يكسره.

### 1.4 الملاحظات (IDs جديدة `D12-F*` — كلها متحقق منها النهارده)

| ID | الشدة | الملاحظة | الدليل |
|---|---|---|---|
| **D12-F1** | **High** | `POST /product-images/reorder` اتكتب **يدويًا** جوه module مولَّد: صفر ذكر في `scripts/generate-modules.ts` وصفر في `src/config/swagger.ts`. النتيجة: `verify-swagger` فاشل **دلوقتي**، و`npm run modules:generate` هيمسح المسار والفرونت (`reorderProductImages`) هيكسر 404. (`set-primary` اتعمل صح عن طريق branch في المولّد — ده السابقة.) | `grep` + تشغيل `verify-swagger` |
| **D12-F2** | **High (process)** | G4-08 وG5-07 (live proof) ما اتنفذوش؛ G7 = 18/32 BLOCKED لأن مفيش OWNER/ADMIN/STAFF credentials؛ كل شاشات G4/G5/G6 المصادَق عليها (الصور، الأقسام، الجاهزية، الحركة) **ما اتفتحتش ولا مرة**. | `PROGRESS §99.8` |
| **D12-F3** | **High (tooling)** | `npm run build` فاشل ومتكرر (`0xc0000142` = فشل تهيئة DLL لـ child process الـ PostCSS). كان PASS في G4 (`§99.3`) وفاشل من G6 — السبب **غير مشخَّص**. وقت الفحص كان فيه dev server على 3001 + باك على 3002 + ~16 عملية Chrome شغالين. build أخضر بند DoD → Day 12 ما ينختمش بدونه. | تشغيل النهارده + `tasklist` |
| **D12-F4** | Medium | تعطيل القسم/الفرعي بيستخدم `window.confirm` مش حوار الـ `Dialog` الموحّد (Day 11 استخدم Dialog للإخفاء) — مخالف لـ D12-G5-04 («حوار تأكيد صريح») ولا يتترجم/يتصمّم/يتحرّك ويتجاوز الـ a11y. | `CategoriesContent.tsx:42,50` |
| **D12-F5** | Medium | ترتيب الأقسام/الفرعية لسه **2 PATCH غير ذرّيين** (نفس عيب الصور اللي XR-01 حلّه) — ولا بيشوف تكرار `sortOrder`. | `CategoriesContent.tsx:61-63` |
| **D12-F6** | Medium | عيوب G4 المعروفة لسه مفتوحة: حوارات الصور بلا focus trap/Escape/إرجاع focus/scroll lock؛ swap بين صورتين `sortOrder` متساوي = no-op صامت. | `PROGRESS §99.6` |
| **D12-F7** | Medium | Day 12 غير مُلتزم: 43 ملف tracked معدّل + ~38 مدخل untracked (frontend + backend) + ملفين مش مرتبطين (`../Day1/server.js`, `backend/Dockerfile`). commit = مسؤولية المالك (Q-D12-1) — خطر فقدان بيزيد كل يوم. | `git status` |
| **D12-F8** | Low (docs) | (أ) جدول G5 في `DAY12_TASKS` فيه D12-G5-01..07 = `TODO` رغم إن السطر فوقه بيقول «IMPLEMENTED LOCALLY»؛ (ب) فوتر `DAY12_TASKS` كان «NO IMPLEMENTATION GATE OPENED»؛ (ج) رأس `PROGRESS.md` كان «آخر تحديث §95» (الفعلي §99.9)؛ (د) ترقيم `§99.1–99.4` ثم `99.6` (مفيش 99.5)؛ (هـ) G8 كتب إن email/employee-ID لسه في PROGRESS بينما `grep` النهارده = صفر (Q-D12-13 اتنفّذ فعلًا). | قراءة + grep |
| **D12-F9** | Low | `ProductSettingsFields.tsx` = 168 سطر (soft 150)؛ `watch()` في dialogين (تحذيرين lint)؛ trailing whitespace في `BackToTop.tsx:41`؛ checkbox/textarea خام في `CategoryFields.tsx` بدل primitives. | check/lint/`diff --check` |

**مؤكَّد سليم:** XR-01 service (transaction واحدة + audit + retry على P2002/P2034 + اختبارات rollback/conflict)، `reorderProductImagesSchema` strict، لا unique على `(productId,sortOrder)` ولا CHECK على `sortOrder` في `manual_constraints.sql` (فـ swap بـ temp سليم)، صفر `any`، `ar`=`en` (948 مفتاح)، صفر تسرّب أسرار، `package.json` ما اتغيّرش ما عدا vitest المعتمد.

---

## 2) فين واقفين من الخطة

```
Day 9  ✅ مقبول        Day 10 ✅ مُلتزم (513fca2)       Day 11 ✅ مُلتزم (003ddd6)
Day 12 🟡 منفّذ محليًا — G0..G8 كلهم اتعملوا — مش مقبول — مش مُلتزم
        ├─ G2 ✅ OWNER ACCEPTED (الحي الوحيد اللي اتقفل)
        ├─ G3 ✅ مقبول
        ├─ G4/XR/G5/G6/G7 🟡 كود + اختبارات فقط، صفر إثبات حي/بصري
        └─ مفتوح: D12-F1 (swagger/generator) · F2 (live) · F3 (build) · F4/F5 (قسم) · F7 (commit)
Day 13 ⏳ الخطة مكتوبة (الملف ده) — G0 اتنفّذ — الباقي ينتظر المالك
Day 14 ⏸ UI الطلبات/المدفوعات (يعتمد على Day 13)
Day 15 ⏸ إطلاق: SEO sitemap · CSP · multi-subcategory · BE-5/6/8
```

---

## 3) هدف Day 13

> **في نهاية Day 13 الباك يقدّم «أفعال دومين» حقيقية لدورة الطلب بدل `PATCH` خام: (1) فلاتر على قوائم الطلبات/الدفعات/الشحنات/الفواتير/المنتجات (BE-1)؛ (2) `POST /orders/:id/status` بخريطة انتقالات + تاريخ + طوابع زمنية + سبب إلغاء + audit (BE-2)؛ (3) `POST /payments/:id/confirm|reject` ذرّي بـ audit وبـ `refreshOrderPaymentStatus` (BE-3)؛ (4) شحنات (إنشاء + حالات + تسوية COD) وفواتير (إصدار/إلغاء) بتاريخ (BE-9)؛ (5) قراءات مجمّعة: تفاصيل الطلب، وقائمة منتجات غنية (BE-4)؛ (6) `reorder` الصور داخل المولّد وSwagger أخضر (D12-F1)؛ و(7) إثبات API حي بدور OWNER/ADMIN/STAFF.**

**ليه الترتيب ده:** Day 14 (UI الطلبات) بيكتب فوق الباك ده؛ لو بنى فوق `PATCH` الخام الطلب يتحدّث بلا history والتقارير تتشوّه (`DAY11_TASKS §B`). نفس درس Day 12: **الأنبوب الحسّاس يتبني ويتثبّت حيًّا قبل ما نحط عليه واجهة.** والمبدأ: الـ transition map وaudit والـ transactions هي القلب، فالـ gates مرتّبة من الأقل مخاطرة (فلاتر قراءة) للأعلى (فواتير/COD).

### 3.1 خارج النطاق (وليه)
UI الطلبات (Day 14) · BE-7/8 (تقارير/audit تلقائي — مش مانع للإطلاق التجريبي) · **D15 multi-subcategory** (schema migration → إذن مالك مستقل، يفضل Day 15) · **Day 13A** (§3.2) · BE-11 (trigger الـ bundle) · CSP/نشر · أي تغيير schema.

### 3.2 Day 13A المؤجل (مرجع مستقل — لا يُحذف ولا يُنسى)
`Commerce_promotion_and_ship` يفضل **Business Requirements مرجعًا مستقلًا**. Day 13A مؤجل لما بعد Day 13 لكنه مسجّل في `PROGRESS` والـ Roadmap، ويشمل:
- Shipping Pricing (تسعير الشحن) · Online Payment Product Discount + Shipping Discount (مستقلان ويمكن معًا) · Free Shipping Threshold · Product-specific Free Shipping.
- Coupons & Promotion Stacking · Merchant Settings & Dashboard · Checkout Recalculation · Checkout UX/I18N · Automated + Live API Proof.
- Customer Loyalty Shipping Rewards (milestones، permanent free-shipping tiers، progress/reward-history UI) **مؤجل لمرحلة مستقلة — ليس ضمن Day 13A**.
- متطلبات تطوير Shipment المستقبلية (carrier API، ETA ديناميكي، إعادة محاولة تسليم) تفضل في الـ Backlog — **تدخل Day 13 فقط لو لازمة لإتمام الـ Core Lifecycle الحالي** (وهي مش لازمة).

---

## 4) تدقيق جاهزية الباك (مُتحقق من المصدر؛ بعد قراءة `src/` و`schema.prisma`)

| البند | الحالة | الدليل / الفجوة |
|---|---|---|
| BE-1 فلاتر الطلبات/الدفعات/… | **MISSING** | `moduleFilters` (`scripts/generate-modules.ts:90-103`) فيه بس ProductPackage/ProductImage/Subcategory/Category/ShippingCarrier/ShippingTariff. `IModuleFilter` (والـ metadata) يدعم `string`/`boolean` بس → **`dateRange` و`enum` أنواع جديدة**. |
| BE-2 حالة الطلب | **PARTIAL** | `markOrderDelivered` (`src/services/order-payment-status.service.ts:101-160`) بيكتب `OrderStatusHistory` ويحدّث إحصائيات العميل — **لكن بلا AuditLog**، ومش متوصّل بأي route (DELIVERED من SHIPPED/FAILED_DELIVERY فقط). مفيش خريطة انتقالات ولا أفعال. `PATCH /orders/:id` (مولَّد) بيكتب `status/paymentStatus/*At/cancelReason` بحرّية. مفيش cancel flow في أي مكان. |
| BE-3 تأكيد/رفض الدفع | **PARTIAL** | `derive/refreshOrderPaymentStatus` (`:30-76`) + `store/payments/submitProof` (audit + serializable) موجودين. **لكن** `PATCH /payments/:id` (مولَّد) بيكتب `status/confirmedAt/confirmedByEmployeeId/rejectionReason` بلا refresh ولا audit. مفيش confirm/reject actions. checkout بينشئ Paymentrow واحدة PENDING بطريقة الدفع. |
| BE-4 قراءات مجمّعة | **MISSING** | خدمات المنتج/الطلب/الدفع بترجّع صفوف خام؛ مفيش admin-view endpoints. |
| BE-9 شحنات/فواتير | **MISSING (CRUD-only)** | `shipment/service.ts` و`invoice/service.ts` = CRUD؛ `create` بيطلب الرقم من العميل (مفيش `allocateDocumentNumber`). `ShipmentStatusHistory` له create endpoint مولَّد لكن مفيش status-action flow. **موجود في المصدر:** partial unique `Invoice_orderId_issued_key` (فاتورة ISSUED واحدة/طلب)؛ **مفيش** unique لشحنة نشطة/طلب (لازم تطبيق). مفيش COD settlement، مفيش invoice issue/void. |
| BE-5 rate limit login | MISSING | `express-rate-limit` مركّب ومستخدم في store/uploads، ما عدا `auth/routes.ts`. |
| BE-6 حماية OWNER | **PARTIAL (policy)** | write routes المولَّدة أصلاً `authenticate + authorize(OWNER, ADMIN)`؛ قراءة Payment محصورة (restricted) وSTAFF يقرأ الباقي. الناقص: ADMIN ما يقدرش يدير OWNER، حماية آخر OWNER، وقفل `role/status` في PATCH. |
| Lifecycle (قرار #2) | **MISSING** | `EShipmentStatus` = PENDING, PREPARING, PICKED_UP, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED, FAILED, CANCELED. الحدث الدقيق لاستلام شركة الشحن = **`PICKED_UP`**؛ هو اللي لازم يحوّل الطلب `PREPARING→SHIPPED`. إنشاء الشحنة (`PENDING`) **ما يغيّرش** الطلب. |
| Schema | **مش محتاج migration** | enums: `EOrderStatus` (RECEIVED, CONFIRMED, PREPARING, SHIPPED, DELIVERED, CANCELED, FAILED_DELIVERY)، `EPaymentStatus` (PENDING, PROOF_UPLOADED, CONFIRMED, REJECTED, CANCELED)، `EShipmentStatus` (أعلاه)، `EInvoiceStatus` (ISSUED, VOID). history append-only محمية بـ triggers (`OrderStatusHistory`, `ShipmentStatusHistory`, `AuditLog`). |
| Day 12 RU1–5 | ✅ في المصدر | BE-12/13/14/15/17 متنفذين (93 اختبار باك). **ما عدا** `reorder` (D12-F1). |
| Swagger | ❌ أحمر | D12-F1. أي مسار جديد = تحديث يدوي لـ `swagger.ts` (سابقة RU5). |

**النقاط الثلاث (محسومة 2026-12-07):** (1) `reorder` دخل المولّد ✅ (GA)؛ (2) الأفعال/الـ aggregate reads في **preserved modules** جديدة `orderActions`/`adminViews` تتضاف لـ `PRESERVED_MODULE_FOLDERS` + mount في `src/modules/index.ts` ✅ (Q-D13-8)؛ (3) `PATCH` على `orders/payments/shipments/invoices` يتقفل على حقول الحالة/الأرقام/الطوابع/المراجعة ✅ (Q-D13-3).

---

## 5) الـ Gates

> Required = G0 · GA · G1 · G2 · G3 · G4 · G5 · G7 · G8. **Recommended** = G6 (BE-5/6). كل Gate يفتحها المالك باسمها وتنتهي بـ `⛔ STOP`. ساعات مطوّر واحد بدون انتظار المالك.
> **Cut line لو الوقت ضاق:** 13-1 = G0 + GA + G1 + G2 + G3 (حالة الطلب والدفع — اللي بيفتح Day 14 للطلبات). 13-2 = G4 + G5. G6 يتأجل لـ Day 15.

### G0 — `G0 — DAY 13 PREFLIGHT` (وثائق/فحص فقط) · ~1.5h — **EXECUTED 2026-12-07**
| Task | P | ما يتعمل | الحالة |
|---|---|---|---|
| D13-G0-01 | P0 | مراجعة Day 12 بأدلة (§1) + فحوص آلية | ✅ DONE |
| D13-G0-02 | P0 | تدقيق جاهزية الباك لـ BE-1/2/3/4/9 (§4) | ✅ DONE |
| D13-G0-03 | P0 | كتابة الخطة والـ Gates والقرارات (الملف ده) + تحديث رأس `PROGRESS.md` + تصحيح فوتر `DAY12_TASKS` | ✅ DONE |
| D13-G0-04 ✅ | P0 | **شرط الخروج لـ Q-D12-14:** المالك راجع Day 12 فعليًا وأكّد اعتماده (2026-12-07) — **بلا جلسة إغلاق حيّة**. الاعتماد ده على **نطاق المراجعة الفعلي** فقط، ولا يعني PRODUCTION READY ولا يعوّض Live Proof (G4-08/G5-07 لسه NOT RUN) | ✅ CLOSED (Owner acceptance مسجّل في §6 و`DAY12_TASKS`) |
| D13-G0-05 | P0 | **D12-F3 (فرونت، مش مانع لباك Day 13):** تشخيص build — اقفل dev server/Chrome ثم `npm run build`؛ لو فشل جرّب `next build --webpack` (تشخيص فقط، بلا تعديل config بدون إذن) | ⏳ DEFERRED إلى Day 14 |
| D13-G0-06 ✅ | P1 | المالك يجاوب Q-D13-1..12 (§6) | ✅ CLOSED — الأجوبة في §6 (2026-12-07) |
DoD: الوثائق متزامنة؛ لا كود/API/DB. `⛔ STOP — G0`

### GA — `GA — DAY 12 BACKEND CARRY-OVER (D12-F1)` (باك، بلا schema) · ~3h — **COMPLETE 2026-12-07 (GA-01..05 ✅)**
| Task | P | ما يتعمل | القبول |
|---|---|---|---|
| D13-GA-01 ✅ | P0 | نقل `reorder` للمولّد: branch `modelName === "ProductImage"` يطلّع `reorderProductImagesSchema` + method في الـ service + controller + route (قبل `/:id`) زي سابقة set-primary | `npm run modules:generate` ما يغيّرش حاجة في `productImage/*` غير اللي في الـ working tree (diff فاضي بعد التوليد) |
| D13-GA-02 ✅ | P0 | إضافة `/product-images/reorder` لـ `src/config/swagger.ts` (request strict `imageIdA/imageIdB` + 200/400/404/409) | `npx tsx scripts/verify-swagger.ts` أخضر (live paths/operations = spec) |
| D13-GA-03 ✅ | P1 | توثيق في `backend/docs/BACKEND_PROGRESS.md` (RU6) + `CHANGELOG.md` | سطر واضح، بلا تعديل تاريخي |
| D13-GA-04 ✅ | P1 | **قرار المالك: re-number داخل Transaction عند تساوي `sortOrder`.** الـ branch بيعمل renumber لكل صور المنتج 0..n-1 (ترتيب ثابت: sortOrder ثم createdAt ثم id) ويعكس موضع A/B ثم يكتب audit بـ `renumbered:true`؛ الاختبار بيرفض أي silent no-op | ✅ اختبار `renumbers … no silent no-op` أخضر (7/7 في الملف) |
| D13-GA-05 ✅ | P1 | **قرار المالك: عزل Integration مع توازي Unit.** `vitest.config.ts` بقى مشروعين inline: `unit` (متوازي) و`integration` (`fileParallelism:false`) | ✅ تشغيلتين افتراضيتين متتاليتين خضر |

**Verification (اتشغّلت 2026-12-07):** `modules:generate` (41 module؛ 40 بلا تغيير، و`productImage` validation/controller/router **متطابقة بايت-بايت**، و`service.ts` اختلافه الوحيد هو reorder tie-branch) · `verify-swagger` ✅ **122/225 = live** · `tsc` ✅ · `build` ✅ · `prisma validate` ✅ · `vitest` **16 ملف/94 اختبار** ✅ في **تشغيلتين متتاليتين** (unit متوازي + integration متسلسل).
**اكتشاف D13-F1 (اتحلّ في GA-05):** تشغيلتين افتراضيتين قبل التعديل فشل في كل واحدة ملف integration مختلف (`checkout-claim` ثم `module-filters`)، وبيعدّوا لوحدهم — الـ DB المشتركة + pool صغير. العزل الاتحلّ بـ `fileParallelism:false` للـ integration فقط.
`⛔ STOP — GA`

### G1 — `G1 — BE-1 FILTERS` (المولّد) · ~4h
> **نطاق G1 بعد استبعاد الموجود:** المولّد عنده فلاتر `string`/`boolean` لستة موديولات بالفعل (`ProductPackage/ProductImage/Subcategory/Category/ShippingCarrier/ShippingTariff`) — **مش هنعيدها**. الشغل الجديد = نوعين (`dateRange` و`enum`) + إضافات الموديولات التسعة الناقصة + Swagger + الاختبارات. مفيش حاجة تتكرر من RU2.
| Task | ما يتعمل |
|---|---|
| D13-G1-01 ✅ | توسيع `IModuleFilter` (المولّد + `module-metadata.ts`) بنوع `dateRange` (`createdFrom`/`createdTo` → `gte`/`lte` على `createdAt`، ISO مفحوص بـ Zod، `from ≤ to`) + `enum` (قيم الـ Prisma enum بالضبط) |
| D13-G1-02 ✅ | `moduleFilters`: **Order** (`status`, `paymentStatus`, `customerId`, `createdFrom/To`) · **Payment** (`status`, `orderId`, `method`) · **Shipment** (`status`, `orderId`) · **Invoice** (`status`, `orderId`) · **Product** (`status`, `primarySubcategoryId`, `isFeatured`, `productType`) · **OrderItem** (`orderId`, `productId`) · **InvoiceLine** (`invoiceId`) · **OrderStatusHistory** (`orderId`) |
| D13-G1-03 ✅ | `modules:generate` + Swagger query params (يدوي) + `verify-swagger` أخضر |
| D13-G1-04 ✅ | اختبارات unit (schema: enum غلط ⇒ 400، تاريخ غلط ⇒ 400، from>to ⇒ 400) + integration (self-skip لو مفيش DB) |
قيد: قيمة enum غير معروفة ⇒ 400 مش قايمة فاضية.

**✅ COMPLETE 2026-12-07 — الأدلة:** `modules:generate` 41 موديول (تغيّر 8 موديولات مستهدفة + `module-metadata.ts` فقط، والتوليد idempotent) · Swagger `buildListOperation` بيطلّع enum بقيمه + `createdFrom/createdTo` · `verify-swagger` ✅ 122/225 · `tsc` ✅ · `build` ✅ · `vitest` **16 ملف/99 اختبار** ✅ تشغيلتين متتاليتين (+5 اختبارات G1). **NO COMMIT.** `⛔ STOP — G1 (G2 لم تُفتح)`

### G2 — `G2 — BE-2 ORDER STATUS ACTION` · ~4.5h
| Task | ما يتعمل |
|---|---|
| D13-G2-00 ✅ | **اتعمل في G0:** الكتابة الحالية على `Order.status` = إنشاء checkout (`RECEIVED`) + `markOrderDelivered` (`DELIVERED` فقط، بيكتب History وإحصائيات العميل **بلا AuditLog**) + `PATCH /orders/:id` (حر). **مفيش cancel flow ولا أي انتقال تاني.** `OrderStatusHistory` append-only trigger موجود. `cancelReason` موجود. |
| D13-G2-01 ✅ | `src/utils/order-transitions.ts`: خريطة انتقالات pure مطابقة لـ Q-D13-2 (`ORDER_STATUS_TRANSITIONS` + `allowedNextOrderStatuses` + `canTransition` + `isFinalOrderStatus` + `MANUAL_ORDER_STATUS_ACTIONS`) + اختبارات لكل زوج مسموح/ممنوع |
| D13-G2-02 ✅ | `src/services/order-status.service.ts`: transaction واحدة (`prisma.$transaction` أو `options.tx` لـ G4) + قفل صف `SELECT ... FOR UPDATE` ⇒ تحقق الانتقال ⇒ تحديث `status` + الطابع الزمني المناسب (`confirmedAt/preparedAt/shippedAt/deliveredAt/canceledAt`) + `cancelReason` (إلزامي عند CANCELED) ⇒ `OrderStatusHistory` (`changedByEmployeeId`) ⇒ **`AuditLog`** ⇒ عند DELIVERED تحديث إحصائيات العميل. **`markOrderDelivered` بقى يفوّض لنفس الخدمة** (`allowSameStatusNoop`) بلا تكرار. **SHIPPED محجوز لحدث `PICKED_UP` (G4)؛ الخريطة تحتويه لكن الـ HTTP action بيرفضه.** |
| D13-G2-03 ✅ | preserved module `src/modules/orderActions/`: route `POST /api/orders/:id/status` — body `.strict()` `{status, reason?, note?}` + `superRefine` يفرض reason عند CANCELED — `authenticate, authorize(OWNER, ADMIN)` + `validateParams/validateBody` — **SHIPPED يدوي ⇒ 409 `ORDER_SHIPPED_REQUIRES_SHIPMENT`** + Swagger `/orders/{id}/status` |
| D13-G2-04 ✅ | قفل `PATCH /orders/:id` على `status/paymentStatus/placedAt/confirmedAt/preparedAt/shippedAt/deliveredAt/canceledAt/cancelReason` عبر المولّد (`updateLockedFields`/`allowedUpdateFields`) + `.strict()` ⇒ الحقول المقفولة مرفوضة 400 ومُزالة من `module-metadata.ts`/Swagger + اختبار رفض |
| D13-G2-05 ✅ | **لا أثر جانبي للإلغاء:** مفيش مخزون محجوز/مُنقص في الدومين (المخزون حالة `stockStatus` على الباكدج فقط)، و`PromotionRedemption` append-only ولم يُمسّ. موثّق «لا أثر» |
| D13-G2-06 ✅ | اختبارات: unit (mock Prisma tx) نجاح/انتقال ممنوع 409/إلغاء بلا سبب 400/نفس الحالة 409/rollback عند فشل history/إحصاءات العميل + integration (نجاح، إلغاء، rollback، سباق متزامن، إحصاءات) + **STAFF ⇒ 403 عبر static wiring** (لا `supertest` في المشروع) |

**✅ COMPLETE 2026-12-07 — الأدلة:** `modules:generate` 41 موديول (توليد idempotent؛ فروق G2 = `order/validation.ts` + `module-metadata.ts` + `index.ts`، وفروق `order/service.ts` هي فلاتر G1) · Swagger `verify-swagger` ✅ **123/226** (المسار الجديد +1) · `prisma validate` ✅ · `tsc` ✅ · `build` ✅ · `vitest` **20 ملف/134 اختبار** ✅ تشغيلتين متتاليتين (+35 اختبار G2: 30 unit + 5 integration). **NO COMMIT.**
`⛔ STOP — G2`

### G3 — `G3 — BE-3 PAYMENT CONFIRM / REJECT` · ~3.5h
| Task | ما يتعمل |
|---|---|
| D13-G3-00 ✅ | **اتعمل في G0:** checkout بينشئ Payment واحدة `PENDING` بالطريقة؛ `submitProof` بيحوّل ONLINE_TRANSFER `PENDING→PROOF_UPLOADED` + refresh + audit (serializable). `PATCH /payments/:id` المولَّد بيكتب `status/confirmedAt/confirmedBy/rejectionReason` **بلا refresh/audit** — لازم يتقفل. COD PENDING بيتأكد عبر settlement (G4). |
| D13-G3-01 ✅ | `src/services/payment-review.service.ts`: `confirm(paymentId, actor)`: مسموح من `PROOF_UPLOADED` (و`PENDING` لـ COD حسب Q-D13-5) ⇒ `CONFIRMED` + `confirmedAt` + `confirmedByEmployeeId` من الـ JWT + `refreshOrderPaymentStatus` + AuditLog في **نفس** الـ transaction؛ `reject(paymentId, reason, actor)` ⇒ `REJECTED` + `rejectionReason` (إلزامي) + refresh + audit |
| D13-G3-02 ✅ | routes `POST /api/payments/:id/confirm` و`/reject` — OWNER/ADMIN فقط + Swagger؛ منع `PATCH` على حقول المراجعة (`status/confirmedAt/confirmedByEmployeeId/rejectionReason`) عبر المولّد. **O-2 محسومة:** notes/transactionReference تفضل قابلة للتعديل؛ `orderId/method/amount/proof*` بقيت خارج القفل وتُسجّل كـ O-7 |
| D13-G3-03 ✅ | idempotency: confirm على دفعة `CONFIRMED` ⇒ 409 واضح (مش double-audit)؛ دفعة طلب ملغي ⇒ 409 |
| D13-G3-04 ✅ | اختبارات: مسارات النجاح/الفشل، rollback، `paymentStatus` على الطلب بعد refresh (جزئي/كامل لو فيه أكتر من دفعة)، STAFF ⇒ 403، body فيه حقل غريب ⇒ 400 |

**✅ COMPLETE 2026-12-07 — الأدلة:** `modules:generate` 41 موديول (توليد idempotent؛ فروق G3 = `payment/validation.ts` + `module-metadata.ts` + `index.ts`) · Swagger `verify-swagger` ✅ **125/228** (المسارين الجديدين +2) · `prisma validate` ✅ · `tsc` ✅ · `build` ✅ · `vitest` **23 ملف/162 اختبار** ✅ تشغيلتين متتاليتين (+28 اختبار G3: 20 unit + 8 integration). PAYMENT_CONFIRMED/PAYMENT_REJECTED داخل نفس tx مع refresh + audit · قفل `PATCH /payments/:id` على حقول المراجعة الأربعة + `.strict()` · رفض بعد الرفض: تدفق `submitProof` الحالي ينشئ دفعة جديدة (مغطى في `payment-proof-policy.test.ts`). **NO COMMIT.**
`⛔ STOP — G3`

### G4 — `G4 — BE-9 SHIPMENTS & INVOICES` · ~7.5h (يتقسم G4a شحنات / G4b فواتير لو الوقت ضاق)
| Task | ما يتعمل |
|---|---|
| D13-G4-00 ✅ | **اتعمل في G0:** `Invoice_orderId_issued_key` partial unique موجود (فاتورة ISSUED واحدة؛ VOID ما بيمنعش إعادة إصدار) — **مش محتاج migration**. مفيش unique لشحنة/طلب → «شحنة نشطة واحدة» **تطبيق في الخدمة**. `ShipmentNumber`/`InvoiceNumber` مطلوبين من العميل في create المولَّد → لازم `allocateDocumentNumber` داخل نفس الـ transaction. |
| **G4a** | |
| D13-G4-01 ✅ | `shipment-actions.service.ts`: `create(orderId, {carrierId, trackingNumber?, expectedCost, codAmount?, eta*, notes?})` — الطلب لازم `PREPARING`؛ قفل صف `Order` + عدّ الشحنات النشطة؛ `shipmentNumber` بـ `allocateDocumentNumber` + `ShipmentStatusHistory` `PENDING` (fromStatus null) + Audit `SHIPMENT_CREATED` في نفس الـ transaction؛ **الطلب ما يتغيّرش**. «نشطة» = `PENDING/PREPARING/PICKED_UP/IN_TRANSIT/OUT_FOR_DELIVERY`؛ لو فيه نشطة ⇒ 409 `SHIPMENT_ACTIVE_EXISTS` (Q-D13-7). الحقول المولّدة (`shipmentNumber/status/...`) ممنوعة في body الحفظ |
| D13-G4-02 ✅ | `POST /shipments/:id/status` بخريطة (`PENDING↔PREPARING→PICKED_UP→IN_TRANSIT→OUT_FOR_DELIVERY→DELIVERED\|FAILED`، `CANCELED` من `PENDING/PREPARING` فقط) + `ShipmentStatusHistory` + audit. **`PICKED_UP` ⇒ الطلب `PREPARING→SHIPPED` + `shippedAt`؛ `DELIVERED`⇒`DELIVERED`؛ `FAILED`⇒`FAILED_DELIVERY` عبر G2 (`changeOrderStatus({tx, allowSameStatusNoop:true})`) في نفس الـ transaction.** نفس الحالة ⇒ 409 `SHIPMENT_STATUS_UNCHANGED` بلا history/audit مكرر. **O-1 مطبّق:** إلغاء بعد `PICKED_UP` ⇒ 409 `SHIPMENT_CANCEL_AFTER_PICKUP_BLOCKED`. إنشاء الشحنة (`PENDING`) لا يغيّر الطلب، والحالات الوسيطة ترجّع حالة الطلب الفعلية |
| D13-G4-03 ✅ | COD: `POST /shipments/:id/cod-settlement` `{reference}` إلزامي — الشحنة `DELIVERED` و`codSettledAt IS NULL` و`codAmount != null` (يطابق view `cod_awaiting_settlement`) ⇒ **O-4:** `codCollected = codAmount` بالظبط + `codSettledAt`/`codSettlementReference` + تأكيد دفعة الطلب COD (`PENDING→CONFIRMED` + `confirmedAt` + refresh + audit `PAYMENT_CONFIRMED/COD_SETTLED`) + Audit `SHIPMENT_COD_SETTLED` داخل نفس الـ transaction. `ONLINE_TRANSFER` ⇒ 409 `ORDER_PAYMENT_NOT_COD`؛ التسوية مرتين ⇒ 409 |
| **G4b** | |
| D13-G4-04 ✅ | `invoice-actions.service.ts`: `issue(orderId)` — شرط (Q-D13-6): الطلب `CONFIRMED/PREPARING/SHIPPED/DELIVERED` والدفع `CONFIRMED`؛ لو فيه ISSUED ⇒ 409 (partial unique + P2002 mapping) `INVOICE_ALREADY_ISSUED`. `invoiceNumber` بـ `allocateDocumentNumber({documentType:"INVOICE", prefix:"INV"})`؛ `InvoiceLine` من `OrderItem` snapshot (Decimal، بلا float) عبر `buildInvoiceLines`؛ seller/customer من env/Customer/addressSnapshot؛ `taxRateSnapshot` من `SystemSetting.TAX_RATE` لو صالح؛ Audit `INVOICE_ISSUED` في نفس الـ transaction؛ لا إصدار تلقائي |
| D13-G4-05 ✅ | `POST /invoices/:id/void` `{reason}` إلزامي ⇒ `VOID` + `voidedAt/voidReason` + Audit `INVOICE_VOIDED`؛ لا حذف نهائيًا (route المولّد محذوف)؛ **O-5:** إعادة الإصدار مباشرة بعد VOID مسموحة (partial unique) |
| D13-G4-06 ✅ | قفل `PATCH` المولّد على حقول الحالة/الأرقام/الطوابع/الطرفين/المبالغ للشحنة والفاتورة + `.strict()`؛ حذف `POST /shipments` و`POST /invoices` المولّدين (O-8) وحذف `DELETE /invoices`؛ Swagger للخمس مسارات + اختبارات (schemas/locks/routes/STAFF · unit success/409/rollback/COD/void/reissue · integration lifecycle/COD/invoice) |

**✅ COMPLETE 2026-12-07 — الأدلة:** `modules:generate` 41 موديول (تشغيلتين متتاليتين بنفس الـ diff = idempotent؛ فروق G4 = `shipment`/`invoice` validation/router + `module-metadata.ts` + `index.ts`) · Swagger `verify-swagger` ✅ **128/230** (5 actions = +3 paths/+2 net operations مع إعادة تعريف POST المولّد) · `prisma validate` ✅ · `tsc` ✅ · `build` ✅ · `vitest` **29 ملف/213 اختبار** ✅ تشغيلتين متتاليتين (+51 اختبار G4: 43 unit + 8 integration). **O-8 معتمد:** POST المولّد للشحنة/الفاتورة مقفول؛ `POST /payments` (O-7) خارج النطاق. `invoice-issue.service.ts` 198 سطر بعد نقل `buildInvoiceLines` لـ helpers. **NO COMMIT.**
`⛔ STOP — G4`

### G5 — `G5 — BE-4 AGGREGATE READS` · ~5h
| Task | ما يتعمل |
|---|---|
| D13-G5-01 ✅ | `GET /api/admin-views/orders/:id` — تفاصيل الطلب في طلب واحد: الطلب + العميل + البنود + عنوان الـ snapshot + الدفعات + الشحنات + الفاتورة + `OrderStatusHistory` (مرتّب) + `allowedNextStatuses` (من خريطة G2 عشان الـ UI ما يكررش القواعد) — OWNER/ADMIN/STAFF قراءة. **Q-D13-4:** الدفعات OWNER/ADMIN فقط؛ STAFF يستلم `payments: []` بنفس العقد. الفاتورة الأحدث فقط (`issuedAt desc, id desc`) ببنودها. |
| D13-G5-02 ✅ | `GET /api/admin-views/products` — قائمة غنية: صورة primary + أقل سعر + عدد الباكدجات + اسم القسم الفرعي + الحالة، بفلاتر G1 وpagination (الحد 100) — بدون N+1 (`findMany` + `count` + `productPackage.groupBy` لصفحة واحدة، وصورة primary ضمن `include` مرتّب). |
| D13-G5-03 ✅ | Zod لرد كل endpoint (عقد ثابت للفرونت Day 14) + Swagger + اختبار شكل الرد؛ التواريخ ISO strings والـ decimal strings. |
| D13-G5-04 ✅ | فحص تسرّب: STAFF لا يشوف `confirmedByEmployeeId`/بيانات الدفع الحساسة إلا حسب Q-D13-4؛ لا بيانات عميل زائدة (PII minimization) ولا `trackingToken/clientIp/clientUserAgent/fbp/fbc/eventSourceUrl/internalNotes`. |

**✅ COMPLETE 2026-12-08 — الأدلة:** preserved module `src/modules/adminViews/` (controller/router/service + `order-select`/`order-mapper`/`product-list` + schemas)؛ `modules:generate` 41 موديول (تشغيلة ثانية بلا تغيير في `git diff`)؛ `verify-swagger` ✅ **130/232** (كان 128/230)؛ `prisma validate` ✅ · `tsc` ✅ · `build` ✅ · `vitest` **31 ملف/222 اختبار** ✅ تشغيلتين متتاليتين (+9 اختبار G5: 5 unit + 4 integration). كل ملفات `src/` الجديدة ≤200 سطر (أكبر ملف `order-select.ts` = 173). لا schema/migration/deps/`.env`/live writes. **O-3** يظل مفتوحًا خارج نطاق قراءات admin-views (AuditLog/Employee/SystemSetting). **NO COMMIT.**
`⛔ STOP — G5`

### G6 — `G6 — BE-5 / BE-6 PRE-LAUNCH HARDENING` (Recommended) · ~2.5h
| Task | ما يتعمل |
|---|---|
| D13-G6-01 | rate limit على `POST /auth/login` (limiter بنفس نمط store/uploads؛ 429 `RATE_LIMITED`) + اختبار |
| D13-G6-02 | BE-6 (حماية OWNER): ADMIN ما يقدرش ينشئ/يرقّي OWNER أو يعدّل/يعطّل OWNER؛ لا self-delete/self-demote لآخر OWNER؛ `role`/`status` خارج الـ PATCH العادي لغير OWNER + اختبارات |
`⛔ STOP — G6` (أو يتأجل Day 15)

### G7 — `G7 — LIVE API PROOF` (المالك حاضر، إذن كتابة صريح) · ~3h + وقت المالك
> **إذن المالك (2026-12-07):** كتابة على **قاعدة بيانات اختبار مخصّصة** ببيانات `zz-d13-<UTC>`. **القيود:** ممنوع Production DB أو Production Credentials؛ وثّق كل Write ونتيجته؛ نظّف بالطريقة المناسبة مع **الحفاظ على History/Audit** المطلوبة؛ **لا schema/migration ولا تغيير credentials** بدون إذن منفصل.
> نفس روح G2 في Day 12: **كل مسار كتابة جديد يشتغل مرة حيّة ضد الباك الحقيقي** قبل ما Day 14 يبني فوقه.
1. بيانات اختبار `zz-d13-<UTC>`: طلب ضيف (checkout حقيقي) ⇒ إثبات دفع ⇒ **confirm** ⇒ `CONFIRMED→PREPARING` ⇒ شحنة (`PENDING`، الطلب لسه `PREPARING`) ⇒ **`PICKED_UP` (الطلب يبقى `SHIPPED`)** ⇒ `IN_TRANSIT→OUT_FOR_DELIVERY→DELIVERED` ⇒ فاتورة ⇒ void. وطلب تاني: **reject** ⇒ **cancel** بسبب. وطلب COD: `PICKED_UP` ⇒ `DELIVERED` ⇒ تسوية.
2. مصفوفة الرفض: انتقال ممنوع ⇒ 409، إلغاء بلا سبب ⇒ 400، حقل غريب ⇒ 400، confirm مكرر ⇒ 409، STAFF ⇒ 403 على كل action، بلا توكن ⇒ 401، `PATCH` على status ⇒ 400.
3. فحص `OrderStatusHistory`/`ShipmentStatusHistory`/`AuditLog`: صف لكل انتقال، `changedByEmployeeId` صح، لا صفوف مكررة.
4. فحص الفلاتر (G1) والـ aggregates (G5) على البيانات دي + قياس عدد الاستعلامات.
5. التنظيف: الطلبات `CANCELED`/الفواتير `VOID` (مفيش DELETE).
DoD: كل صف PASS/FAIL/BLOCKED بملف دليل؛ صفر BLOCKED إلا بتنازل مكتوب. أدلة بلا توكن/إيميل/IDs. `⛔ STOP — G7`

**✅ COMPLETE 2026-12-08 — الأدلة:** قاعدة اختبار مخصّصة `om_eman_g7_test_20261208t125747z` بماركر `zz-d13-20261208T125747Z` (تم التحقق من `current_database()` والماركر؛ لم تُستخدم `development`/production)؛ سيرفر حي على `3999` بـ `NODE_ENV=test`؛ schema الحالي فقط عبر `prisma db push` بلا تغيير في الريبو. **104/104 PASS · 0 FAIL · 0 BLOCKED · 0 NOT TESTED** في مصفوفة الـ API. Online lifecycle كامل حتى `DELIVERED` + فاتورة `VOID` (4 order-history / 6 shipment-history / 1 invoice line)؛ reject⇒cancel بسبب؛ COD settlement `codCollected=codAmount=253`. كل السلبية 400/401/403/409 صح، و0 duplicate history، و21 history + 29 audit محفوظة بعد التنظيف بلا DELETE. G1: orders 3 (DELIVERED 2 / CANCELED 1) وpayments CONFIRMED 2/REJECTED 1؛ G5: منتج واحد/2 packages/أقل سعر 125، وSTAFF `payments: []`. قياس استعلامات G5 (`limit=1`): **5 SELECT** (product + subcategory relation + image relation + count + package groupBy) — لا N+1. التفاصيل: `backend/docs/G7_LIVE_PROOF.md` + `C:/Users/mohamed/AppData/Local/Temp/opencode/g7-report.json`. لا real Cloudinary upload (URL اختباري)، `manual_constraints.sql` غير مطبّق، لا visual/browser، لا source/schema/deps/`.env`، لا commit. G7 **NOT OWNER ACCEPTED**; G6/G8 لم يُفتحا. `⛔ STOP — G7`

### G8 — `G8 — DAY 13 FINAL REVIEW & HANDOFF` (مراجعة/وثائق فقط) · ~2h
أوامر الباك كلها + `verify-swagger` + مراجعة diff + `BACKEND_PROGRESS.md` + **عقد تسليم Day 14** (endpoints/DTOs/أكواد الأخطاء/`allowedNextStatuses`) + مزامنة `frontend/AGENTS.md` و`PROGRESS.md`. `⛔ STOP — G8`

**✅ COMPLETE 2026-12-09 — الأدلة:** `prisma validate` ✅ · `tsc` ✅ · `build` ✅ · `verify-swagger` ✅ **130/232** · `modules:generate` تشغيلتين بنفس الـ diff hash ✅ · `git diff --check` ✅ (LF→CRLF فقط) · DB اختبار مخصّصة جديدة `om_eman_g8_test_20261209t120527z` بماركر `zz-g8-20261209T120527Z` مع `manual_constraints.sql`، و`vitest` **31 ملف/222 اختبار** ✅ تشغيلتين. عقد Day 14: `backend/docs/DAY14_HANDOFF.md` (endpoints/roles/DTOs/الأخطاء/الانتقالات/`allowedNextStatuses` + فجوة admin proxy + مخاطر G8). مراجعة المصدر: كل الملفات الجديدة ≤200 سطر (أكبر ملف `invoice-issue.service.ts` = 198)، ولا `any/console/TODO/@ts-ignore` في الملفات المراجعة. **G8 findings موثقة بلا إصلاح:** إلغاء طلب بشحنة نشطة غير محمي؛ O-3 قراءات عامة أوسع من admin-views؛ O-7 كتابة الدفع المولّدة؛ إعادة الشحن بعد `FAILED_DELIVERY` تحتاج قرار مالك. G7 **NOT OWNER ACCEPTED** · G6 لم يُفتح · Day 13 **NOT OWNER ACCEPTED / NOT PRODUCTION READY** · **NO COMMIT**. `⛔ STOP — G8`

---

## 6) سجل قرارات المالك (Q-D13-*) — كلها معتمدة 2026-12-07

| # | القرار المعتمد | الأثر على الخطة |
|---|---|---|
| Q-D13-1 ✅ | نطاق Day 13 = باك فقط (BE-1/2/3/4/9 + GA)؛ لا Frontend UI جديد | تاكيد §3 |
| Q-D13-2 ✅ | خريطة انتقالات الطلب: `RECEIVED→CONFIRMED\|CANCELED` · `CONFIRMED→PREPARING\|CANCELED` · `PREPARING→SHIPPED\|CANCELED` · `SHIPPED→DELIVERED\|FAILED_DELIVERY` · `FAILED_DELIVERY→SHIPPED\|DELIVERED\|CANCELED` · `DELIVERED`/`CANCELED` نهائيين؛ `cancelReason` إلزامي | G2-01 |
| Q-D13-3 ✅ | نقفل `PATCH` على `orders/payments/shipments/invoices` من حقول الحالة/الأرقام/الطوابع/المراجعة **بعد** مراجعة الـ existing flows | G2-04 / G3-02 / G4-06 |
| Q-D13-4 ✅ | OWNER/ADMIN للأفعال الحساسة؛ STAFF للقراءة المسموحة (Payment تفضل OWNER/ADMIN read) | write routes المولَّدة أصلاً OWNER/ADMIN؛ الجديد ياخد نفس الـ guard |
| Q-D13-5 ✅ | `ONLINE_TRANSFER` يتأكد بعد `PROOF_UPLOADED` فقط؛ COD يتأكد عبر COD Settlement؛ رفض الدفع يتطلب سببًا؛ العميل يقدر يرفع إثبات جديد بعد الرفض | G3-01 / G4-03 |
| Q-D13-6 ✅ | إصدار الفاتورة يدويًا (action)؛ لا إصدار تلقائي | G4-04 |
| Q-D13-7 ✅ | شحنة نشطة واحدة لكل طلب؛ إعادة الشحن بعد فشل/إلغاء القديمة | G4-01 |
| Q-D13-8 ✅ | الأفعال والـ Aggregate Reads في **preserved modules** جديدة (`orderActions`, `adminViews`) — مش branches في المولّد | `PRESERVED_MODULE_FOLDERS` + `src/modules/index.ts` + Swagger |
| Q-D13-9 ✅ | G6 (BE-5/6) تتنفّذ **لو الوقت يسمح**، وإلا Day 15 | Recommended |
| Q-D13-10 ✅ | تأجيل BE-16/BE-18/GS (Day 13A) وD15 multi-subcategory | §3.1 + §3.2 |
| Q-D13-11 ✅ | **إذن G7 الكتابة على DB اختبار مخصّصة** بالقيود (zz-d13-\<UTC\>، لا Production، توثيق كل Write، تنظيف مع حفظ History/Audit) | §5 G7 |
| Q-D13-12 ✅ | Day 12 اتُراجع واعتمده المالك (نطاق المراجعة الفعلي)؛ **بلا جلسة إغلاق حيّة**؛ الاعتماد ≠ PRODUCTION READY ≠ Live Proof | D13-G0-04 CLOSED |
| **Q-D13-13** ✅ | **Lifecycle:** الطلب `SHIPPED` عند استلام شركة الشحن للشحنة فعليًا = حدث `Shipment.status → PICKED_UP`؛ إنشاء الشحنة (`PENDING`) **لا يغيّر** الطلب. `DELIVERED`⇒`DELIVERED`، `FAILED`⇒`FAILED_DELIVERY` | G2-02 + G4-02 |
| **Q-D13-14** ✅ | Day 13A يبقى مؤجلًا لكن **ظاهر في PROGRESS/Roadmap** ولا يُحذف | §3.2 |
| **Q-D13-15** ✅ | Day 12 Owner Acceptance منفصل عن Production Readiness وأي Live Proof لم يُنفَّذ | `DAY12_TASKS` فوتر + PROGRESS §101 |
| **Q-D13-16** ✅ | GA-04: re-number داخل Transaction عند تساوي `sortOrder` + اختبار يمنع silent no-op | ✅ منفّذ |
| **Q-D13-17** ✅ | GA-05: عزل Integration Tests مع الحفاظ على توازي Unit Tests | ✅ منفّذ |
| **Q-D13-18** ✅ | G4 (O-8): قفل `POST /shipments` و`POST /invoices` المولّدين لصالح الـ actions المحفوظة؛ الحقول المولّدة ممنوعة في body الحفظ. `POST /payments` (O-7) مؤجل | G4-06 |

---

## 7) الاعتماديات والمسار الحرج

```
G0 ─► GA (reorder/swagger) ─► G1 (فلاتر) ─► G2 (حالة الطلب) ─► G3 (الدفع) ─► G4 (شحن/فواتير) ─► G5 (aggregates) ─► [G6] ─► G7 (live) ─► G8
                                              └────────── G4 يعتمد على G2+G3 (يستدعوا خدماتهم) ──────────┘
```
المسار الحرج: **GA ← G2 ← G3 ← G4 ← G7**. G1 وG5 قراءة فقط (أقل مخاطرة). Day 14 (UI الطلبات) يبدأ بعد G7 PASS.

## 8) المخاطر

| ID | الخطر | التخفيف |
|---|---|---|
| R-D13-UNPROVEN | نفس نمط Day 10–12: كود كتابة بلا إثبات حي | G7 إلزامي قبل Day 14 |
| R-D13-GEN | تعديل يدوي في generated modules يتمسح | الأفعال في preserved modules؛ `reorder` في المولّد (GA)؛ `modules:generate` يتشغّل ويتفحص diff في كل Gate باك |
| R-D13-RACE | سباق تغيير حالة الطلب/الدفع من موظفين | transaction + قفل صف/serializable + اختبار P2034 |
| R-D13-MONEY | فواتير/COD فلوس | `Decimal` فقط، لقطة من `OrderItem`، لا float |
| R-D13-SCHEMA | احتياج constraint/trigger جديد | **STOP وإذن مستقل** |
| R-D13-OPENDAY12 | Day 12 مفتوح + غير مُلتزم | Q-D13-12؛ commit مسؤولية المالك |
| R-D13-BUILD | `npm run build` الفرونت فاشل | D13-G0-05؛ لا يمنع شغل الباك لكنه يمنع ختم Day 12 |
| R-D13-SCOPE | ضغط لإضافة تقارير/audit تلقائي/settings | §3.1؛ أي إضافة = Gate جديد |

## 9) التقدير (ساعات مطوّر واحد، بدون انتظار المالك)

> **اتعدّلت بعد تدقيق الفجوات (G0):** خصم الشغل الموجود أصلًا (فلاتر RU2 الستة، `markOrderDelivered`، derive/refresh، `submitProof`، write-auth المولَّد، partial unique للفاتورة، `allocateDocumentNumber`).

| Gate | ساعات (قديم → مُعدَّل) | السبب |
|---|---:|---|
| G0 | 1.5 ✅ | منفّذ |
| GA | 2.5 → **3 ✅** | + GA-04/GA-05 |
| G1 | 4 → **4** | أنواع الفلاتر الجديدة + 9 موديولات |
| G2 | 5 → **4.5** | `markOrderDelivered`/History reusable؛ الناقص map + action + PATCH lock + AuditLog + cancel |
| G3 | 4 → **3.5** | derive/refresh + proof flow موجودين؛ الناقص confirm/reject + PATCH lock |
| G4 | 8 → **7.5** | partial unique للفاتورة موجود؛ الناقص allocate + actions + COD + void |
| G5 | 5 → **5** | مفيش aggregate reads خالص |
| G7 | 3 + وقت المالك | كما هو (بإذن المالك) |
| G8 | 2 | كما هو |
| **الإجمالي Required** | 35 → **≈ 34 س** | |
| **+ G6 (موصى)** | 38 → **≈ 36.5 س** | write-auth موجود؛ الناقص rate-limit + حماية OWNER |

## 10) DoD (Day 13)

كل Required Gates مقفولة بأدلة · `prisma validate` · `tsc` · `build` · `npm test` · **`verify-swagger` أخضر** · `modules:generate` بلا diff غير مقصود · لا schema/migration · كل action = transaction + audit + history · rejection matrix خضرا (API) · صفر `any` · لا تسرّب سر/PII في الأدلة · `BACKEND_PROGRESS.md` + `frontend/docs/PROGRESS.md` متزامنين · عقد تسليم Day 14 مكتوب · **قبول Day 13 منفصل عن PRODUCTION READY** (يفضل NOT READY: BE-7/8، CSP، نشر، D15، Day 13A).

## 11) تعارضات القرارات مع المصدر + أسئلة Business Rules غير محسومة

### 11.1 تعارضات (اتفهمت وحلها القرار/الخطة)
| # | التعارض | القرار/المعالجة |
|---|---|---|
| C-1 | `PATCH /orders/:id` و`PATCH /payments/:id` المولَّدين بيكتبوا حقول حالة/payment/مراجعة مباشرة — يعارض «أفعال دومين + history/audit» | القفل عبر المولّد (Q-D13-3) في G2-04/G3-02 |
| C-2 | `markOrderDelivered` بيكتب `OrderStatusHistory` لكن **مش** `AuditLog` | G2-02 يضيف AuditLog داخل نفس الـ transaction |
| C-3 | إنشاء شحنة بيعمل `PENDING` و«الطلب SHIPPED عند الإنشاء» كان مفهوماً قديماً في G4-02 | اتغيّر لـ `PICKED_UP` (Q-D13-13) |
| C-4 | مفيش unique لشحنة نشطة/طلب (الفاتورة عندها partial unique) | القيد تطبيق في `shipment-actions.service` (مش migration) |
| C-5 | `Shipment/Invoice.create` المولَّد بيطلب الرقم من العميل | `allocateDocumentNumber` داخل transaction في الـ actions |
| C-6 | STAFF يقرأ حاليًا `AuditLog` و`Employee` و`SystemSetting` (restricted = Payment فقط) | Q-D13-4 قال «قراءة مسموحة» بدون تعداد — **سؤال مفتوح O-3** |

### 11.2 أسئلة Business Rules لسه محتاجة حسم قبل Gate المرتبط
| # | السؤال | يؤثر على |
|---|---|---|
| O-1 ⏸️ مطبّق في G4 | شحنة `CANCELED` **بعد** `PICKED_UP`: **ممنوعة مؤقتًا 409** (`SHIPMENT_CANCEL_AFTER_PICKUP_BLOCKED`) لحد حسم مسار الطلب (إرجاع `PREPARING` vs `FAILED_DELIVERY`)؛ قرار السياسة النهائي مؤجل بلا كسر الخريطة المعتمدة | G4-02 |
| O-2 ✅ محسوم في G3 | `PATCH /payments/:id` يتقفل على حقول المراجعة الأربعة (`status/confirmedAt/confirmedByEmployeeId/rejectionReason`) فقط + `.strict()`؛ `notes/transactionReference` تفضل قابلة للتعديل (الخيار الثاني في السؤال) | G3-02 |
| O-7 | `POST /payments` المولَّد لسه بيقبل `status/confirmedAt/confirmedBy/rejectionReason` عند الإنشاء، و`PATCH` لسه بيسمح بـ `orderId/method/amount/proofImageUrl/proofUploadedAt`. هل يتقفلوا في gate لاحقة (خطر تجاوز المراجعة/تغيير المبلغ بعد التأكيد)؟ | G4/قرار مالك |
| O-3 ⏸️ جزئي | «STAFF قراءة مسموحة» على أنهي موارد؟ (خصوصًا `AuditLog`/`Employee`/`SystemSetting`/`Customer` PII). **G5-04 غطّى admin-views فقط** (طلب/منتجات + PII minimization)؛ الباقي لسه مفتوح لـ G6/قرار مالك | G5-04 / G6 |
| O-4 ✅ معتمد في G4 | COD: `codCollected := codAmount` **بالظبط** عند التسوية؛ العقد `reference` فقط، مفيش فرق/خصم في G4 | G4-03 |
| O-5 ✅ معتمد في G4 | إعادة إصدار الفاتورة بعد VOID **مسموحة مباشرة** لنفس الطلب وفق الـ partial unique، بلا شرط موافقة إضافي | G4-04/05 |
| O-6 ✅ محسوم | `SHIPPED` حصريًا من `PICKED_UP` (Q-D13-13)؛ الـ HTTP action بيرفض SHIPPED يدويًا 409 (`ORDER_SHIPPED_REQUIRES_SHIPMENT`) والخريطة تحتفظ بـ `PREPARING→SHIPPED` لاستخدام G4 | G2-02 |

📌 **G0 CLOSED + GA COMPLETE (GA-01..05 ✅) + G1 COMPLETE (2026-12-07) + G2 COMPLETE (2026-12-07) + G3 COMPLETE (2026-12-07) + G4 COMPLETE (2026-12-07) + G5 COMPLETE (2026-12-08) + G7 COMPLETE (2026-12-08) + G8 COMPLETE (2026-12-09) — قرارات المالك مسجّلة (§6: Q-D13-18/O-4/O-5؛ O-1 مطبّق مؤقتًا) — G6 (Recommended) لم يُفتح (مؤجل) — Day 13 Required Gates ✅ — **NOT OWNER ACCEPTED / NOT PRODUCTION READY** — NO COMMIT.**
