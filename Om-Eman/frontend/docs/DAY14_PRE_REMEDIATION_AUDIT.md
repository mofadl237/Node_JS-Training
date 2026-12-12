# Day 14 — Pre-Remediation Audit (2026-12-11)

> **الحالة:** `AUDIT ONLY — NO CODE CHANGED — NO GATE OPENED — NO IMPLEMENTATION`
> **النطاق:** تدقيق من المصدر لكل ملاحظات Day 13 / 13A و إضافات Day 14 المتعلقة
> بالشحن، بدون أي تعديل كود أو قاعدة بيانات أو تشغيل Day 14.
> **تصنيف أي ادعاء في المستند ده يبقى واحد من:** `SOURCE` (مقروء من الكود) ·
> `AUTOMATED` (اختبار/فحص اشتغل) · `API` · `BROWSER` · `VISUAL` ·
> `OWNER ACCEPTED` · `PRODUCTION READY`. مفيش `API`/`BROWSER`/`PRODUCTION`
> اتعمل في التدقيق ده.

---

## 1) ملخص تنفيذي

- **Day 13 / 13A مش جاهزين للإنتاج.** Day 13 لسه فيه Gate مش مفتوحة
  (`G6`: BE-5/BE-6)، و Day 13A مقبول من المالك بنطاق محدود فقط
  (`OWNER ACCEPTED` ≠ `PRODUCTION READY`).
- **مطلوب شحن بمستوى محافظة + سعرين مستقلين (Online / COD)** — النظام الحالي
  **مش قادر يمثّل ده** لأنه `ShippingTariff` عنده سعر أساسي واحد `baseCost`
  و مربوط بـ carrier، والمحافظة نص حر مش كيان. ده يقتضي قرار معماري + schema
  جديد + migration قبل التنفيذ.
- **فيه عيب مالي مؤكد (F-C1):** قسيمة/بروموشن بقيمة سالبة أو نسبة سالبة تقدر
  تزوّد الإجمالي بدل ما تخصم. لازم يتصلح قبل أي UI تجاري أو قبل ختم الإنتاج.
- **عيب توثيق/أمني (F-A1):** خدمات coupon/promotion/shippingTariff/shippingCarrier
  مش بتكتب `AuditLog`. أي إدارة شحن جديدة لازم تدخل ضمن التغطية دي.
- **F-C4 لسه موجود:** التحقق من التكرار بيـ normalize، لكن حلّ التعريفة بيطابق
  حرفيًا → `cairo` ≠ `Cairo` → `SHIPPING_AREA_NOT_CONFIGURED` غلط.
- **عيب العرض في لوحة التحكم (D14-F1):** `adminViews` مابيرجّعش حقول تفصيل
  اليوم 13A (shipping الأصلي، خصومات، Snapshot…)، فلو بنعمل شاشة تفاصيل الطلب
  قبل إصلاحه هتظهر ناقصة.
- **إدارة الشحن (Configuration) لازم تفضل مسار مستقل عن Orders Management**،
  لكن **قرار عقد تسعير الشحن + شكل الـ Snapshot** لازم يتأخد قبل ما نبني شاشة
  إجماليات الطلب في Day 14 عشان مانعملش الشاشة مرتين.

---

## 2) نتيجة التدقيق — مؤكد / مغلق / مؤجل

### 2.1 مؤكد وسايب (Confirmed — open)

