# اليوم 14 — واجهة دورة الطلبات في لوحة التحكم (الطلبات · الدفع · الشحن · الفواتير) — تاسكات التخطيط

> كُتب: 2026-12-11 (مراجعة Day 13/13A + تخطيط Day 14). المسارات نسبية لـ `Om-Eman/` إلا لو ذُكر غير كده.
> **الحالة الحالية (2026-12-12): G0 COMPLETE · GB COMPLETE · G1–G5 OWNER ACCEPTED · G6/G7 EXECUTED — NOT PASS · G8 REVIEW COMPLETE — OWNER REVIEW PENDING.** تفاصيل التسليم في [`DAY14_G8_FINAL_REVIEW.md`](./DAY14_G8_FINAL_REVIEW.md). قبول اليوم 14 وجاهزية الإنتاج ما زالا معلقين.
> **سلسلة القراءة:** `frontend/AGENTS.md` → `backend/AGENTS.md` → `backend/docs/DAY14_HANDOFF.md` (عقد الـ API) → `frontend/docs/DAY13_TASKS.md` → `frontend/docs/DAY13A_TASKS.md` + `DAY13A_G9_FINAL_REVIEW.md` → `frontend/docs/FRONTEND_TASKS_10_DAYS.md` (§4 اليوم 4 + 5 = محتوى الشاشات) → `frontend/docs/PROGRESS.md §§99–112` → **هذا الملف**.
> **فئات الأدلة (ثابتة، لا تُخلط):** `SOURCE` · `AUTOMATED` · `API` · `BROWSER (DOM)` · `VISUAL (لقطات فُتحت فعلًا ووُصفت)` · `OWNER ACCEPTED` · `PRODUCTION READY`.
> **ترقيم:** Day 14 = سادس يوم Dashboard فعلي (9 دخول/هيكل · 10 منتج · 11 باكدجات · 12 صور/أقسام · 13/13A باك الطلبات + إعدادات التجارة). خريطة محتوى الشاشات الأصلية = `FRONTEND_TASKS_10_DAYS §4` اليوم 4 (الطلبات/المدفوعات) + جزء اليوم 5 (الفواتير/الشحنات فقط).

---

## 0) قواعد التعامل (موروثة — مش بتتكرر بالكامل)

1. Gate واحدة في المرة، المالك يفتحها **باسمها**: قايمة ملفات بلا كود ← تنفيذ ← فحوص (كل أمر لوحده) ← مراجعة diff ← تسجيل ← `⛔ STOP`.
2. PASS يحتاج دليل. `API/BROWSER` = رد/شاشة حقيقية؛ اختبار vitest مش بديل عنهم (يتسجّلوا منفصلين).
3. **قواعد `frontend/AGENTS.md`:** ملف ≤150 (hard 200)، صفحة رقيقة، `I`/`T` prefix، Zod لكل payload، RTK Query للسيرفر ستيت، صفر `any`/نص hard-coded/ألوان خام، `ar`=`en` بنفس المفاتيح، logical utilities، كل شاشة loading/error/empty/success.
4. **قاعدة المال (موروثة من 13A §0.8):** الواجهة **لا تحسب فلوس**. بتعرض strings جاية من الباك فقط؛ ممنوع جمع/طرح/نسبة في الفرونت.
5. **قاعدة الأفعال:** كل تغيير حالة = action endpoint من `DAY14_HANDOFF` فقط. ممنوع `PATCH`/`POST` المولّد على orders/payments/shipments/invoices. بعد كل action → إعادة قراءة `admin-views/orders/:id` (الردود ضيقة عمدًا).
6. ممنوع بدون إذن مستقل: أي تعديل باك (إلا `GB` المفتوحة باسمها)، schema/migration، dependencies، `.env*`/credentials، كتابة حية على DB، تاريخ git (commit = قرار المالك).
7. التوكن httpOnly فقط؛ `trackingToken`/`internalNotes`/`clientIp`/`fbp`/`fbc`/`eventSourceUrl` **ممنوع تظهر أو تتخزن** في الواجهة أو الأدلة.
8. كل ID جديد: `D14-G<n>-<nn>`، الملاحظات `D14-F<n>`، القرارات `Q-D14-<nn>`، المخاطر `R-D14-*`.

---

## 1) مراجعة Day 13 و Day 13A (مستقلة — بأدلة اتشغّلت النهارده 2026-12-11)

### 1.1 الحكم

**`Day 13 (باك الطلبات) = IMPLEMENTED + LIVE API PROOF 104/104 (على DB اختبار) + مُلتزم في commit 908dc8e "End Day 13" — Required Gates كلها مقفولة — G6 (BE-5/BE-6) لم يُفتح — Owner Acceptance الرسمي لـ G7/G8 غير مسجّل في الوثائق — NOT PRODUCTION READY.`**
**`Day 13A (شحن/خصومات/إعدادات/Checkout) = G0..G9 كلهم اتنفّذوا — G8 = OWNER ACCEPTED (بقيود مسجّلة) — G9 = REVIEW COMPLETE، مراجعة المالك لـ G9 لسه — مُلتزم في نفس commit 908dc8e — NOT PRODUCTION READY.`**

> **تصحيح حالة وثائق:** `DAY13_TASKS` و`DAY13A_G9_FINAL_REVIEW` كانوا مكتوب فيهم «NO COMMIT / غير مُلتزم»؛ أُضيفت ملاحظة تصحيح في الملفين (D14-G0-01). `908dc8e` (2026-12-11، 223 ملف، +23,285/−894) ضم Day 13 + 13A. **Baseline G0 (`git status`):** `HEAD=908dc8e` + **6 تعديلات وثائق مقصودة غير مُلتزمة:** `backend/docs/DAY14_HANDOFF.md` (M) · `frontend/docs/PROGRESS.md` (M) · `backend/docs/SHIPPING_MANAGEMENT_GATES.md` (??) · `frontend/docs/DAY14_PRE_REMEDIATION_AUDIT.md` (??) · `frontend/docs/DAY14_TASKS.md` (??) · `frontend/docs/REMEDIATION_ROADMAP.md` (??). الـ commit قرار المالك ومش بيساوي Owner Acceptance.

### 1.2 فحوص اتشغّلت فعلًا (كل أمر لوحده — قراءة فقط، بلا أي تعديل)

| الأمر | النتيجة |
|---|---|
| `git status --short Om-Eman` | **نضيف** (آخر commit `908dc8e End Day 13`) |
| `frontend: npx tsc --noEmit` | EXIT 0 |
| `frontend: npx vitest run` | **15 ملف / 85 اختبار PASS** |
| `frontend: npm run check` | 547 ملف / 1074 مفتاح لكل لغة — **0 failures، 3 warnings** (`ProductSettingsFields.tsx` 168 · `interface/checkout.ts` 180 · `interface/index.ts` 164) |
| `frontend: npm run lint` | ❌ **3 errors** (`react/no-children-prop` في `tests/commerceSettingsRender.test.ts` :57/:62/:63) + 2 warnings (RHF `watch()` في `CategoryDialog`/`SubcategoryDialog`) |
| `backend: npx tsc --noEmit` | EXIT 0 |
| أحجام الملفات (`wc -l`) | 5 ملفات فوق حد 200: `checkout-totals.service.ts` 244 · `guest-checkout.service.ts` 222 · `online-payment-incentives.service.ts` 283 · `online-payment-incentives-config.service.ts` 250 · `frontend/tests/commerceSettingsForm.test.ts` 210 |
| ما اتشغّلش النهارده | `npm run build` (الفرونت) · backend `vitest`/integration (محتاجة DB اختبار) · `verify-swagger` — بنعتمد على أدلة G8 المسجّلة (backend unit 247/247، integration 87/87، frontend 85/85، Swagger 133/236) وهنعيدهم في `D14-G0-02` |

### 1.3 اللي اتنفّذ من الخطة / اللي لسه (Day 13 و 13A)

| البند | الحالة | ملاحظة |
|---|---|---|
| Day 13 — GA (reorder داخل المولّد + Swagger أخضر) | ✅ CLOSED | D12-F1 اتحلّ |
| Day 13 — G1 فلاتر BE-1 · G2 حالة الطلب BE-2 · G3 تأكيد/رفض الدفع BE-3 · G4 شحن/COD/فواتير BE-9 · G5 قراءات مجمّعة BE-4 | ✅ CLOSED | 222 اختبار باك |
| Day 13 — G7 إثبات API حي | ✅ 104/104 PASS، 0 BLOCKED | على DB اختبار، **لا browser** |
| Day 13 — G8 مراجعة + `DAY14_HANDOFF` | ✅ | NOT OWNER ACCEPTED |
| **Day 13 — G6 (BE-5 rate limit للـ login · BE-6 حماية OWNER)** | ⏳ **لم يُفتح** | Recommended — Q-D13-9: يتأجل Day 15 |
| Day 13 — BE-7 reports API / BE-8 audit تلقائي | ⚠️ module `reports` موجود في المصدر؛ BE-8 لسه | لم يُتحقق منهم حيًّا |
| Day 13 — بنود مالك مفتوحة: O-3 (STAFF reads) · O-7 (`POST/PATCH /payments` المولّد) · O-1 (إلغاء شحنة بعد PICKED_UP) · إلغاء طلب بشحنة نشطة · إعادة الشحن بعد `FAILED_DELIVERY` | ⏳ OPEN | تفاصيل في `DAY14_HANDOFF §13` |
| Day 13A — G1..G7 (عقد الحساب · schema · شحن مجاني · حوافز الدفع الإلكتروني · quote API · إعدادات التاجر · UX الـ checkout) | ✅ CLOSED | |
| Day 13A — G8 (إثبات حي + browser) | ✅ **OWNER ACCEPTED** | مقبول بدون: browser لرفع إثبات الدفع، visual لصفحة النجاح، lint |
| Day 13A — G9 (مراجعة وتسليم) | ✅ REVIEW COMPLETE | **مراجعة المالك لسه** |
| Day 13A — متابعات Coupons/Tariffs (`DAY13A_G6_COMMERCE_AUDIT_FOLLOWUPS`) | ⏳ غير مجدولة | **F-C1 (High):** `Promotion.value` سالب بيطلّع خصم سالب = زيادة على الإجمالي؛ F-A1 تزوير audit؛ coupons/tariffs/carriers بلا AuditLog |
| Day 13A — Q-D13A-23 نقطة مفتوحة | ⏳ | `FREE_SHIPPING_THRESHOLD` مفعّل بـ `amount=0` مقبول حاليًا |
| Day 13A — مؤجل بقرار: Carrier API · ETA · retry · Loyalty · Meta Pixel/CAPI · بوابة دفع · Refunds/wallet | ⏸ Backlog | |

### 1.4 ملاحظات جديدة (`D14-F*` — كلها متحقق منها من المصدر النهارده)