| ID | الوصف | الدليل | شدة | التأثير على المتجر | متى يصبح Blocker |
|---|---|---|---|---|---|
| **F-C1** | خصم سالب يزوّد الإجمالي. لا clamp سفلي في `coupon.service.ts`، و regex في `promotion/validation.ts:9` بيسمح `-10` | `backend/src/services/coupon.service.ts` (حساب `discount` بدون `Math.max(0,…)`) · `backend/src/modules/promotion/validation.ts:9` (`^-?\d+(?:\.\d+)?$`) | **Critical (money safety)** | عميل يقدر يدفع أكتر، أو تسريب قيمة لو اتستغل | قبل أي UI للبروموشن/الكوبون + قبل الإنتاج |
| **F-C2** | `resolveCoupon` مابيفحصش `promotionType` ومش مختاره في `select` | `backend/src/services/coupon.service.ts` | High | كوبون ممكن يشتغل على نوع مش مسموح | قبل UI الكوبونات |
| **F-C4** | عدم تطابق التطبيع: duplicate-check بيـ lower/trim، بس `resolveShippingTariff` exact-match | `backend/src/modules/shippingTariff/service.ts` (normalize) · `backend/src/services/shipping.service.ts` (`governorate` exact) | High | محافظة مكتوبة بشكل مختلف = الشحن مش متاح | هيُحل ضمن SZ-2 (كيان محافظة) |
| **F-C5** | فحص التكرار غير ذرّي وغير مقفول (race) | تعليق `shippingTariff/service.ts` | Medium | صفوف تعريفة مكررة تحت تزامن | ضمن SZ-2 (unique constraint) |
| **F-A1** | تزوير AuditLog: `POST /api/audit-logs` متاح وخدمات تجارية لا تكتب Audit | `backend/src/modules/auditLog/*` · غياب `auditLog.create` في coupon/promotion/promotionTarget/shippingTariff/shippingCarrier | High | أثر تدقيق غير موثوق + عمليات شحن جديدة بلا أثر | قبل الإنتاج + ضمن SZ-2 |
| **BE-5** | `POST /api/auth/login` بلا rate limiter (الـ limiter مستخدم في store routes فقط) | `backend/src/modules/auth/routes.ts` | High | brute-force على تسجيل الدخول | قبل الإنتاج |
| **BE-6** | كتابة الموظفين `OWNER, ADMIN` بدون حماية صريحة تمنع ADMIN من تعديل OWNER | `backend/src/modules/employee/router.ts` + `service.ts` (بيختار `role` بدون guard) | High | تصعيد صلاحيات/تعديل owner | قبل الإنتاج |
| **D14-F1** | `adminViews/order-select.ts` ناقص حقول تفصيل 13A: `originalShippingTotal`, `couponDiscount`, `onlinePaymentProductDiscount`, `onlinePaymentShippingDiscount`, `freeShippingDiscount`, `taxableSubtotal`, `totalSavings`, `pricingConfigVersion`, `incentiveSnapshot` | `backend/src/modules/adminViews/order-select.ts` | High | شاشة تفاصيل الطلب ناقصة/غلط | Day 14 `GB`/`G2` |
| **D14-F3** | Proxy fallback عام (read=employeeSchema، write=productRowSchema) للمسارات غير المعروفة | `frontend/lib/server/admin/proxyTargets.ts` | Medium | توسّع غير متحكم فيه للسطح | Day 14 `G1` |
| **D14-F5** | Admin view بيـ include shipments status fields لكن مش `statusHistory` | `admin-select.ts:/^shipments/` | Medium | تفاصيل الشحنة ناقصة في الطلب | Day 14 `G4` |
| **D14-F6** | تعارض أدوار الـ nav مع الباك إند: `orders`=[OWNER,ADMIN] (الباك يسمح STAFF read) و `payments`=[OWNER] (الباك OWNER/ADMIN) | `frontend/components/Dashboard/data/dashboardNavLinks.ts` | Medium | STAFF/ADMIN يشوفوا/مايشوفوش غلط | Day 14 `G1` |
| **D14-F7** | `window.confirm` + reorder غير ذرّي + حوارات صور مش على `ui/Dialog` | `components/Dashboard/Categories/CategoriesContent.tsx:42,50,61,63` · `Products/Images/Image{Edit,Delete}Dialog.tsx` | Medium | سلوك غير متسق/غير accessible | Day 14 `GC` |
| **D14-F8** | lint: 3 errors `react/no-children-prop` + 2 warnings RHF، و 3 warnings في `check` | `tests/commerceSettingsRender.test.ts:57,62,63` (تم التحقق الآن) | Low | فحص غير أخضر | قبل ختم Day 14 |
| **D14-F9** | `FAILED_DELIVERY → PREPARING` غير موجود في خريطة الانتقالات | `backend/docs/DAY14_HANDOFF.md` + `order-transitions` | Medium (يحتاج قرار مالك) | إعادة شحن بعد فشل التسليم | `Q-D14-3` |
| **SHIP-GAP-1** | `ShippingTariff` سعر واحد `baseCost` ومربوط بـ carrier، المحافظة نص حر، **مفيش Governorate model**؛ مفيش سعر حسب طريقة الدفع | `prisma/schema.prisma:946-980` (`ShippingCarrier`/`ShippingTariff`) · `CustomerAddress.address.governorate:325` | **Critical (business)** | مستحيل تنفيذ المطلوب بدون schema جديد | SZ-2 |
| **SHIP-GAP-2** | Quote العام مابياخدش `paymentMethod`؛ `/store/shipping/areas` بيرجّع `cost` واحد لكل city | `modules/store/shipping/{routes,validation}.ts` · `frontend/interface/checkout.ts:112-133` | High | الشيك أوت مايقدرش يعرض سعرين | SZ-4 |
| **SHIP-GAP-3** | `Order` مفيش فيه `paymentMethod` كعمود (موجود في `Payment.method`)، و `incentiveSnapshot` بيخزّن method/خصومات **بدون هوية التعريفة** (tariffId/carrier/governorate/city/base) | `prisma/schema.prisma:687-763` · `services/checkout-incentive-snapshot.service.ts` | High | الطلبات القديمة هتتأثر لو الأسعار اتغيرت، بلا لقطة | SZ-2 |
| **SHIP-GAP-4** | مفيش Dashboard UI للشحن، ومفيش مسارات شحن في الـ proxy المسموح | `proxyTargets.ts`/`routeTable.ts` · `dashboardNavLinks.ts` | High | المالك مش قادر يدير المحافظات/الأسعار | SZ-3 |