| ID | الشدة | الملاحظة | الدليل |
|---|---|---|---|
| **D14-F1** | **High** | **`GET /api/admin-views/orders/:id` مش بيرجّع حقول Day 13A.** الـ view اتبنى (G5، 12-08) قبل ما 13A تضيف على `Order`: `originalShippingTotal · couponDiscount · onlinePaymentProductDiscount · onlinePaymentShippingDiscount · freeShippingDiscount · taxableSubtotal · totalSavings · pricingConfigVersion · incentiveSnapshot`. شاشة تفاصيل الطلب هتعرض `discountTotal` المجمّع بس ومش هتقدر تشرح للموظف ليه الإجمالي كده (عميل بيتصل يسأل عن الخصم). `DAY14_HANDOFF` مش مذكور فيه ده. | `order-select.ts` (صفر ذكر) + `schema.prisma:722-732` |
| **D14-F2** | **High (process)** | نفس نمط Day 10–13: **أي شاشة Dashboard مصادَق عليها ما اتفتحتش حيًّا/بصريًا** (D12 G4-08/G5-07 NOT RUN، G7 = 18 BLOCKED بسبب انعدام credentials OWNER/ADMIN/STAFF). Day 14 هيكتب شاشات فلوس/حالات — لازم الـ credentials والـ DB الاختبار يتجهّزوا **قبل** G6. | PROGRESS §99.8 |
| **D14-F3** | Medium | الـ proxy `adminReadTarget`/`adminWriteTarget` بيرجعوا **fallback** (`adminEmployeeSchema` للقراءة، `adminProductRowSchema` للكتابة) لأي مسار مش معروف ⇒ أي route جديد بدون schema صريح هيتفلتر بالـ schema الغلط بدل ما يفشل بوضوح. وكمان `readAdminJsonBody` بيحوّل body فاضي/مش-JSON لـ `undefined` ⇒ `confirm` (بلا body) و`void` محتاجين parseBody يرفض أي شكل غير متوقع. | `proxyTargets.ts` + `adminBody.ts` |
| **D14-F4** | Medium | `GET /api/orders` (الخام) فيه `customerId` بس: **مفيش اسم/تليفون عميل ولا طريقة دفع ولا حالة شحنة**، و`q` بيدوّر في `id/orderNumber/customerNotes/…` **مش** في اسم/تليفون العميل. جدول طلبات بلا اسم عميل = غير مفيد تشغيليًا. | `DAY14_HANDOFF §4` |
| **D14-F5** | Medium | `shipments[]` في الـ admin view **بلا `ShipmentStatusHistory`** (الـ history ظاهر للطلب بس). الـ timeline المخطّط في الخطة الأصلية للشحنات غير متاح بدون عمل باك. | handoff §5 |
| **D14-F6** | Medium | عدم تطابق صلاحيات الـ nav مع الباك: `orders` معرّف `OWNER, ADMIN` بينما الباك بيسمح لـ STAFF بقراءة order detail/list؛ و`payments` معرّف `OWNER` فقط بينما الباك `OWNER, ADMIN`. | `dashboardNavLinks.ts` |
| **D14-F7** | Medium | عيوب Day 12 لسه موجودة في المصدر: `window.confirm` في تعطيل القسم/الفرعي (`CategoriesContent.tsx:42,50`) · ترتيب الأقسام = 2 PATCH غير ذرّيين (`:57-66`) · حوارات الصور (`ImageEditDialog`/`ImageDeleteDialog`) مش على `ui/Dialog` (بلا focus trap/Escape). | grep + قراءة |
| **D14-F8** | Low | 3 أخطاء lint في ملف اختبار 13A + 5 ملفات >200 سطر + وثائق بتقول «NO COMMIT» (§1.1). كلها دين صيانة مش مانع. | §1.2 |
| **D14-F9** | Low (باك) | `FAILED_DELIVERY→PREPARING` مش في خريطة الانتقالات ⇒ استبدال الشحنة بعد فشل التسليم **مستحيل** حاليًا (قرار مالك O-6/Q-D14-3). | handoff §9 |

**مؤكَّد سليم:** `tsc` أخضر (فرونت+باك)؛ vitest 85/85؛ `ar`=`en` (1074 مفتاح)؛ الـ proxy الحالي مغلق (allowlist) ومحمي بـ same-origin؛ عقد الـ API في `DAY14_HANDOFF` مفصّل (endpoints/roles/DTOs/أكواد الأخطاء/خرائط الانتقال).

---

## 2) فين واقفين من خطة الـ 14 يوم الأصلية

الخطة الأصلية (`FRONTEND_TASKS_10_DAYS §0.3`): تجهيز 1 + Foundation 2 + Storefront 5 + Dashboard أساسي 4 + Dashboard تكميلي 2 = **14 يوم** (+ إطلاق). الواقع اتوسّع (13A، إثبات حي، باك الطلبات)، فالمقارنة:

| المرحلة الأصلية | اللي اتنفّذ فعليًا | الحالة |
|---|---|---|
| 0 — تجهيز (DB، migration، CSV، deps) | قبل Day 1 + Day 12 (Cloudinary/backfill) | ✅ (إدخال الكتالوج الحقيقي تدريجي — Q-D12-10) |
| A — Foundation (i18n/theme/baseApi/design system/SEO base) | Day 1–2 | ✅ |
| C — Storefront (هوم · كتالوج · منتج · بحث · سلة · checkout · تتبع · حساب) | Day 3–8 + **13A** (checkout بحوافز/شحن مجاني/quote) | ✅ |
| B — Dashboard أساسي: دخول + هيكل + منتجات | Day 9–11 | ✅ |
| B — Dashboard أساسي: صور + أقسام | Day 12 | ✅ كود — ⚠️ إثبات حي NOT RUN |
| B — Dashboard أساسي: **طلبات + مدفوعات** | باك Day 13 ✅ — **UI = Day 14** | ⏳ **هذا الملف** |
| B — Dashboard تكميلي (يوم 5): **فواتير + شحنات** | باك Day 13 ✅ — UI = **Day 14** | ⏳ هذا الملف (carriers/tariffs CRUD UI لا — §3.1) |
| B — Dashboard تكميلي (يوم 5/6): shipping-carriers/tariffs CRUD · promotions · coupons · banners/static-pages/FAQ · notifications · marketing-events · system-settings (الباقي) | `commerce-settings` اتعمل (13A G6b) فقط | ❌ **لسه — ما اتحددش له يوم** |
| B — Dashboard تكميلي (يوم 7): customers · reports (charts) · audit-logs · document-sequences · search-logs · مراجعة اللوحة | — | ❌ **لسه — ما اتحددش له يوم** |
| الإطلاق: SEO sitemap · CSP · Lighthouse · BE-5/6/8 · D15 multi-subcategory · dark-mode polish · ختم الإنتاج | — | ⏸ Day 15 (الخطة الحالية) |

```
Day 9–12 ✅ Dashboard (دخول/هيكل · منتجات · باكدجات · صور · أقسام)
Day 13   ✅ باك الطلبات (committed)          Day 13A ✅ شحن/خصومات/إعدادات/checkout (committed، G9 مراجعة مالك لسه)
Day 14   ⏳ UI الطلبات/الدفع/الشحن/الفواتير (الملف ده)
Day 15   ⏸ إطلاق (SEO · CSP · BE-5/6/8 · D15 · Lighthouse)
؟        ❌ Dashboard تكميلي (≈ 2–3 أيام) — مش مجدول لسه → §14
```

**الخلاصة:** الـ 14 يوم الأصلية بتخلص بـ Day 14 هنا **بدون** بند «Dashboard تكميلي»؛ فيه شغل متبقي بعد Day 14 (§14) لازم تقرر معاه مكانه قبل الإطلاق.

---

## 3) هدف Day 14

> **في نهاية Day 14 الـ OWNER/ADMIN يدير دورة الطلب كاملة من اللوحة بدون Swagger: (1) قايمة طلبات بفلاتر وتفاصيل طلب كاملة (عميل/بنود/عنوان/دفعات/شحنات/فاتورة/تاريخ/تفكيك الخصومات)؛ (2) تغيير حالة الطلب بالأفعال المسموحة فقط وبسبب إلزامي للإلغاء؛ (3) مراجعة إثبات الدفع (معاينة الصورة + تأكيد/رفض بسبب)؛ (4) إنشاء الشحنة وتقديمها ومعالجة COD؛ (5) إصدار الفاتورة وإلغاؤها؛ (6) STAFF يشوف ويقرأ بس؛ (7) كل ده بحركة وشكل البراند ar/en RTL/LTR، ومُثبَت حيًّا على الباك الحقيقي (DB اختبار) وبالمتصفح.**

**ليه الترتيب ده:** الباك جاهز ومُثبت (Day 13)، فالمخاطرة الأعلى مش الكود، دي **الأنبوب** (proxy + تحقق + أخطاء) اللي هيشيل فلوس وحالات. نفس درس Day 12: **الأنبوب الأول بلا UI (G1)، قراءة قبل كتابة (G2 قبل G3/G4)، وإثبات حي قبل ما نقفل (G6/G7).** وكل Gate بتفتح شاشة أصغر مخاطرة من اللي بعدها.

### 3.1 خارج النطاق (وليه)
- Orders إنشاء يدوي/تعديل بنود (مش في عقد الباك) · تعديل `PATCH` الخام لأي كيان · DELETE لأي كيان.
- **shipping-carriers / shipping-tariffs CRUD UI** (Q-D13A-20: متابعات F-C4/F-C5 + audit لازم الأول) — Day 14 بتقرأ `shipping-carriers` للـ picker فقط.
- Coupons / Promotions UI (متابعة F-C1 High لازم تتصلح في الباك الأول) · customers · reports · audit-logs · content · notifications (§14).
- بوابة دفع/Refunds/Carrier API/ETA ديناميكي/retry تسليم/Loyalty/Meta CAPI (Backlog).
- **PDF server-side / PDF engine / أي dependency جديدة** (الباك مش بيولّد PDF) — ممنوع. **طباعة الفاتورة دخلت نطاق Day 14 بقرار Q-D14-6** كـ **Print Layout في الفرونت + `window.print()`/`@media print`** فقط (تخفي عناصر الداشبورد وتعرض بيانات الفاتورة الموجودة من الباك) — بلا Backend/Engine/Deps، والتنفيذ المقترح يُعرض على المالك قبل الكود.
- Real-time/polling للطلبات الجديدة وbadge إشعارات — تتجمّع مع notifications لاحقًا.
- أي تغيير schema/migration · CSP/نشر · D15 multi-subcategory.

---

## 4) تدقيق الجاهزية (مُتحقق من المصدر — بلا ادعاء Runtime)

| # | البند | الحالة | الدليل / الفجوة |
|---|---|---|---|
| 1 | عقد الـ API لـ 14 endpoint | **READY** | `DAY14_HANDOFF §2` (أدوار، DTOs، أكواد، خرائط) |
| 2 | تفاصيل الطلب | **PARTIAL** | يعمل لكن ينقصه تفكيك 13A (D14-F1) ⇒ `GB` |
| 3 | قايمة الطلبات | **PARTIAL** | خام بلا عميل/دفع/شحن (D14-F4) ⇒ `GB` (أو fallback موثّق) |
| 4 | الـ proxy | **MISSING** لكل مسارات Day 14 | `routeTable.ts` فيه auth/products/packages/catalog/images/uploads/merchant-settings فقط |
| 5 | fallback schemas في الـ proxy | **RISK** | D14-F3 ⇒ G1 يقفلها |
| 6 | RTK/RSC reads للطلبات | **MISSING** | مفيش `dashboardOrderEndpoints`/`adminOrderQueries` |
| 7 | تحقق Zod للردود | **MISSING** | decimal strings + ISO dates + **حذف الحقول الداخلية** |
| 8 | حارس الإلغاء مع شحنة نشطة | **MISSING (باك)** | handoff §13 #1 ⇒ `GB` بقرار Q-D14-2 |
| 9 | Dialog موحّد بـ focus trap | **READY** | `components/ui/Dialog.tsx` (استخدمه ولا `window.confirm`) |
| 10 | Table/Pagination/Empty/Error/Skeleton/Badge/StoreImage/PriceTag | **READY** | `components/ui` + `shared` + نمط `ProductsSection` |
| 11 | توقيت القاهرة | **READY** | `lib/cairoTime.ts` (13A G6b) |
| 12 | تنسيق الأخطاء → رسائل | **PARTIAL** | `lib/adminError.ts` محتاج ~45 كود جديد من handoff |
| 13 | عرض صورة إثبات الدفع | **RESOLVED (SOURCE)** | رابط Cloudinary **public `image/upload`** (`shared/proof-image.ts` يتحقق منه؛ `uploads/service.ts` يوقّع folder `om-eman/proofs` بلا `type: authenticated`) ⇒ يُعرض بـ `StoreImage`. **فتح رابط حقيقي في المتصفح = صف G6** (بلا تسجيله في الأدلة). |
| 14 | cache صفحة التتبع بعد تغيير حالة | **RESOLVED** | `store/trackApi.ts` = RTK Query client (`useGetTrackedOrderQuery`) و`track/page.tsx` بلا `"use cache"` ⇒ لا revalidation tag مطلوبة. |
| 15 | بيانات/حسابات اختبار | **MISSING (PENDING OWNER)** | البروتوكول اتوافق عليه (Q-D14-10)؛ التسليم الفعلي (DB اختبار + OWNER/ADMIN/STAFF خارج الريبو) لسه قبل G6 (D14-F2/§17.5). |

---

## 5) الـ Gates

> Required = G0 · G1 · G2 · G3 · G4 · G5 · G6 · G7 · G8. **`GB`** = باك صغيرة بإذن مستقل (**موصى بها بقوة** — بدونها شاشة التفاصيل بلا تفكيك الخصومات والقايمة بلا عميل). **`GC`** = Day 12 carry-over (Recommended).
> **Cut line لو الوقت ضاق:** **14A** = G0 + GB + G1 + G2 + G3 (طلبات + حالة + دفع — اللي بيفتح التشغيل اليومي) · **14B** = G4 + G5 + G6 + G7 + G8 (شحن/فواتير + شكل + إثبات). كل Gate بتنتهي بـ `⛔ STOP`.

### G0 — `G0 — DAY 14 PREFLIGHT` (وثائق/فحص فقط) · ~2h
| Task | P | ما يتعمل |
|---|---|---|
| D14-G0-01 | P0 | تثبيت baseline: `git status` نضيف على `908dc8e`؛ تسجيل مراجعة §1 + تصحيح حالة الوثائق (`DAY13_TASKS`/`DAY13A_G9`) بلا لمس كود |
| D14-G0-02 | P0 | إعادة تشغيل الفحوص الغايبة: `npm run build` (الفرونت — D12-F3/D13-G0-05)، backend `vitest` على DB اختبار، `verify-swagger`؛ تسجيل أي فشل كما هو |
| D14-G0-03 | P0 | **قراءة قواعد الأهلية من مصدر الباك** (مش من الوثيقة): `payment-review.service` (هل COD `PENDING` يتأكد بـ confirm؟)، `shipment-actions`، `invoice-issue`، `order-status.service` ⇒ جدول «إيه الزرار اللي يظهر لأنهي حالة» يتثبّت هنا |
| D14-G0-04 | P0 | فحص NEEDS CHECK (§4 #13/#14): رابط صورة الإثبات مفتوح؟ صفحة التتبع cached؟ (قراءة مصدر + طلب واحد read-only) |
| D14-G0-05 | P0 | **جهوزية G6:** المالك يحدد: DB اختبار + credentials OWNER/ADMIN/STAFF تجريبية (بتتسلّم خارج الريبو، **بلا تسجيلها**) — وإلا G6 = BLOCKED بالسبب |
| D14-G0-06 | P0 | المالك يجاوب Q-D14-1..12 (§6) |
DoD: وثائق متزامنة؛ لا كود/API/DB. **✅ COMPLETE 2026-12-11 — النتائج والأدلة في §17. `⛔ STOP — G0 (بانتظار موافقة المالك قبل GB)`**

### GB — `GB — DAY 14 BACKEND PREREQUISITES` (باك، **إذن مستقل**، بلا schema) · ~4.5h
> preserved module `adminViews` (Q-D13-8) — **لا تعديل في generated modules**. DoD الباك حسب `backend/AGENTS.md §13`.
| Task | P | ما يتعمل | القبول |
|---|---|---|---|
| D14-GB-01 | P0 | **BE-D14-1:** إضافة حقول 13A لـ `orderViewSelect` + mapper + Zod الرد + Swagger: الـ 7 أرقام Decimal + `pricingConfigVersion` + `pricingSnapshotAt` + `incentiveSnapshot` (**فلترة**: بس ما يخص الشرح — النوع/القيمة/السبب/الوقت؛ بلا إعدادات داخلية/selectors) | test شكل الرد + `verify-swagger` أخضر؛ STAFF ياخد نفس الحقول (مش PII) |
| D14-GB-02 | P0 | **BE-D14-2:** `GET /api/admin-views/orders` (قايمة): `id, orderNumber, status, paymentStatus, placedAt, grandTotal, customer{firstName,lastName,phone,isGuest}, paymentMethod, itemsCount, activeShipmentStatus`؛ فلاتر G1 (`status/paymentStatus/createdFrom/To`) + **بحث** بـ orderNumber/اسم/تليفون؛ pagination ≤100؛ بدون N+1 | قياس استعلامات + اختبار تسرّب (بلا `trackingToken/internalNotes/client*`) |
| D14-GB-03 | P1 | **حسب Q-D14-2:** منع إلغاء طلب له شحنة نشطة ⇒ 409 `ORDER_HAS_ACTIVE_SHIPMENT` داخل نفس الـ transaction + اختبار | اختبار unit+integration + Swagger |
| D14-GB-04 | P2 | (اختياري) `shipmentHistory[]` لكل شحنة في admin view (D14-F5) | لو اتأجل ⇒ الواجهة تعرض حالة+تواريخ بس |
| D14-GB-05 | P0 | تحديث `DAY14_HANDOFF.md` بالتغييرات + `BACKEND_PROGRESS.md` + `CHANGELOG.md` | الوثائق متزامنة |
Verification: `prisma validate` · `tsc` · `build` · `verify-swagger` · `modules:generate` بلا diff · `vitest` تشغيلتين. **لو GB اتأجلت:** الواجهة تشتغل بـ fallback موثّق (قايمة خام بلا اسم عميل + تفاصيل بلا تفكيك) ويتسجّل ده **قيد صريح**.
**✅ COMPLETE 2026-12-11:** GB-01..05 اتنفّذوا (بما فيهم GB-04 الاختياري `statusHistory`)؛ `prisma validate` valid · `tsc` EXIT 0 · `modules:generate` 41 بلا generated diff · `verify-swagger` 134/237 exact · full Vitest 43 ملف/341 اختبار PASS · تكامل مستهدف (`admin-views`/`order-status`) 11 PASS. **قيد:** التشغيل على DB المشروع؛ DB اختبار مخصّصة لـ G6 (Q-D14-10) لسه. **`⛔ STOP — GB (بانتظار مراجعة المالك قبل G1)`** — التفاصيل في §18.

### G1 — `G1 — ADMIN PROXY V4 + ORDER PLUMBING` (بلا UI) · ~6h
| Task | P | ما يتعمل |
|---|---|---|
| D14-G1-01 | P0 | registry مغلق: `routes/orderRoutes.ts` (GET `admin-views/orders` + `admin-views/orders/:id`, `orders/:id/status`)، `paymentRoutes.ts` (GET `payments` list OWNER/ADMIN، `:id/confirm`, `:id/reject`)، `shipmentRoutes.ts` (POST `shipments`, `:id/status`, `:id/cod-settlement`)، `invoiceRoutes.ts` (POST `invoices`, `:id/void`)، GET `shipping-carriers?isActive=true`. **لا** `PATCH/DELETE`، **لا** `GET /orders/:id` الخام |
| D14-G1-02 | P0 | **قفل الـ fallback (D14-F3):** `adminReadTarget`/`adminWriteTarget` بيرجعوا schema صريح لكل مسار ويفشلوا (500 مغلق/`ROUTE_NOT_ALLOWED`) لأي مسار مش مسجّل؛ `confirm` يقبل body فاضي/`{}` فقط؛ باقي الأفعال strict |
| D14-G1-03 | P0 | `validation/adminOrder*.ts`: request strict لكل action (مرآة الباك؛ الباك المرجع) + response schemas (decimal strings، ISO، enums، **حذف أي حقل داخلي من الرد حتى لو الباك رجّعه**) |
| D14-G1-04 | P0 | `interface/dashboardOrder.ts` (`IOrderView`, `IOrderListRow`, `IPaymentView`, `IShipmentView`, `IInvoiceView`, `TOrderStatus`…) + barrel |
| D14-G1-05 | P0 | `lib/adminError.ts` + `messages`: خريطة ~45 كود من handoff ⇒ مفاتيح مترجمة (`ORDER_INVALID_STATUS_TRANSITION`, `PAYMENT_ALREADY_CONFIRMED`, `SHIPMENT_ACTIVE_EXISTS`, `INVOICE_ALREADY_ISSUED`, `COD_ALREADY_SETTLED`, …)؛ **اختبار يضمن إن كل كود في handoff له ترجمة** |
| D14-G1-06 | P0 | RTK: `store/dashboardOrderEndpoints.ts` (`injectEndpoints`؛ tags `AdminOrders`, `AdminOrder`, `AdminPayments`)؛ بعد كل mutation ⇒ invalidate `AdminOrder` + `AdminOrders` (+ `router.refresh()` للـ RSC) |
| D14-G1-07 | P0 | RSC reads: `lib/server/adminOrderQueries.ts` (`getAdminOrders(query)`, `getAdminOrder(id)`, `getAdminPayments(query)`, `getAdminCarriers()`) + `lib/adminOrdersQuery.ts` (URL state: `status/paymentStatus/from/to/q/page`) |
| D14-G1-08 | P0 | `lib/orderActionRules.ts` **نقي** (من `allowedNextStatuses` + حالة الدفع/الشحن + الدور ⇒ الأزرار المتاحة؛ يخفي `SHIPPED` اليدوي، DELIVERED/FAILED_DELIVERY حسب Q-D14-4) |
| D14-G1-09 | P1 | `lib/dashboardRoles.ts` + nav (D14-F6): `canViewOrders`/`canManageOrders`/`canReviewPayments`؛ routes patterns للـ breadcrumb (`orders`, `orders/:id`, `payments`) |
| D14-G1-10 | P1 | hygiene (إذن صريح): إصلاح 3 lint errors في `tests/commerceSettingsRender.test.ts` + تقسيم `commerceSettingsForm.test.ts` (210) — اختبارات فقط |
| D14-G1-11 | P0 | vitest: registry resolution (كل مسار مسموح/ممنوع)، schemas، **اختبار تسرّب** (`trackingToken/internalNotes/clientIp/fbp/fbc/eventSourceUrl` ما بتعدّيش من الـ proxy)، `orderActionRules` مصفوفة كاملة، تغطية أكواد الأخطاء |
Verification: `tsc/lint/check/test/build`؛ **rejection matrix محلية** (بلا كتابة): بلا cookie 401 · origin غريب 403 · `PATCH /orders/:id` 404 `ROUTE_NOT_ALLOWED` · حقل غريب 400 · `status:"SHIPPED"` يدوي مرفوض client-side · `DELETE` 405. `⛔ STOP — G1`

**✅ COMPLETE 2026-12-12:** G1-01..11 منفّذة (proxy مغلق + schemas + interfaces + error map + RTK + RSC reads + rules/roles/nav). `tsc` EXIT 0 · `lint` 0 errors (2 تحذيرات قديمة في `CategoryDialog`/`SubcategoryDialog`) · `check` 0 failures / 3 soft warnings (`ProductSettingsFields.tsx` 168، `interface/checkout.ts` 180، `interface/index.ts` 164) · Vitest **21 ملف/113 اختبار PASS** · `build` EXIT 0. **Rejection matrix (HTTP فعلي على 3001، بلا كتابة):** no-cookie 401 `TOKEN_MISSING` · origin غريب 403 `FORBIDDEN` · `PATCH /orders/:id` 404 `ROUTE_NOT_ALLOWED` · `DELETE` 405 · `GET /orders` الخام 404 · حقل غريب 400 `VALIDATION_ERROR` · `status:"SHIPPED"` 400 · detail extra segment 400. **قيد:** DB اختبار مخصّصة (Q-D14-10) لسه؛ مفيش AUTH/API writes حقيقية. **✅ OWNER ACCEPTED 2026-12-12** (المالك وافق على G1 وفتح G2) — التفاصيل في `PROGRESS.md` §116.

### G2 — `G2 — ORDERS LIST + ORDER DETAIL (READ-ONLY)` · ~8h — **يتطلب: G1 (+ GB يُفضَّل)**
| Task | P | ما يتعمل |
|---|---|---|
| D14-G2-01 | P0 | nav «الطلبات» `isAvailable:true` + صلاحيات Q-D14-1؛ `app/…/orders/page.tsx` رقيقة + `loading.tsx` + `metadata.ts` |
| D14-G2-02 | P0 | `components/Dashboard/Orders/`: `OrdersSection` (RSC) ⇒ `OrdersToolbar` (tabs الحالات السبع + فلتر الدفع + تاريخ + بحث) ⇒ `OrdersTable` (جدول من 1024؛ كروت ≤768؛ عمود إجراء بلا scroll أفقي — Q-D12-6) ⇒ `OrderRow` + `OrderStatusBadge`/`PaymentStatusBadge` (ألوان البراند من tokens) + `Pagination` |
| D14-G2-03 | P0 | حالات: skeleton مطابق، error، empty («مفيش طلبات…»)، no-results، out-of-range؛ URL state بالـ `searchParams` |
| D14-G2-04 | P0 | `orders/[id]/page.tsx` رقيقة + `OrderDetailSection` (RSC) بأقسام صغيرة: `OrderHeader` (رقم/حالة/تواريخ) · `OrderCustomerCard` (PII أدنى، تليفون `dir=ltr`) · `OrderItemsTable` (snapshots بلغة الواجهة) · `OrderAddressCard` · `OrderTotalsCard` (**تفكيك 13A لو GB** وإلا المجمّع + تنبيه) · `OrderTimeline` · `OrderPaymentsList` · `OrderShipmentsList` · `OrderInvoiceCard` |
| D14-G2-04b | P0 | **STAFF:** يشوف كل ده، الـ payments بتظهر بملاحظة «محجوبة لصلاحيتك»، وصفر أزرار كتابة |
| D14-G2-05 | P0 | 404 `ORDER_NOT_FOUND` ⇒ صفحة not-found مترجمة؛ `incentiveSnapshot` يتعرض كنص شرح (سبب/نوع) مش JSON خام |
| D14-G2-06 | P1 | ar/en + RTL: أرقام الطلب/SKU/تليفون `dir="ltr"`؛ التواريخ Africa/Cairo؛ العملة من `messages` |
Out of scope: أي action كتابة. DoD: `lint/check/tsc/test/build` خضرا؛ لا ملف >150؛ لا ECommerce↔Dashboard imports. `⛔ STOP — G2`

**✅ IMPLEMENTED 2026-12-12 (بانتظار مراجعة المالك):** G2-01..06 منفّذة بلا أي كتابة أو تعديل باك/DB/env/deps. nav «الطلبات» `isAvailable:true`؛ routes رقيقة `orders/page.tsx` + `loading.tsx` + `metadata.ts` و`orders/[id]/page.tsx` + `loading.tsx` + `not-found.tsx`؛ `OrdersSection` (RSC) + `OrdersToolbar` (tabs الحالات السبع + دفع + مدى تاريخ + بحث) + جدول ≥1024/كروت <1024 + عمود إجراء sticky بلا scroll + `Pagination`؛ حالات skeleton/error/empty/no-results/out-of-range (الفلاتر تفضل ظاهرة)؛ تفاصيل RSC بأقسام: Header/Customer/Address/Items/Totals(13A)/Timeline/Payments(STAFF blocked note)/Shipments(+statusHistory)/Invoice/Incentive (سبب/نوع مترجم، مش JSON)؛ `dir="ltr"` للأرقام/SKU/التليفون، تواريخ Africa/Cairo، والعملة من `messages`. **AUTOMATED:** `tsc --noEmit` EXIT 0 · `lint` 0 errors (2 تحذيرات RHF قديمة) · `check` 0 failures / 3 soft warnings (القديمة فقط) · Vitest **22 ملف/117 اختبار PASS** (منهم `orderFormat`) · `build` EXIT 0 ويضم `/dashboard/orders` و`/dashboard/orders/[id]` للغتين. **قيد:** مفيش BROWSER DOM/VISUAL ولا API authenticated لأن credentials (G6) + DB الاختبار المخصّصة (Q-D14-10) لسه مش متسلّمين. **`⛔ STOP — G2`** — التفاصيل في `PROGRESS.md` §117.

**✅ OWNER ACCEPTED 2026-12-12:** المالك وافق صراحةً على G2 وفتح G3 باسمها؛ قبول G2 لا يغيّر حالة أدلة API/BROWSER/VISUAL.

### G3 — `G3 — ORDER STATUS + PAYMENT REVIEW` (كتابة) · ~7h — **يتطلب: G2 PASS**
| Task | P | ما يتعمل |
|---|---|---|
| D14-G3-01 | P0 | `OrderStatusActions`: أزرار من `orderActionRules`؛ `SHIPPED` مخفي مع تلميح «الشحن بيتم من الشحنة»؛ تأكيد بـ `ui/Dialog` قبل DELIVERED/CANCELED؛ **ممنوع `window.confirm`** |
| D14-G3-02 | P0 | `CancelOrderDialog`: سبب إلزامي (≤1000)، ملاحظة اختيارية (≤2000)؛ لو الطلب له شحنة نشطة ⇒ الزرار disabled بسبب مكتوب (Q-D14-2) |
| D14-G3-03 | P0 | `hooks/useOrderStatusAction.ts`: mutation + busy guard (لا double-submit) + خطأ مترجم (409 transition/unchanged) + invalidate + refetch + toast + `Shake` عند الخطأ |
| D14-G3-04 | P0 | `PaymentProofViewer` (lightbox بـ focus trap/Escape/scroll lock عبر `ui/Dialog`، `StoreImage`، حالة صورة مفقودة) — **بلا تسجيل/تخزين رابط الإثبات** |
| D14-G3-05 | P0 | `PaymentReviewActions`: confirm (حوار تأكيد) / reject (`RejectPaymentDialog` سبب إلزامي)؛ تظهر لـ OWNER/ADMIN فقط وللحالات المسموحة من G0-03؛ بعد النجاح `orderPaymentStatus` يتحدّث من إعادة القراءة |
| D14-G3-06 | P0 | صفحة `payments` (OWNER/ADMIN): طابور «إثباتات منتظرة المراجعة» (`status=PROOF_UPLOADED`) بروابط للطلب — تُعامَل كقراءة + deep link (Q-D14-9) |
| D14-G3-07 | P0 | معالجة **stale state**: لو موظف تاني غيّر الحالة ⇒ 409 ⇒ رسالة «الطلب اتغيّر» + refetch تلقائي (مش خطأ مبهم) |
| D14-G3-08 | P0 | vitest: schemas الأفعال، `orderActionRules`، عدم قبول `reason` فاضي، خريطة أخطاء الدفع |
**✅ IMPLEMENTED 2026-12-12 — بانتظار مراجعة المالك:** `D14-G3-01..08` منفّذة. حالة الطلب من `allowedNextStatuses`؛ الإلغاء يتعطّل مع شحنة نشطة، والتسليم اليدوي يتخفى عند وجود أي شحنة. مراجعة `ONLINE_TRANSFER / PROOF_UPLOADED` لـ OWNER/ADMIN؛ الباك يمنع تأكيد الدفع للطلب الملغى ويسمح برفض إثباته. طابور `/dashboard/payments` ثابت على الإثباتات المنتظرة ويربط ببطاقة الدفعة داخل الطلب. بعد النجاح أو `409` تُعاد قراءة التفاصيل. **AUTOMATED:** `tsc` و`lint` و`check` و`build` نجحوا؛ Vitest **23 ملف / 132 اختبار PASS**. إثبات الكتابة الحية وواجهة المتصفح مؤجل إلى G6/G7. التفاصيل في `PROGRESS.md §118`.

`⛔ STOP — G3`

**✅ OWNER ACCEPTED 2026-12-12:** المالك وافق صراحةً على G3 وفتح G4 باسمها.

### G4 — `G4 — SHIPMENTS, COD & INVOICES` (كتابة) · ~8.5h (يتقسم G4a/G4b) — **يتطلب: G3 PASS**
| Task | P | ما يتعمل |
|---|---|---|
| **G4a** | | |
| D14-G4-01 | P0 | `CreateShipmentDialog`: carrier picker (`isActive=true`)، `expectedCost` (أرقام عربية مطبّعة، ≥0)، `codAmount` (حسب Q-D14-5)، ETA min≤max، trackingNumber، notes؛ يظهر فقط للطلب `PREPARING` بلا شحنة نشطة؛ 409 `SHIPMENT_ACTIVE_EXISTS`/`ORDER_NOT_PREPARING` مترجمين |
| D14-G4-02 | P0 | `ShipmentStatusStepper`: الانتقالات التالية المسموحة فقط من الخريطة؛ `PICKED_UP` عليه نص «الطلب هيتحوّل لمشحون»؛ `CANCELED` مخفي بعد `PICKED_UP` (O-1)؛ بعد كل action refetch للـ order (الحالة الفعلية للطلب) |
| D14-G4-03 | P0 | `CodSettlementDialog`: `reference` إلزامي (≤200)، يظهر فقط للشحنة `DELIVERED` + `codAmount != null` + بلا تسوية سابقة؛ يعرض `codAmount` كما هو (بلا حساب)؛ 409s مترجمة |
| D14-G4-04 | P1 | `ShipmentCard`: أرقام/تواريخ/COD/تسوية؛ timeline لو GB-04 وإلا حالة+تواريخ (D14-F5) |
| **G4b** | | |
| D14-G4-05 | P0 | `IssueInvoiceDialog`: يظهر لـ `CONFIRMED/PREPARING/SHIPPED/DELIVERED` + دفع `CONFIRMED` + بلا فاتورة `ISSUED`؛ أخطاء 400 (اسم/تليفون عميل مفقود) 409 مترجمة |
| D14-G4-06 | P0 | `InvoiceCard` كامل: header + `lines` + مجاميع (`taxTotal`, `taxRateSnapshot` — **مفيش `taxAmount`**) + حالة ISSUED/VOID؛ بلا PDF (Q-D14-6) |
| D14-G4-07 | P0 | `VoidInvoiceDialog` سبب إلزامي؛ بعد VOID يظهر «إعادة إصدار» (O-5) |
| D14-G4-08 | P0 | vitest: أهلية كل زرار (shipment/COD/invoice) + schemas |
| D14-G4-09 | P0 | طباعة الفاتورة حسب Q-D14-6: المالك يراجع اقتراح الطباعة قبل التنفيذ |

**✅ G4-01..08 IMPLEMENTED 2026-12-12:** إنشاء الشحنة، الانتقالات وسجلها، تسوية COD، وإصدار/إلغاء/إعادة إصدار الفاتورة في تفاصيل الطلب. `lint/check/tsc/build` ناجحة · Vitest **26 ملف / 160 اختبار PASS**. إثبات التشغيل الحي والمتصفح في G6/G7. التفاصيل في `PROGRESS.md §119`.

**D14-G4-09 — التصميم معتمد من المالك:** قالب A4 بلغة الصفحة واتجاهها: رقم الفاتورة وتاريخها وحالتها، بيانات البائع والعميل المتاحة من الفاتورة، جدول البنود بعناوين تتكرر على الصفحات التالية، والإجماليات من الباك. علامة واضحة «ملغاة» لو الحالة `VOID`. زر «طباعة الفاتورة» يستخدم `window.print()` مع `@media print` لإظهار الفاتورة فقط وإخفاء عناصر اللوحة.

**✅ G4-09 IMPLEMENTED 2026-12-12:** «معاينة الطباعة» في كارت الفاتورة تفتح صفحة محمية لـ OWNER/ADMIN؛ معرّف الفاتورة لازم يطابق الفاتورة الحالية في قراءة الطلب. الاختبارات الآلية للمعاينة AR/EN، و`VOID`، والرابط القديم، وصلاحية STAFF نجحت (إجمالي **27 ملف / 164 اختبار**). فحص الطباعة البصري ومتعدد الصفحات ضمن G7. التفاصيل في `PROGRESS.md §120`.

`⛔ STOP — G4 (OWNER REVIEW PENDING)`

**✅ OWNER ACCEPTED 2026-12-12:** المالك وافق صراحةً على G4 وفتح G5. فحص الطباعة البصري ما زال في G7.

### G5 — `G5 — DAY 14 STYLE & MOTION` (owner-led — نقرره مع بعض) · ~3h
| Task | P | ما يتعمل (يُحسم مع المالك قبل التنفيذ) |
|---|---|---|
| D14-G5-01 | P0 | ألوان شارات الحالات من tokens البراند (السبع حالات + 5 دفع + 8 شحن) في الثيمات الأربعة؛ بلا أحمر/أخضر عاديين |
| D14-G5-02 | P1 | `OrderTimeline`: ظهور متتابع (`Stagger`)، نقطة الحالة الحالية بنبض هادي (`PulseRing`) |
| D14-G5-03 | P1 | انتقال ناعم لتغيّر الحالة (badge morph / CSS)، `CountUp` لأرقام الطابور فقط (مش للفلوس — decimals + RTL)، hover/lift للصفوف والكروت، `Shake` لأخطاء الحوارات |
| D14-G5-04 | P2 | لحظة نجاح عند `DELIVERED`/تأكيد الدفع (micro-celebration اختيارية — قرار مالك) |
| D14-G5-05 | P0 | `prefers-reduced-motion` محترم، transform+opacity فقط، بلا `layoutId` (LazyMotion) |
**القرار قبل الكود:** اتعرضت ألوان الحالة حسب الثيم (انتظار/تجهيز ذهبي، حركة نحاسي، نجاح زيتوني، فشل كركديه) مع النص والأيقونة، والمالك اختار «نبضة تأكيد» مرة واحدة بعد نجاح تأكيد الدفع أو تسجيل التسليم.

**✅ G5-01..05 IMPLEMENTED 2026-12-12:** شارات الحالات العشرين بثيمات البراند الأربعة؛ `Stagger` للسجل و`PulseRing` للحالة الحالية؛ حركة خفيفة للشارات والكروت وزر الإجراء في الصف؛ `CountUp` لإجمالي الطابور من الباك فقط؛ `Shake` للأخطاء ونبضة صح على نجاح التأكيد أو التسليم. تقليل الحركة مدعوم. `tsc/lint/check/build` ناجحة · Vitest **27 ملف / 164 اختبار PASS**. حساب تباين الشارات من التوكنات: أقل نص **10.60:1** وأقل أيقونة **4.15:1**. الفحص البصري في G7. التفاصيل في `PROGRESS.md §121`.

`⛔ STOP — G5 (OWNER REVIEW PENDING)`

**✅ OWNER ACCEPTED:** المالك وافق صراحةً على G5 وفتح G6. أدلة العرض البصري ما زالت ضمن G7.

### G6 — `G6 — LIVE PROOF` (المالك حاضر + **إذن كتابة صريح**) · ~4.5h + وقت المالك
> **شروط مسبقة (D14-F2):** DB اختبار مخصّصة بماركر `zz-d14-<UTC>` (ممنوع Production)، باك على بورت اختبار، فرونت **production build** (`next build` + `next start` — درس HMR في 13A G8)، credentials OWNER/ADMIN/STAFF تجريبية خارج الريبو. بدونهم الصفوف `BLOCKED` بالسبب — **مش** PASS.
1. **Online:** طلب checkout حقيقي ⇒ إثبات دفع ⇒ **confirm** ⇒ `CONFIRMED→PREPARING` ⇒ شحنة ⇒ `PICKED_UP` (الطلب `SHIPPED`) ⇒ `IN_TRANSIT→OUT_FOR_DELIVERY→DELIVERED` ⇒ فاتورة ⇒ void ⇒ إعادة إصدار.
2. **Reject:** إثبات ⇒ reject بسبب ⇒ العميل يرفع تاني ⇒ ثم cancel بسبب.
3. **COD:** `PICKED_UP`⇒`DELIVERED`⇒ تسوية بمرجع.
4. **المصفوفة السلبية من الواجهة:** انتقال ممنوع 409 · إلغاء بلا سبب · double-click (طلب واحد) · stale (موظفين) · STAFF بلا أدوات + 403 على URL/proxy · cookie منتهي · `PATCH` عبر proxy ⇒ 404.
5. **DB:** صف `OrderStatusHistory`/`ShipmentStatusHistory`/`AuditLog` لكل انتقال، لا duplicates، `changedByEmployeeId` صح؛ التنظيف = CANCELED/VOID (بلا DELETE).
6. **Piggyback (لو GC اتفتحت):** إغلاق D12 G4-08 (صور) وG5-07 (أقسام) في نفس الجلسة.
DoD: كل صف PASS/FAIL/BLOCKED بملف دليل؛ صفر BLOCKED إلا بتنازل مكتوب؛ أدلة بلا توكن/إيميل/IDs/روابط إثبات. `⛔ STOP — G6`

**G6 EXECUTED 2026-12-12:** قاعدة اختبار محلية مستقلة وحسابات OWNER/ADMIN/STAFF بإذن صريح. الدورات Online، Reject/reupload/cancel وCOD وسجلات الـDB نجحت. **FAIL:** رابط المدفوعات المباشر لِـ STAFF يحجب المحتوى لكن يرجّع `200`؛ عمليات الـproxy ترجع `403` كما هو مطلوب. **BLOCKED:** فتح صورة إثبات حقيقية؛ تسجيل إثبات تجريبي وfallback المعاينة نجحا. التفاصيل: [`DAY14_G6_LIVE_PROOF.md`](./DAY14_G6_LIVE_PROOF.md). لا يُعتمد G6 قبل حسم الصفّين.

### G7 — `G7 — BROWSER EVIDENCE` · ~4.5h
> **إذن المالك:** طلب فتح G7 مباشرةً بعد نتيجة G6. الاختبار البصري وDOM يمشي على بيئة الاختبار الموجودة؛ لا اعتماد لـ G6 ولا تغيير لنتيجتيها المعلّقتين.
| المجموعة | الحالات |
|---|---|
| A القوائم | AR/EN × 360/768/1024/1440؛ حالات حقيقية (RECEIVED/CONFIRMED/…/CANCELED)؛ فلاتر + بحث + pagination + empty/no-results |
| B التفاصيل | كل الأقسام بحالات مختلفة (بلا دفع/دفع مرفوض/شحنة نشطة/فاتورة VOID)؛ تفكيك الخصومات ONLINE vs COD |
| C الأفعال | كل حوار: كيبورد (Tab/Escape/focus return)، reduced motion، RTL؛ معاينة طباعة ISSUED/VOID، A4 متعدد الصفحات مع عناوين متكررة وبلا عناصر لوحة |
| D الأدوار | OWNER/ADMIN/STAFF + cookie غير صالح |
| E الثيمات | واحد من كل نوع شاشة × 4 ثيمات |
| F السجلات | console errors=0، network غير متوقع=0، **token scan** + فحص عدم ظهور `trackingToken`/internal fields في DOM/network |
قواعد اللقطات: كل لقطة تُفتح وتُوصف؛ md5 للتكرار؛ مفتوح 360 و768-مع-sidebar لكل شاشة جديدة؛ الفحص المراجع **منفصل** عن OWNER ACCEPTED. `⛔ STOP — G7`

**G7 EXECUTED 2026-12-12:** فُتحت واتوصفت 12 لقطة منقّحة، كل واحدة MD5 مختلف. **D14-F10:** لا قائمة جانبية ولا زر فتح عند 768px. **D14-F11:** معاينة الفاتورة فقدت تنسيقات CSS Module في الـproduction build؛ عند 360px فيه overflow وفي وضع الطباعة الأدوات ظاهرة والناتج Letter بدل A4. الحالات غير المتاحة اتسجّلت `BLOCKED`، بدون كتابة لتغيير بيانات الطلبات في G7. التفاصيل: [`DAY14_G7_BROWSER_EVIDENCE.md`](./DAY14_G7_BROWSER_EVIDENCE.md).

### G8 — `G8 — DAY 14 FINAL REVIEW & HANDOFF` (مراجعة/وثائق فقط) · ~2h
أوامر الفرونت (`lint/check/tsc/test/build`) + مراجعة diff وحدود الملفات + `PROGRESS.md` (§113+) + `frontend/AGENTS.md` (proxy v4 + مسارات الطلبات) + `DAY14_TASKS` (حالة الـ Gates) + **عقد تسليم الـ Dashboard التكميلي/Day 15** (§14). **قبول Day 14 منفصل عن PRODUCTION READY.** `⛔ STOP — G8`

**✅ G8 REVIEW COMPLETE 2026-12-12:** الفحوص الخمسة ناجحة (Vitest **27 ملف / 164 اختبار**). الوثائق اتحدّثت ونتائج G6 (`35/1/1`) وG7 (`48/5/4`) ثابتة. المراجعة سجّلت أربع ملاحظات SOURCE إضافية (`D14-F12..15`). G8 آخر بوابة مطلوبة في الخطة؛ مفيش G9. القبول النهائي يحتاج إصلاح وإعادة التحقق؛ `GC` موصى بها ولسه مقفولة.

### GC — `GC — DAY 12 CARRY-OVER` (UI فقط — Recommended) · ~4h
| Task | ما يتعمل |
|---|---|
| D14-GC-01 | **D12-F4:** استبدال `window.confirm` في `CategoriesContent` بـ `ui/Dialog` موحّد (بنفس رسائل التأكيد) |
| D14-GC-02 | **D12-F6:** نقل `ImageEditDialog`/`ImageDeleteDialog` لـ `ui/Dialog` (focus trap/Escape/إرجاع focus/scroll lock) + حل swap متساوي `sortOrder` بلا no-op صامت |
| D14-GC-03 | **D12-F5 يتأجل:** ترتيب الأقسام الذرّي يحتاج endpoint باك (زي XR-01) ⇒ يتسجّل Day 15+ |
| D14-GC-04 | إغلاق `G4-08`/`G5-07` حيًّا داخل جلسة G6 (بإذن المالك) |
`⛔ STOP — GC`

---

## 6) القرارات (Q-D14-*) — إجابات المالك 2026-12-11 (Q-D14-1..12) · Q-D14-13 بانتظار تأكيد

| # | السؤال | قرار المالك (2026-12-11) | يؤثر على |
|---|---|---|---|
| Q-D14-1 | STAFF يشوف قايمة الطلبات وتفاصيلها (قراءة فقط، الدفع محجوب)؟ وصفحة `payments` = OWNER/ADMIN؟ | **نعم** — STAFF يشوف القايمة + التفاصيل قراءة فقط؛ الدفع محجوب؛ صفحة `payments` OWNER/ADMIN فقط (يصلّح D14-F6) | G1-09/G2 |
| Q-D14-2 | إلغاء طلب له شحنة نشطة: نمنعه في الباك (`409 ORDER_HAS_ACTIVE_SHIPMENT`) + الواجهة تعطّل الزرار؟ | **نعم** (`GB-03`) — منع في الباك + تعطيل الزرار في الواجهة | GB/G3 |
| Q-D14-3 | إعادة الشحن بعد `FAILED_DELIVERY` (إضافة انتقال `FAILED_DELIVERY→PREPARING`)؟ | **تأجيل** — لا نضيف الانتقال؛ الواجهة تعرض الحالة + DELIVERED/CANCELED فقط | G3/G4 |
| Q-D14-4 | أزرار الطلب اليدوية `DELIVERED`/`FAILED_DELIVERY` لما فيه شحنة موجودة؟ | **نعم تتخفى** عند وجود شحنة؛ تظهر فقط للطلب بلا شحنات (الشحنة هي اللي بتحرّكهم) | G1-08/G3 |
| Q-D14-5 | `codAmount` عند إنشاء شحنة COD: نملأه مقترحًا من `grandTotal` (قابل للتعديل + تحذير) أو يدوي من غير اقتراح؟ | **نعم — prefill من `grandTotal`** كـ string، قابل للتعديل + تحذير، بلا حساب في الفرونت (وفقط لطلب COD) | G4-01 |
| Q-D14-6 | طباعة/PDF للفاتورة؟ | **نعم — الطباعة داخل Day 14** (Print Layout احترافي يخفي عناصر الداشبورد، `window.print()`/`@media print`)؛ **لا PDF Engine/Backend/Deps**؛ التنفيذ المقترح يُراجع قبل الكود | §3.1/G4b |
| Q-D14-7 | نوافق على `BE-D14-2` (قايمة admin بالعميل/الدفع/البحث) بدل القايمة الخام؟ | **نعم** | GB-02/G2 |
| Q-D14-8 | نوافق على `BE-D14-1` (تفكيك 13A في admin view)؟ | **نعم — Required عمليًا** | GB-01/G2 |
| Q-D14-9 | صفحة `payments` طابور مراجعة صغير (OWNER/ADMIN) ولا الدفع جوه الطلب بس؟ | **نعم — طابور صغير** + deep link للطلب | G3-06 |
| Q-D14-10 | إذن G6: DB اختبار مخصّصة + credentials تجريبية خارج الريبو + كتابة بماركر `zz-d14-<UTC>` + تنظيف بلا DELETE (نفس 13 G7/13A G8)؟ | **نعم** — البروتوكول معتمد؛ التسليم الفعلي قبل G6 | G6 |
| Q-D14-11 | polling/real-time للطلبات الجديدة؟ | **لا** — زر تحديث + `router.refresh()`؛ الـ badge مع notifications لاحقًا | §3.1 |
| Q-D14-12 | `GC` (D12-F4/F6) داخل Day 14؟ | **نعم** | GC |
| Q-D14-13 | commit مسؤولية المالك (موروث Q-D12-1) — لا commit/push/deploy بلا إذن | **بانتظار تأكيد المالك** | — |

---

## 7) الاعتماديات والمسار الحرج

```
G0 ─► GB (باك، إذن مستقل) ─┐
  └─► G1 (proxy بلا UI) ────┴─► G2 (قراءة) ─► G3 (حالة + دفع) ─► G4a (شحن/COD) ─► G4b (فواتير) ─► G5 (شكل) ─► G6 (حي) ─► G7 (متصفح) ─► G8
                                                          GC (D12 carry-over) بالتوازي مع G5 · G6 يحتاج credentials + DB اختبار من المالك
```
المسار الحرج: **G1 ← G2 ← G3 ← G4 ← G6**. G1 يقدر يمشي بالتوازي مع GB (الـ schemas بتتعدّل بعد GB-01/02 بتغيير صغير). G4 يعتمد على G3 (نفس hooks/حوارات). G6 محجوب بدون جهوزية D14-G0-05.

## 8) المخاطر

| ID | الخطر | التخفيف |
|---|---|---|
| R-D14-UNPROVEN | شاشات كتابة فلوس/حالات بلا إثبات حي (نمط Day 10–13) | G6 إلزامي + credentials قبل البدء؛ BLOCKED ≠ PASS |
| R-D14-PROXY | الـ proxy يتحوّل لـ passthrough مفتوح أو بـ fallback schema غلط | G1-02 قفل الـ fallback + registry مغلق + اختبارات رفض |
| R-D14-LEAK | تسرّب `trackingToken`/internal/PII/رابط الإثبات | Zod يحذف الحقول؛ اختبار تسرّب؛ STAFF بلا payments؛ token scan في G7 |
| R-D14-MONEY | حساب فلوس في الفرونت | قاعدة §0.4؛ عرض strings فقط؛ مراجعة diff تدوّر على `Number(`/`parseFloat`/`+` على مبالغ |
| R-D14-RACE | موظفين على نفس الطلب | 409 ⇒ refetch + رسالة؛ busy guards؛ اختبار stale في G6 |
| R-D14-GB | `GB` تتأجل ⇒ شاشة بلا تفكيك/بلا عميل | fallback موثّق كقيد؛ لا ادعاء اكتمال |
| R-D14-CANCEL | إلغاء طلب بشحنة نشطة يكسر الـ order-sync | Q-D14-2 + GB-03؛ الواجهة تمنع حتى لو الباك لسه |
| R-D14-BUILD | فشل Turbopack build المتقطع (`0xc0000142`) | G0-02 يسجّل النتيجة الحقيقية؛ `next build --webpack` تشخيصيًا بدون تعديل config |
| R-D14-SCOPE | ضغط لإضافة carriers/coupons/reports/PDF | §3.1؛ أي إضافة = Gate جديد |
| R-D14-SIZE | ملفات كبيرة (حوارات/جداول) | قايمة الملفات §10؛ split عند 150 |
| R-D14-MONEY-BE | F-C1 (خصم سالب) بيأثر على إجماليات الطلبات اللي الواجهة هتعرضها | يتسجّل كمتابعة باك قبل الإطلاق (§14)؛ مش جزء Day 14 |

## 9) التقدير (ساعات مطوّر واحد، بدون انتظار المالك)

| Gate | ساعات | الجلسة |
|---|---:|---|
| G0 | 2 | 14A |
| GB (باك) | 4.5 | 14A |
| G1 | 6 | 14A |
| G2 | 8 | 14A |
| G3 | 7 | 14A |
| **14A** | **27.5** | |
| G4 (a 4.5 + b 4) | 8.5 | 14B |
| G5 | 3 | 14B |
| G6 | 4.5 (+ وقت المالك) | 14B |
| G7 | 4.5 | 14B |
| G8 | 2 | 14B |
| **14B** | **22.5** | |
| **الإجمالي Required** | **≈ 50 ساعة** | ≈ 6 أيام عمل |
| GC (Recommended) | 4 | مع 14B |

## 10) الملفات المتوقعة (إرشادية — المنفّذ يسلّم القايمة النهائية قبل الكود)

| المنطقة | الملفات | الوظيفة |
|---|---|---|
| G1 | `lib/server/admin/routes/{order,payment,shipment,invoice}Routes.ts`، `routeTable.ts`، `proxyTargets.ts`، `validation/adminOrder{,Actions,Views}.ts`، `interface/dashboardOrder.ts`، `store/dashboardOrderEndpoints.ts`، `lib/server/adminOrderQueries.ts`، `lib/adminOrdersQuery.ts`، `lib/orderActionRules.ts`، `lib/adminError.ts`، `lib/dashboardRoles.ts`، `lib/dashboardRoutePatterns.ts`، `tests/**` | proxy + تحقق + قواعد |
| G2 | `app/…/orders/{page,loading,metadata}`، `orders/[id]/{page,loading}`، `components/Dashboard/Orders/{OrdersSection,OrdersToolbar,OrdersTable,OrderRow,OrderStatusBadge,PaymentStatusBadge}.tsx`، `components/Dashboard/Orders/Detail/{OrderDetailSection,OrderHeader,OrderCustomerCard,OrderItemsTable,OrderAddressCard,OrderTotalsCard,OrderTimeline,OrderPaymentsList,OrderShipmentsList,OrderInvoiceCard}.tsx`، `components/Skelton/{OrdersTable,OrderDetail}Skeleton.tsx`، `data/dashboardNavLinks.ts` | القراءة |
| G3 | `components/Dashboard/Orders/Actions/{OrderStatusActions,CancelOrderDialog,PaymentProofViewer,PaymentReviewActions,RejectPaymentDialog}.tsx`، `hooks/{useOrderStatusAction,usePaymentReview}.ts`، `app/…/payments/*`، `components/Dashboard/Payments/*` | الحالة + الدفع |
| G4 | `components/Dashboard/Orders/Shipping/{CreateShipmentDialog,ShipmentStatusStepper,CodSettlementDialog,ShipmentCard}.tsx`، `components/Dashboard/Orders/Invoice/{IssueInvoiceDialog,VoidInvoiceDialog,InvoiceLines,InvoicePrintLayout}.tsx`، `hooks/{useShipmentActions,useInvoiceActions,usePrintInvoice}.ts` | شحن + فواتير + **طباعة Q-D14-6 (Print Layout فقط — بلا PDF/Backend/Deps)** |
| GC | `CategoriesContent.tsx`، `components/Dashboard/Products/Images/Image{Edit,Delete}Dialog.tsx` | carry-over |
| الكل | `messages/{ar,en}.json` (≈ 120–160 مفتاح جديد، نفس المفاتيح)، `docs/PROGRESS.md`، `frontend/AGENTS.md` | i18n + سجل |
لا يُلمس: `store/baseApi.ts`، `components/ECommerce/**`، `.env*`، `package.json`، الباك (ما عدا `GB`)، `components/ui/*` (feature-specific).

## 11) عقود الـ proxy بعد G1 (الباقي `404 ROUTE_NOT_ALLOWED`)

| الطريقة + المسار | Body (strict) | الدور (الباك المرجع) |
|---|---|---|
| GET `admin-views/orders` · `admin-views/orders/:id` | — | OWNER/ADMIN/STAFF |
| GET `payments` (`status,orderId,page,limit`) | — | OWNER/ADMIN |
| GET `shipping-carriers?isActive=true` | — | أي موظف |
| POST `orders/:id/status` | `{status, reason?, note?}` (`reason` إلزامي عند CANCELED؛ `SHIPPED` مرفوض) | OWNER/ADMIN |
| POST `payments/:id/confirm` | فاضي/`{}` | OWNER/ADMIN |
| POST `payments/:id/reject` | `{reason}` | OWNER/ADMIN |
| POST `shipments` | `{orderId, carrierId, trackingNumber?, expectedCost, codAmount?, etaMinDays?, etaMaxDays?, notes?}` | OWNER/ADMIN |
| POST `shipments/:id/status` | `{status, reason?, note?}` | OWNER/ADMIN |
| POST `shipments/:id/cod-settlement` | `{reference}` | OWNER/ADMIN |
| POST `invoices` | `{orderId}` | OWNER/ADMIN |
| POST `invoices/:id/void` | `{reason}` | OWNER/ADMIN |
**ممنوع في الـ proxy:** `GET /orders/:id` الخام · `PATCH/DELETE` على أي كيان طلب · `POST/PATCH /payments` المولّد (O-7).

## 12) الأمان والتحقق والتجربة

1. التوكن httpOnly؛ كل الكتابة same-origin؛ body ≤64KB؛ الـ proxy بيرد بما اتحقق منه Zod فقط.
2. الأدلة بلا إيميل/توكن/cookie/employee id/رابط إثبات/تليفون حقيقي؛ خارج الريبو.
3. i18n: كل النص في `messages`؛ ICU بأقواس مفردة؛ plurals عربية كاملة للعدّادات؛ لا عرض لكود الخطأ الخام.
4. a11y: حوارات على `ui/Dialog`؛ label ظاهر؛ `aria-live` لنتيجة الإجراء؛ 44px؛ الحالة مش بلون وحده.
5. الأهداف 360/768/1024/1440؛ الإجراءات الأساسية بدون scroll أفقي.

## 13) DoD (Day 14)

كل Required Gates مقفولة بأدلة · `lint/check/tsc/test/build` خضرا (أو فشل build موثّق بسببه) · **صفر `window.confirm`** · لا حساب فلوس في الفرونت · لا ملف >200 (هدف ≤150) · لا `any`/ألوان خام/نص hard-coded · `ar`=`en` · لا تسرّب حقول داخلية/توكن · proxy مغلق + rejection matrix خضرا · **G6 بصفر BLOCKED (أو تنازل مكتوب)** · لقطات G7 مفتوحة وموصوفة · الوثائق متزامنة · **قبول Day 14 منفصل عن PRODUCTION READY** (يفضل NOT READY: Dashboard تكميلي، BE-5/6/8، CSP، نشر، D15).

## 14) المتبقي بعد Day 14 (غير مجدول — نقرر مكانه بعد ما نخلّص Day 14)

| # | الشغل | يعتمد على | ملاحظة |
|---|---|---|---|
| R-1 | **Dashboard تكميلي A:** customers (إحصائيات/دمج/عناوين) · reports (charts — `recharts` مش مركّب، الـ `GET /api/reports/*` موجود في المصدر) · audit-logs read-only · search-logs (`zero-result`) · document-sequences | BE-7/8؛ قرار O-3 (STAFF reads) | الخطة الأصلية يوم 7 |
| R-2 | **Dashboard تكميلي B:** promotions · coupons (**بعد إصلاح F-C1/F-C6 + AuditLog**) · shipping-carriers/tariffs CRUD (**بعد F-C4/F-C5**) · banners/static-pages/FAQ · notifications · marketing-events · system-settings العامة (`TAX_RATE`/contact + F-S1) | متابعات `DAY13A_G6_COMMERCE_AUDIT_FOLLOWUPS` §4 | الخطة الأصلية يوم 5–6 |
| R-3 | **باك قبل الإطلاق:** G6 Day 13 (BE-5 rate limit login · BE-6 حماية OWNER) · BE-8 audit تلقائي · F-A1 (تزوير audit) · O-3/O-7 · ترتيب الأقسام الذرّي (D12-F5) · `FAILED_DELIVERY→PREPARING` (Q-D14-3) · Q-D13A-23 | قرارات مالك | |
| R-4 | **الإطلاق (Day 15):** SEO sitemap · CSP (Cloudinary allowances) · Lighthouse ≥95 · D15 multi-subcategory (migration بإذن مستقل) · dark-mode polish · ختم الإنتاج · `npm run build` ثابت | R-3 | |
| R-5 | **دين صيانة:** 5 ملفات >200 سطر (4 باك + 1 اختبار) · lint warnings RHF `watch()` · 3 warnings في `check` · تصحيح وثائق «NO COMMIT» | إذن لكل refactor | |
| R-6 | **Backlog بقرار مالك:** Carrier API · ETA ديناميكي · retry تسليم · Loyalty · Meta Pixel/CAPI · بوابة دفع/Refunds · Smart Egypt Address · CSV import UI · aliases/bundle components · **PDF export سيرفر-سايد** (الطباعة بالمتصفح دخلت Day 14 — Q-D14-6) · polling/notifications للطلبات الجديدة | | |

**اقتراح تقريبي للجدولة (للنقاش — مش التزام):** Day 15 = R-3 + R-4 (إطلاق تجريبي) ثم Day 16–17 = R-1 + R-2؛ أو العكس لو عايز اللوحة الكاملة قبل الإطلاق. القرار للمالك.

## 15) سجل التغيير

| Version | Date | Status | Change |
|---|---|---|---|
| 1.0 | 2026-12-11 | `PLAN WRITTEN — NO GATE OPENED — NO IMPLEMENTATION — Q-D14-1..13 OPEN` | مراجعة Day 13/13A بفحوص قراءة فقط (tsc/vitest/check/lint) + تدقيق المصدر (D14-F1..F9) + تخطيط Day 14 في 9 Gates + `GB` + `GC` + المتبقي بعد Day 14. لا كود/باك/DB/PROGRESS اتلمس. |
| 1.2 | 2026-12-11 | `G0 COMPLETE — AWAITING OWNER — NO CODE/API/DB` | تنفيذ `D14-G0-01..06`: baseline `908dc8e` + 6 وثائق، فحوص فعلية (tsc/vitest/check/lint/build/backend vitest/verify-swagger)، مصفوفة أهلية من المصدر، حل #13/#14، وتسجيل Q-D14-1..12 (Q-D14-6 = طباعة داخل Day 14 بلا PDF/Backend/Deps). تفاصيل §17. |
| 1.3 | 2026-12-12 | `G2 OWNER ACCEPTED · G3 IMPLEMENTED — AWAITING OWNER` | تسجيل قبول G2 وتنفيذ G3-01..08 وأدلتها في `PROGRESS.md §118`. |
| 1.4 | 2026-12-12 | `G3 OWNER ACCEPTED · G4-01..08 IMPLEMENTED · PRINT DESIGN REVIEW PENDING` | تسجيل قبول G3 وتنفيذ عمليات الشحن وCOD والفواتير؛ عرض اقتراح الطباعة Q-D14-6 قبل تنفيذها. |
| 1.5 | 2026-12-12 | `G4 IMPLEMENTED — OWNER REVIEW PENDING` | المالك اعتمد تصميم الطباعة؛ تنفيذ G4-09 ومعاينة A4 مع تحقق الدور والمعرّف، واختبارات عرض للغتين. |
| 1.6 | 2026-12-12 | `G4 OWNER ACCEPTED · G5 IMPLEMENTED — OWNER REVIEW PENDING` | اعتماد G4 وتصميم G5، وتنفيذ ألوان الحالات والحركة ونبضة نجاح مؤقتة؛ أدلة الفحوص وحساب التباين في `PROGRESS.md §121`. |
| 1.7 | 2026-12-12 | `G5 OWNER ACCEPTED · G6 EXECUTED — NOT PASS` | تنفيذ المصفوفة الحية على DB مستقلة: 35 PASS / 1 FAIL / 1 BLOCKED؛ الدليل في `DAY14_G6_LIVE_PROOF.md`. |
| 1.8 | 2026-12-12 | `G7 EXECUTED — NOT PASS` | فتح G7 بتوجيه المالك مع بقاء نتيجتي G6؛ 48 PASS / 5 FAIL / 4 BLOCKED و12 لقطة راجعناها؛ التفاصيل في `DAY14_G7_BROWSER_EVIDENCE.md`. |
| 1.9 | 2026-12-12 | `G8 REVIEW COMPLETE — DAY 14 NOT ACCEPTED` | مراجعة وفحوص وتسليم من غير تعديل كود، وتحديد متبقي G6/G7 وGC وأعمال ما قبل الإطلاق. |

📌 **الخطوة الجاية: تحديد نطاق إصلاح نتائج G6/G7 من [تقرير التسليم](./DAY14_G8_FINAL_REVIEW.md)، وإعادة التحقق قبل قبول اليوم 14.**

---

## 16) إضافة 2026-12-11 — مسار الشحن (SZ) + خطة الإصلاح (بدون حذف أي مهمة)

> المرجع الكامل: `frontend/docs/DAY14_PRE_REMEDIATION_AUDIT.md` ·
> `frontend/docs/REMEDIATION_ROADMAP.md` · `backend/docs/SHIPPING_MANAGEMENT_GATES.md`.
> **مفيش أي مهمة Day 14 اتحذفت.** الإضافة دي توضّح التداخل فقط.
> **لا Gate مفتوحة.** لا كود/schema/DB اتلمس.

### 16.1 تداخل إلزامي مع `GB`/`G2`
- مطلوب شحن بمستوى المحافظة بسعرين (Online/COD) و هو تغيير معماري + schema.
- **قرار عقد التسعير + شكل `incentiveSnapshot.shippingRate`** لازم يتثبّت
  (`SZ-1`/`SZ-2`) **قبل** بناء شاشة إجماليات الطلب في `G2`، وإلا نعيد بناءها.
- `GB` يتوسّع اختياريًا ليضم حقول 13A الناقصة (`D14-F1`) + عقد شحن.
- `G2` تعرض بطاقة إجماليات تتعامل مع snapshot قديم (`shippingRate=null`) وجديد.

### 16.2 فصل صريح
- `G4` = **عمليات الشحنة** (create/status/COD/invoice) — **ليست** إعداد محافظات.
- إعداد الشحن (شاشة المحافظات/الأسعار) = مسار مستقل `SZ-3` **بعد** Day 14.
- `GC` يبقى Day12 carry-over كما هو.

### 16.3 ما قبل Day 14 (موصى به)
- `B-R1` إصلاح سلامة الأموال `F-C1/F-C6` (إلزامي قبل أي UI تجاري).
- `B-R2` سلامة AuditLog `F-A1`.
- `SZ-1` + `SZ-2` (أو على الأقل تثبيت عقد الـ Snapshot) قبل `G2`.
- `D-R0` تزامن حالة الوثائق (تصحيح «NO COMMIT» + تسجيل OWNER ACCEPTED بنطاقه).

### 16.4 قرارات مالك مضافة
- `Q-SZ-1..9` في `SHIPPING_MANAGEMENT_GATES.md` §6.
- `O-1..9` في `DAY14_PRE_REMEDIATION_AUDIT.md` §6.

### 16.5 سجل التغيير
| Version | Date | Status | Change |
|---|---|---|---|
| 1.1 | 2026-12-11 | `PLAN EXTENDED — NO GATE OPENED` | إضافة §16: مسار شحن SZ مستقل، تداخل GB/G2، فصل G4، خطة إصلاح قبل/بعد Day 14. لم تُحذف أي مهمة. |

---

## 17) G0 RESULT — `G0 — DAY 14 PREFLIGHT` (وثائق/فحص فقط) — 2026-12-11

**الحكم: ✅ COMPLETE (tasks PASS ما عدا ملاحظة بيئة مسجّلة) — بانتظار موافقة المالك قبل `GB`. لا كود/API/schema/DB/deps/env اتلمس.**

### 17.1 Baseline (D14-G0-01)
- `HEAD = 908dc8e "End Day 13"`.
- العمل غير المُلتزم **مقصود ووثائقي فقط (6 ملفات):** `backend/docs/DAY14_HANDOFF.md` (M) · `frontend/docs/PROGRESS.md` (M) · `backend/docs/SHIPPING_MANAGEMENT_GATES.md` (??) · `frontend/docs/DAY14_PRE_REMEDIATION_AUDIT.md` (??) · `frontend/docs/DAY14_TASKS.md` (??) · `frontend/docs/REMEDIATION_ROADMAP.md` (??).
- `git status` بيطلّع تحذيرات لمجلدات `Day7-caching/**/.claude|.windsurf/skills` و`Om-Eman/backend/**` مش موجودة — **غير مرتبطة بالشغل** ومفيش ملفات متأثرة.
- **تصحيح الوثائق:** أُضيفت ملاحظة تصحيح لـ `docs/DAY13_TASKS.md` و`docs/DAY13A_G9_FINAL_REVIEW.md` («NO COMMIT» = وصف لحظة التنفيذ؛ الحالة الحالية committed في `908dc8e`).

### 17.2 الفحوص الفعلية (D14-G0-02 — كل أمر لوحده)
| # | الأمر | النتيجة الفعلية |
|---|---|---|
| 1 | `frontend: npx tsc --noEmit` | **EXIT 0** |
| 2 | `frontend: npx vitest run` | **15 ملف / 85 اختبار PASS** |
| 3 | `frontend: npm run check` | 547 ملف / 1074 مفتاح — **0 failures / 3 warnings** (`ProductSettingsFields.tsx` 168 · `interface/checkout.ts` 180 · `interface/index.ts` 164) |
| 4 | `frontend: npm run lint` | ❌ **EXIT 1 — 3 errors** (`react/no-children-prop` `tests/commerceSettingsRender.test.ts:57,62,63`) + **2 warnings** (`react-hooks/incompatible-library` `CategoryDialog.tsx:50:18` · `SubcategoryDialog.tsx:50:18`) |
| 5 | `frontend: npm run build` | **EXIT 0** — «✓ Compiled successfully in 8.1s» |
| 6 | `backend: npx vitest run` | ❌ **1 failed / 42 passed (43 ملف) — 1 failed / 333 passed (334 اختبار)**. الفشل: **Prisma interactive transaction timeout** (`5000ms` vs `5199ms`) عند `src/services/shipment-create.service.ts:105` (`tx.auditLog.create`) داخل `tests/integration/g4-actions.test.ts:119`/`:227`. **البيئة: `.env` الحالي للمشروع — لم نُنشئ DB اختبار مخصّصة في G0.** |
| 7 | `backend: npx tsx scripts/verify-swagger.ts` | **✅ 133 paths / 236 operations — «Swagger spec matches the live routes exactly.»** |

**قراءة النتائج:**
- الفرونت: `tsc/vitest/check/build` خضرا. `lint` فاشل بـ 3 أخطاء اختبار قديمة (D14-F8، وإصلاحها مرشّح في `G1-10` بإذن) — مش كود إنتاج.
- الباك: `verify-swagger` أخضر. اختبار تكامل واحد فشل بـ **timeout بيئي** (مش assertion على منطق) — **مسجّل كما هو، مش PASS**. **قبل `GB`**: إعادة تشغيل الباك على DB اختبار مخصّصة (زي Day 13 G7/13A G8) لازم تطلع خضرا، وإلا `GB` verification = BLOCKED بالسبب.
- `build` أخضر النهارده ⇒ لا حاجة لـ `--webpack` تشخيصيًا.

### 17.3 مصفوفة الأهلية من مصدر الباك (D14-G0-03)
> المصدر هو المرجع، مش الوثيقة. الأزرار في `orderActionRules` تتبع الجدول ده.

**Order status — `POST /api/orders/:id/status` (OWNER/ADMIN)** — `utils/order-transitions.ts` + `services/order-status.service.ts` + `orderActions/validation.ts`
| من | إلى (يدوي مسموح) | ملاحظة |
|---|---|---|
| RECEIVED | CONFIRMED · CANCELED | |
| CONFIRMED | PREPARING · CANCELED | |
| PREPARING | CANCELED | `SHIPPED` **ليس يدوي** — يتعمل من شحنة `PICKED_UP` |
| SHIPPED | DELIVERED · FAILED_DELIVERY | يُخفى يدويًا لو فيه شحنة (Q-D14-4) |
| FAILED_DELIVERY | DELIVERED · CANCELED | لا `PREPARING` (Q-D14-3 مؤجل) |
| DELIVERED / CANCELED | — | نهائي |
- `CANCELED` يتطلب `reason` (Zod + service). `SHIPPED` مرفوض كفعل يدوي.
- **Q-D14-2** (GB-03): إلغاء طلب له شحنة نشطة **غير محمي حاليًا** في الباك ⇒ يُمنع في `GB` بـ `409 ORDER_HAS_ACTIVE_SHIPMENT`، والواجهة تعطّل الزرار حتى قبل GB.

**Payment review — `POST /api/payments/:id/confirm|reject` (OWNER/ADMIN)** — `services/payment-review.service.ts` + `payment-review-guards.ts`
- المراجعة فقط لـ `ONLINE_TRANSFER` + `PROOF_UPLOADED` (`ensureReviewable`).
- **COD لا يتأكد من هنا** ⇒ `PAYMENT_INVALID_METHOD`؛ تأكيد COD فقط عبر تسوية الشحنة.
- Confirm بلا body (strict empty). Reject يتطلب `reason`. طلب `CANCELED` ⇒ `ORDER_CANCELED`.
- بعد أي إجراء: `order.paymentStatus` يُشتق (CANCELED يُتجاهل؛ CONFIRMED > PROOF_UPLOADED > PENDING > REJECTED) ⇒ الواجهة تعيد قراءة الطلب.

**Shipment — `POST /api/shipments` (OWNER/ADMIN)** — `services/shipment-actions.service.ts` + `shipment-create.service.ts` + `shipmentActions/validation.ts`
- الطلب لازم `PREPARING` (`ORDER_NOT_PREPARING`)؛ شحنة نشطة واحدة فقط (`SHIPMENT_ACTIVE_EXISTS`) بـ row lock (بلا schema).
- الحقول: `orderId, carrierId, expectedCost` (≥0)، `trackingNumber?`، `codAmount?` (≥0)، `etaMin/Max?` (min≤max)، `notes?`.
- **Q-D14-5:** الواجهة تملأ `codAmount` من `grandTotal` (string، قابل للتعديل + تحذير) لطلب COD فقط — عرض بلا حساب.

**Shipment status — `POST /api/shipments/:id/status` (OWNER/ADMIN)** — `utils/shipment-transitions.ts` + `services/shipment-status.service.ts`
| من | إلى |
|---|---|
| PENDING | PREPARING · CANCELED |
| PREPARING | PENDING · PICKED_UP · CANCELED |
| PICKED_UP | IN_TRANSIT |
| IN_TRANSIT | OUT_FOR_DELIVERY |
| OUT_FOR_DELIVERY | DELIVERED · FAILED |
| DELIVERED / FAILED / CANCELED | — |
- إلغاء بعد `PICKED_UP` ممنوع (`SHIPMENT_CANCEL_AFTER_PICKUP_BLOCKED`).
- **Order sync:** `PICKED_UP→SHIPPED` · `DELIVERED→DELIVERED` · `FAILED→FAILED_DELIVERY` ⇒ بعد كل action refetch للطلب.
- **Active** (لحارس الإلغاء/زر إنشاء الشحنة): `PENDING, PREPARING, PICKED_UP, IN_TRANSIT, OUT_FOR_DELIVERY`.

**COD settlement — `POST /api/shipments/:id/cod-settlement` (OWNER/ADMIN)** — `services/cod-settlement.service.ts`
- الشحنة لازم `DELIVERED` (`SHIPMENT_NOT_DELIVERED`) · بلا تسوية سابقة (`COD_ALREADY_SETTLED`) · `codAmount != null` (`SHIPMENT_COD_AMOUNT_MISSING`) · `reference` إلزامي (≤200).
- يسجّل `codCollected` ويؤكد دفع COD في نفس الـ tx.

**Invoice — `POST /api/invoices` (OWNER/ADMIN)** — `services/invoice-issue.service.ts`
- الطلب ∈ `CONFIRMED/PREPARING/SHIPPED/DELIVERED` + `paymentStatus=CONFIRMED` + بلا فاتورة `ISSUED` + تليفون عميل. Body: `{orderId}`.
- **Void — `POST /api/invoices/:id/void`:** `reason` إلزامي (≤1000)؛ `INVOICE_ALREADY_VOID` لو ملغاة. بعد VOID ⇒ «إعادة إصدار» (O-5).

**Reads:** `GET /api/admin-views/orders/:id` + `GET /api/products` = `OWNER/ADMIN/STAFF` (`adminViews/router.ts`)؛ `GET /api/orders` = authenticated (كل الأدوار) لكن **بلا اسم/تليفون/طريقة دفع** (D14-F4) ⇒ `GB-02`؛ `GET /api/payments` = `OWNER/ADMIN` بفلاتر `status/method/orderId/q/page/limit`؛ `GET /api/shipping-carriers?isActive=true` للـ picker.

### 17.4 NEEDS CHECK (D14-G0-04)
- **#13 صورة إثبات الدفع = RESOLVED (SOURCE):** `payment.proofImageUrl` مخزّن كـ string؛ `shared/proof-image.ts` يتحقق من `https://res.cloudinary.com/<cloud>/image/upload/om-eman/proofs/<hash>/<file>`؛ `uploads/service.ts` يوقّع folder `om-eman/proofs` **بلا** `type: authenticated` ⇒ **public delivery URL**. العرض بـ `StoreImage`. **فتح رابط حقيقي في المتصفح لم يتم في G0** (مفيش sample/DB creds) — **صف G6** (مع مراعاة §0.7: ممنوع تسجيل الرابط في الأدلة).
- **#14 cache صفحة التتبع = RESOLVED:** `store/trackApi.ts` = RTK Query client (`useGetTrackedOrderQuery`) و`app/[locale]/(Store)/track/page.tsx` **بلا `"use cache"`** ⇒ لا revalidation tag مطلوبة.
- **D14-F3 (proxy fallback) = CONFIRMED:** `adminReadTarget` بيرجع `adminEmployeeSchema` و`adminWriteTarget` بيرجع `adminProductRowSchema` لأي مسار غير معروف ⇒ `G1-02` يقفلها.

### 17.5 جهوزية G6 (D14-G0-05)
- المالك **وافق على البروتوكول** (Q-D14-10): DB اختبار مخصّصة + `OWNER/ADMIN/STAFF` تجريبية خارج الريبو + ماركر `zz-d14-<UTC>` + تنظيف بلا DELETE.
- **التسليم الفعلي (DB + credentials) لسه لم يحدث** ⇒ **G6 = PENDING (dependency)**. لو مش متاح قبل G6 ⇒ الصفوف `BLOCKED` بالسبب، مش PASS.

### 17.6 قرارات المالك (D14-G0-06)
- Q-D14-1..12 اتسجّلوا في §6 (Q-D14-6 = طباعة الفاتورة **داخل Day 14** بلا PDF/Backend/Deps).
- Q-D14-13 (commit مسؤولية المالك) = **بانتظار تأكيد** — لا commit/push/deploy.

### 17.7 تأكيد النطاق
- **صفر** تعديل كود/API/schema/migration/DB/deps/`.env`/history. تعديلات G0: `DAY14_TASKS` (§6/§17) + `PROGRESS §114` + ملاحظتا تصحيح في `DAY13_TASKS`/`DAY13A_G9_FINAL_REVIEW` — فوق الـ 6 وثائق الموجودة في baseline (§17.1).
- **بلوكرز/ديون معروفة قبل/داخل `GB`:**
  1. backend vitest 1 failure (transaction timeout) — يتحل بإعادة التشغيل على DB اختبار مخصّصة قبل اعتماد `GB`.
  2. G6 credentials/DB (dependency لاحقة).
  3. Q-D14-6: عرض تصميم تنفيذ الطباعة قبل الكود (بلا Backend/Engine/Deps).
- **الخطوة الجاية:** موافقة المالك على G0 ⇒ فتح `GB` باسمها (بإذن باك مستقل).

`⛔ STOP — G0`

---

## 18) نتيجة تنفيذ GB (2026-12-11)

> إذن المالك: «موافق افتح GB» — باك فقط، بلا schema/migration/deps/`.env`/DB writes. `adminViews` module محفوظ من المولّد.

**الملفات (باك):**
- `modules/adminViews/order-select.ts` — 7 حقول 13A + `pricingConfigVersion` + `pricingSnapshotAt` + `incentiveSnapshot` + `statusHistory` لكل شحنة.
- `modules/adminViews/order-mapper.ts` — تحويل الحقول الجديدة + تواريخ `statusHistory`.
- `modules/adminViews/schemas/order-incentive.ts` **(جديد)** — Zod مفلتر: النوع/القيمة/السبب/الوقت فقط؛ بلا IDs/selectors/حدود/نوافذ زمنية/`combination`.
- `modules/adminViews/schemas/order-view.ts` + `schemas/order-parts.ts` — عقد الرد المحدّث.
- `modules/adminViews/schemas/order-list.ts` + `order-list.ts` **(جديد)** — قايمة الطلبات: فلترة/بحث/ترقيم ≤100 + استعلامين لكل صفحة (rows+count) بلا N+1.
- `modules/adminViews/{validation,controller,service,router}.ts` — `GET /api/admin-views/orders` (OWNER/ADMIN/STAFF).
- `services/order-status.service.ts` — حارس `409 ORDER_HAS_ACTIVE_SHIPMENT` داخل نفس الـ tx بعد `FOR UPDATE` وقبل أي كتابة.
- `config/swagger.ts` — path جديد + `AdminOrderListItem` + حقول order/shipment + توثيق خطأ الإلغاء.
- Tests: `tests/unit/admin-views-contract.test.ts` · `tests/unit/order-status.service.test.ts` · `tests/integration/admin-views.test.ts` · `tests/integration/order-status.test.ts`.

**الأدلة (AUTOMATED — SOURCE):** `prisma validate` valid · `tsc --noEmit` EXIT 0 · `modules:generate` 41 module/no generated diff · `verify-swagger` 134 paths/237 ops exact match · full `vitest run` 43 files/341 tests PASS · targeted integration 11 PASS. **مفيش** API/BROWSER/VISUAL لـ GB.

**قيود مفتوحة:** (1) التشغيل على DB المشروع مش DB اختبار مخصّصة — إعادة التشغيل على DB G6 مطلوبة قبل اعتماد نهائي. (2) Q-D14-13 (commit) لسه. (3) G6 DB/credentials لسه. (4) تصميم طباعة الفاتورة (Q-D14-6) قبل كود G4.

**الحالة:** `GB = IMPLEMENTED — OWNER REVIEW PENDING` — مش Owner Acceptance ومش Production Ready.

`⛔ STOP — GB`