### 2.2 مغلق أو مقبول بنطاق (Closed / Accepted with scope)

| ID | الحالة | الدليل |
|---|---|---|
| Day 13 `G0`/`GA`/`G1–G5`/`G7`/`G8` | مغلقة بأدلة وقتها | `frontend/docs/PROGRESS.md` §99 وما قبلها |
| Day 13 `G6` (BE-5/BE-6) | **مفتوحة — لم تُنفّذ** | `PROGRESS.md` |
| Day 13A `G1–G7` | مغلقة | `PROGRESS.md` §99–110 |
| Day 13A `G8` | `OWNER ACCEPTED` بنطاق موثّق (browser partial) | `PROGRESS.md` §111 + `DAY13A_G9_FINAL_REVIEW.md` |
| Day 13A `G9` | `REVIEW COMPLETE` / مراجعة مالك معلّقة | `PROGRESS.md` §112 |
| FREE_SHIPPING_THRESHOLD `amount=0` | **سلوك مقصود** (كل الطلبات تحقق الشرط) لا عيب كود؛ غموض نية/تجربة | `modules/merchantSettings/schemas/free-shipping.ts` تعليق + `parseThreshold` يمنع السالب فقط → `Q-D13A-23` |
| Day 12 `G4/G5/G6/G7` | **مش OWNER ACCEPTED**، D12-G4-08/D12-G5-07 = NOT RUN | `PROGRESS.md` / `DAY14_HANDOFF` |

### 2.3 مؤجل بقرار مالك (Deferred)

- Carrier API، ETA ديناميكي، retry تسليم، Loyalty Shipping Rewards،
  Meta Pixel/CAPI، بوابة دفع/Refunds، Smart Egypt Address، CSV import UI،
  طباعة PDF الفواتير.
- الحفاظ على capability السعر على مستوى المدينة (city-level) لو المالك عايزها
  بعد MVP المحافظة.

---

## 3) تحليل تسعير الشحن الحالي (Source)

### 3.1 المسار الحالي
1. `resolveShippingTariff(governorate, city)` في
   `backend/src/services/shipping.service.ts`: يختار **أرخص** تعريفة نشطة،
   تطابق exact للمحافظة، والمدينة exact أو `null`، و `carrier.isActive`،
   `orderBy baseCost asc`. لو مفيش → `BadRequestError("SHIPPING_AREA_NOT_CONFIGURED")`.
2. `computeCheckoutTotals` في `backend/src/services/checkout-totals.service.ts`:
   - خصم منتجات Online على الـ subtotal.
   - كوبون على (subtotal − online product).
   - أساس العتبة = subtotal − totalDiscount.
   - سعر الشحن الأساسي (واحد) من التعريفة.
   - Free shipping (لو العتبة/المنتج) → `freeShippingDiscount = base`.
   - Online shipping incentive على الـ base (مايتطبقش لو free shipping طُبق).
   - `shippingDiscountTotal = free + onlineShipping`؛
     `effectiveShipping = max(0, base − shippingDiscountTotal)`.
   - ضريبة على `taxableSubtotal`؛ `grandTotal = taxableSubtotal + tax + effectiveShipping`.
3. Snapshot: `Order.originalShippingTotal` = السعر الأساسي؛
   `incentiveSnapshot` بيحتفظ بـ `paymentMethod` + الخصومات، **بلا هوية التعريفة**.

### 3.2 خلاصة التحليل
- **ترتيب الأولويات موجود ومحدد ضمنيًا في الكود:** base → free shipping
  (يفوز) → online shipping discount (يتخطى لو free) → tax → grand total.
  أي تعديل لازم يوثّق إن الترتيب ده محفوظ أو يتغيّر بقرار.
- **نقطة التغيير الوحيدة في المطلوب الجديد هي اختيار الـ base حسب طريقة الدفع.**
  كل ما بعدها يفضل كما هو. ده يقلل مخاطر الـ regression.
- **مفيش حل مزدوج مطلوب**؛ لازم دالة تسعير واحدة يستهلكها quote + checkout.

---

## 4) توصية القرار المعماري للشحن (تفصيلها في `SHIPPING_MANAGEMENT_GATES.md`)

**التوصية الهندسية (Option A):** إضافة كيانين:

- `Governorate` — كيان حقيقي (اسم عربي/إنجليزي، slug فريد، `isActive`، ترتيب).
  يحل F-C4 (تطبيع/تطابق) ويعطينا قائمة المحافظات المفعّلة للشيك أوت.
- `GovernorateShippingRate` — سعر واحد نشط لكل محافظة فيه
  `onlineCost` + `codCost` + ETA + `isActive` + `updatedAt` (نسخة اللقطة).
  دالة واحدة `resolveGovernorateShippingRate(governorate, paymentMethod)` تغذي
  quote + checkout.

**مصير `ShippingTariff`:** يتحوّل إلى legacy بعد ترحيل بياناته إلى
`GovernorateShippingRate` (يحتاج Gate/migration + إذن مالك). لا نُبقي مصدرين
للتسعير. `ShippingCarrier` يفضل للتنفيذ التشغيلي (إنشاء الشحنة) فقط.

**بديل مرفوض:** إضافة `paymentMethod` كعمود على `ShippingTariff` كما هو —
لأنه carrier-scoped وبيدعم city overrides، فمفيش «سعر المحافظة» الواحد،
وده هيخلق غموض في لوحة التحكم ويتعارض مع جدول المالك (محافظة/Online/COD/Enable).

**الـ Snapshot:** بدون أعمدة جديدة على `Order`؛ نضيف داخل `incentiveSnapshot`
كائن `shippingRate` فيه `governorateId`, `governorateName`, `paymentMethod`,
`onlineCost`, `codCost`, `appliedBaseCost`, `etaMinDays`, `etaMaxDays`,
`rateUpdatedAt`. `Order.originalShippingTotal` يفضل = السعر المطبق.

---

## 5) خطة الإصلاح المقترحة (ملخص — التفصيل في `REMEDIATION_ROADMAP.md`)

| Wave | الشغل | البوابات | قبل/بعد Day 14 |
|---|---|---|---|
| 0 | تدقيق + تخطيط (المستند ده) | — | الآن |
| 1 | إصلاح سلامة الأموال F-C1/F-C6 + ضمّان defensively | `B-R1` | **قبل** Day 14 |
| 2 | قرار الشحن + schema + migration + resolver + snapshot | `SZ-1` → `SZ-2` | **قبل** قبول شاشة إجماليات Day 14 (G2) |
| 3 | Orders Management UI | `GB` → `G1..G8` | Day 14 |
| 4 | إدارة الشحن UI + دمج الشيك أوت + توافق الخصومات + E2E | `SZ-3..SZ-6` | **بعد** Day 14 (مسار مستقل) |
| 5 | Rate limit + حماية OWNER + Audit | `B-R2`, `B-R3` | قبل الإنتاج |

---

## 6) قرارات المالك المطلوبة (Audit-level)

| # | القرار | توصية الهندسة |
|---|---|---|
| O-1 | أولوية الشحن مقابل Day 14 | قرار عقد التسعير + SZ-2 قبل G2؛ شاشة إدارة الشحن بعد Day 14 (مسار مستقل) |
| O-2 | محافظة ككيان + جدول سعر جديد مقابل توسيع Tariff | Option A (Governorate + Rate) — الأنظف ويحل F-C4/F-C5 |
| O-3 | مصير `ShippingTariff` | ترحيل ثم legacy (لا مصدرين) |
| O-4 | السعر على مستوى المدينة؟ | MVP: محافظة فقط؛ city-level مؤجل بقرار |
| O-5 | معنى `amount=0` في Free Shipping | تثبيت النية: «شحن مجاني دائم» أو منع اختيار 0 في الـ UI |
| O-6 | إلغاء طلب بشحنة نشطة | منع في الباك إند (409) وليس UI فقط |
| O-7 | إعادة الشحن بعد FAILED_DELIVERY | تحتاج endpoint/انتقال معتمد |
| O-8 | أدوار الشحن في الـ nav/proxy | OWNER+ADMIN كتابة، STAFF قراءة فقط (أو منع) |
| O-9 | AuditLog للشحن والكوبونات | إلزامي قبل الإنتاج (F-A1) |

---

## 7) الأدلة والقيود

- **SOURCE:** كل ما ورد أعلاه مقروء من ملفات المصدر المذكورة (path:line).
- **AUTOMATED (تم الآن):** `npm run -s lint` في الفرونت = 3 errors + 2 warnings
  (مطابق D14-F8). لم نُعِد تشغيل `tsc`/`vitest`/`check`/`build` في هذا التدقيق،
  فلا نَدّعيها الآن.
- **لم يُنفّذ:** أي API call، أي browser، أي DB، أي migration، أي commit.
- **القيود:** لا تعديل على `.env`/credentials؛ لا migrations/DB حية بدون Gate
  منفصلة + إذن؛ لا dependencies جديدة بدون إذن.
