# Shipping Management — Gates Plan (Governorate Online/COD Pricing)

> **الحالة:** `PLANNING ONLY — NO GATE OPENED — NO IMPLEMENTATION — NO MIGRATION`
> **الغرض:** تصميم إدارة شحن بمستوى المحافظة بسعرين مستقلين (Online / COD)
> مع تفعيل/تعطيل المحافظة، وتسعير آمن في الباك إند، ولقطة تعريفة في الطلب.
> **المستندات الشقيقة:** `frontend/docs/DAY14_PRE_REMEDIATION_AUDIT.md` ·
> `frontend/docs/REMEDIATION_ROADMAP.md` · `backend/docs/DAY14_HANDOFF.md`.
> **قاعدة:** أي schema/migration تحتاج موافقة مالك مستقلة + Gate منفصلة.
> لا commit/push/deploy. Gate واحدة كل مرة.

---

## 0) المتطلب في سطر واحد

> لكل محافظة: سعر شحن أساسي مستقل لـ **Online** ولـ **COD**، قابل للتفعيل/التعطيل
> والتعديل من لوحة التحكم، ويُختار في الباك إند حسب طريقة الدفع، ثم تُطبق عليه
> قواعد الخصومات الحالية، وتُحفظ لقطة التعريفة داخل الطلب.

### جدول المالك (توضيحي فقط — القيم الحقيقية للمالك)
| المحافظة | Online (EGP) | COD (EGP) | مفعّلة |
|---|---|---|---|
| القاهرة | 50 | 75 | نعم |
| الجيزة | 55 | 80 | نعم |
| الدقهلية | 45 | 70 | نعم |

> الأرقام أعلاه **مثال** من الطلب؛ لا تُزرع كقيم إنتاج.

---

## 1) قرار المعمارية (SZ-1 يثبّته قبل أي تنفيذ)

### 1.1 الوضع الحالي (SOURCE)
- `ShippingCarrier` → `ShippingTariff` (carrierId, governorate نص, city نص?,
  `baseCost` واحد, ETA, isActive). `backend/prisma/schema.prisma:946-980`.
- `resolveShippingTariff` = أرخص تعريفة نشطة، exact match، carrier نشط.
- مفيش `Governorate` model، مفيش سعر حسب طريقة الدفع، مفيش UI.
- `Order` مفيش فيه `paymentMethod`؛ `incentiveSnapshot` بلا هوية تعريفة.

### 1.2 الخيارات
| خيار | الوصف | الحكم |
|---|---|---|
| A | `Governorate` + `GovernorateShippingRate` (onlineCost/codCost/ETA/isActive) كمصدر وحيد للسعر، و`ShippingTariff` يُرحّل ثم legacy | **موصى به** |
| B | إضافة `paymentMethod` كعمود على `ShippingTariff` (صفّين/3 لكل محافظة) | مرفوض: carrier-scoped، city overrides، غموض «سعر المحافظة» |
| C | إضافة عمودين `onlineBaseCost`/`codBaseCost` على `ShippingTariff` | مرفوض: نفس غموض carrier/city + migration معقدة |
| D | جدول شحن موازٍ بدون ربط بالكيان | مرفوض: نظام موازٍ غير مبرر |

### 1.3 التوصية (Option A) — الشكل المقترح
```prisma
model Governorate {
  id        String   @id @default(cuid())
  nameAr    String
  nameEn    String
  slug      String   @unique
  isActive  Boolean  @default(true)
  sortOrder Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  rates     GovernorateShippingRate[]
  @@index([isActive])
}

model GovernorateShippingRate {
  id          String   @id @default(cuid())
  governorateId String
  governorate Governorate @relation(fields: [governorateId], references: [id])
  onlineCost  Decimal  @db.Decimal(18, 4)
  codCost     Decimal  @db.Decimal(18, 4)
  etaMinDays  Int?
  etaMaxDays  Int?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  @@unique([governorateId])         // سعر واحد نشط لكل محافظة (MVP)
  @@index([isActive])
}
```
- **`@@unique([governorateId])`** يحلّ F-C5 (لا صفوف مكررة، ولو احتجنا city لاحقًا
  نغيّر المفتاح إلى `[governorateId, city]` في Gate لاحقة).
- **`updatedAt`** هو «نسخة التعريفة» التي تُحفظ في الـ Snapshot.
- **`ShippingTariff`**: ترحيل بياناته إلى `GovernorateShippingRate` (backfill
  بمطابقة الاسم) ثم التوقف عن قراءته في التسعير؛ يبقى للقراءة التاريخية فقط
  أو يُزال في Gate منفصلة. **لا مصدرين للتسعير.**

### 1.4 مصدر الحقيقة الوحيد
- دالة واحدة: `resolveGovernorateShippingRate(governorate, paymentMethod)`
  في `backend/src/services/shipping.service.ts` (إعادة تسمية/استبدال
  `resolveShippingTariff`). يستهلكها **quote + checkout + أي مكان**.
- **ممنوع** أي حساب شحن في الفرونت أو تكرار معادلة في أكثر من service.

---

## 2) قواعد التسعير والخصومات (تبقى محفوظة)

### 2.1 خط الأنابيب (بعد التعديل = نقطة تغيير واحدة فقط)
1. اختبار المنتجات/الكوبون كما هو.
2. **اختيار الـ base حسب طريقة الدفع** من `GovernorateShippingRate`
   (Online → `onlineCost`، COD → `codCost`). لو المحافظة غير مفعّلة أو
   لا rate نشط أو السعر null/≤0 → رفض `SHIPPING_GOVERNORATE_DISABLED` /
   `SHIPPING_AREA_NOT_CONFIGURED`.
3. Free Shipping (threshold/product) كما هو؛ لو تحقق → `freeShippingDiscount = base`.
4. Online Payment Shipping Discount: **يُطبق على base المختار فقط لو طريقة الدفع Online**
   و **لا يُطبق** لو free shipping تحقق (سلوك `combination.freeShippingWinsOverOnlineShipping` الحالي).
5. `effectiveShipping = max(0, base − freeShipping − onlineShippingDiscount)`.
6. الضريبة على `taxableSubtotal` كما هو؛ `grandTotal` كما هو.

### 2.2 قرار موثّق للأولوية (Q-SZ-3)
- **Base يُختار أولًا (حسب طريقة الدفع)** → **Free Shipping يتفوق** →
  **Online Shipping Discount** يأتي بعده ومش بيتطبق لو free.
- **لا نغيّر ترتيب الـ coupon/online-product** الحالي.
- **COD غير مؤهل** لأي خصم شحن Online.
- أي تغيير مستقبلي للأولوية يتطلب تحديث هذا القسم + اختبارات SZ-5.

### 2.3 اللقطة (Snapshot)
بدون أعمدة جديدة على `Order`. نضيف داخل `incentiveSnapshot`:
```jsonc
{
  "shippingRate": {
    "governorateId": "...",
    "governorateName": "القاهرة",   // وقت الطلب
    "paymentMethod": "COD",
    "onlineCost": "50.0000",
    "codCost": "75.0000",
    "appliedBaseCost": "75.0000",
    "etaMinDays": 2,
    "etaMaxDays": 4,
    "rateUpdatedAt": "2026-12-11T..."  // نسخة التعريفة
  }
}
```
- `Order.originalShippingTotal` يبقى = `appliedBaseCost`.
- حفظ السعر المختار + الخصم + النهائي + هوية التعريفة = الطلبات القديمة لا تتأثر
  بتغيير الأسعار.
- الطلبات القديمة (قبل SZ-2) يكون `shippingRate` فيها `null` → الـ UI يتعامل معها.

---

## 3) البوابات SZ-0 … SZ-6

> ترتيب التنفيذ: `SZ-0` (مُنجز كتدقيق) → `SZ-1` → `SZ-2` → `SZ-3` → `SZ-4` →
> `SZ-5` → `SZ-6`. لا تُفتح أي منها الآن.

### SZ-0 — Existing Shipping System Audit
- **الهدف:** تثبيت الوضع الحالي والأدلة (تم في مستند التدقيق).
- **الملفات المتوقعة:** للقراءة فقط —
  `prisma/schema.prisma`, `services/shipping.service.ts`,
  `services/checkout-totals.service.ts`, `services/shipping-pricing*.ts`,
  `modules/store/shipping/*`, `modules/shippingTariff/*`,
  `modules/shippingCarrier/*`, `frontend/store/shippingApi.ts`,
  `frontend/interface/checkout.ts`, `frontend/components/ECommerce/Checkout/*`.
- **المهام:** قراءة + توثيق فقط.
- **الاعتماديات:** لا شيء.
- **DoD:** تقرير تدقيق مؤكد/مغلق/مؤجل بأدلة path:line.
- **الاختبارات:** لا شيء.
- **المخاطر:** لا شيء (قراءة).
- **موافقة مستقلة:** لا.
- **التقدير:** منجز (هذه الجلسة).

### SZ-1 — Architecture & Pricing Decision
- **الهدف:** تثبيت Option A، شكل الجداول، مصير `ShippingTariff`، أولوية الخصومات،
  شكل الـ Snapshot، نطاق city-level، قرارات المالك Q-SZ-*.
- **الملفات المتوقعة:** لا كود — تحديث
  `backend/docs/DAY14_HANDOFF.md` (عقد الشحن) + هذا المستند + قرارات.
- **المهام (مرقّمة):**
  1. تثبيت `Governorate` + `GovernorateShippingRate` (الحقول + القيود).
  2. تثبيت `@@unique([governorateId])` وقرار city-level = مؤجل.
  3. تثبيت `resolveGovernorateShippingRate` كدالة وحيدة.
  4. تثبيت ترتيب أولوية الخصومات (§2.2).
  5. تثبيت شكل `incentiveSnapshot.shippingRate`.
  6. تثبيت خطة ترحيل/إلغاء `ShippingTariff`.
  7. توثيق أخطاء الرفض (`SHIPPING_GOVERNORATE_DISABLED` / `..._NOT_CONFIGURED`).
- **الاعتماديات:** `SZ-0`.
- **DoD:** قرار موقّع + عقد API محدّث + لا أسئلة مفتوحة حول مصدر السعر.
- **الاختبارات:** لا شيء (قرار).
- **المخاطر:** تغيير معماري لاحقًا لو القرار غير مثبّت.
- **موافقة مستقلة:** نعم (قرار مالك).
- **التقدير:** 2–4 ساعات.

### SZ-2 — Backend & Database
- **الهدف:** schema + migration + module + resolver + تسعير + snapshot + رفض.
- **الملفات المتوقعة:**
  - `backend/prisma/schema.prisma` (كيانين + علاقات).
  - `backend/prisma/migrations/<new>/` (migration — بإذن مستقل).
  - `backend/src/services/shipping.service.ts` (resolver جديد + areas).
  - `backend/src/services/checkout-totals.service.ts` (اختيار base حسب method).
  - `backend/src/services/checkout-incentive-snapshot.service.ts` (shippingRate).
  - `backend/src/services/guest-checkout.service.ts` (لقطة على الطلب).
  - `backend/src/modules/store/shipping/{routes,controller,service,validation}.ts`
    (areas/quote مع السعرين + method اختياري).
  - `backend/src/modules/store/checkout/validation.ts` (تأكيد governorate).
  - خدمة CRUD جديدة `modules/governorate/*` أو `shippingRate/*` مع AuditLog.
  - seed/backfill script (migration بيانات — بإذن).
- **المهام (مرقّمة):**
  1. إضافة الجداول + القيود في schema.
  2. توليد migration ومراجعتها (لا تطبيق حي بدون Gate DB مستقلة).
  3. Backfill بيانات `ShippingTariff` → `GovernorateShippingRate` (لو معتمد).
  4. كتابة `resolveGovernorateShippingRate` + رفض المحافظة المعطّلة/غير المسعّرة.
  5. تعديل `computeCheckoutTotals` لاختيار base حسب method (دون المساس بباقي الخط).
  6. إضافة `shippingRate` للـ Snapshot + `originalShippingTotal`.
  7. تحديث `shipping/areas` ليعرض online/cod + eta + isActive؛ وتحديث `quote`
     ليقبل `paymentMethod` (أو الاعتماد على checkout quote).
  8. Zod schemas + strict decimals (>0) + ETA min≤max.
  9. AuditLog على كل كتابة إدارة شحن.
  10. unit + integration tests (أدناه).
- **الاعتماديات:** `SZ-1`. (يمكن أن يتوازى مع Day14 `G0`/`G1`.)
- **DoD:** `tsc` أخضر، اختبارات resolver + snapshot + رفض + priority تمر،
  لا حل مزدوج، `ShippingTariff` لم يعد يُقرأ في التسعير.
- **الاختبارات المطلوبة:**
  - Online يختار `onlineCost` و COD يختار `codCost`.
  - محافظة غير مفعّلة → رفض.
  - rate غير نشط/سعر 0/null → رفض.
  - طلب قديم لا يتأثر بتغيير السعر (snapshot).
  - رفض التعديل بقيمة سالبة/غير رقمية.
  - COD لا يحصل على Online shipping discount.
  - Free shipping ما زال يتفوق.
- **المخاطر:** migration بيانات مالك حقيقي؛ تحتاج backup + Gate منفصلة.
- **موافقة مستقلة:** **نعم** (schema + migration + DB).
- **التقدير:** 1–2 يوم.

### SZ-3 — Dashboard Shipping Management UI
- **الهدف:** شاشة إدارة محافظات/تعريفات متوافقة مع Design System (4 themes، RTL/LTR).
- **الملفات المتوقعة:**
  - `frontend/lib/server/admin/proxyTargets.ts` + `routeTable.ts` (مسارات شحن).
  - `frontend/store/governorateApi.ts` أو `shippingRateApi.ts` (RTK Query).
  - `frontend/interface/shipping.ts` (أنواع).
  - `frontend/validation/governorate.ts`.
  - `frontend/app/[locale]/(Dashboard)/dashboard/(protected)/shipping/page.tsx`
    (+ `loading.tsx` / `error.tsx`).
  - `frontend/components/Dashboard/Shipping/*` (Section/Toolbar/Table/Row/
    FormDialog/StatusToggle/Empty/Error/Skeleton).
  - `frontend/messages/{ar,en}.json` (كل النصوص).
  - `dashboardNavLinks.ts` (عنصر الشحن + الأدوار).
- **المهام (مرقّمة):**
  1. تعريف أنواع + Zod (أسماء، slug، أسعار >0، ETA min≤max).
  2. مسارات proxy مسموحة + schemas request/response + رفض matrix.
  3. RTK Query CRUD + invalidation + إدارة أخطاء موحّدة.
  4. الصفحة (RSC) + Toolbar (بحث + فلتر مفعّل + إضافة).
  5. الجدول/الكروت: محافظة، سعر Online، سعر COD، ETA، حالة، إجراءات.
  6. إضافة/تعديل عبر `ui/Dialog` + validation واضحة + منع تكرار المحافظة.
  7. تفعيل/تعطيل مع Dialog تأكيد (لا `window.confirm`).
  8. حالات loading/empty/error/success + `aria-live` + 44px + tokens.
  9. عرض الأسعار عبر مكوّن السعر (لا حساب في الفرونت).
  10. i18n كامل ar=en + plurals عربية للعدّادات.
- **الاعتماديات:** `SZ-2` (ويفضل Day14 `G1` للـ proxy pattern).
- **DoD:** كل الحالات موجودة، 0 `window.confirm`، 0 لون خام/نص hard-coded،
  `check`/`lint`/`tsc`/`test` أخضر، proxy rejection matrix خضراء.
- **الاختبارات المطلوبة:** render tests + validation tests + proxy tests +
  إمكانية الوصول (حوار/فوكس/ESC).
- **المخاطر:** تعارض مع Day14 nav/roles؛ أخطاء RTK invalidation.
- **موافقة مستقلة:** نعم (بوابة UI مستقلة).
- **التقدير:** 1.5–2 يوم.

### SZ-4 — Checkout & Quote Integration
- **الهدف:** الشيك أوت يعرض فقط المحافظات المفعّلة، والسعر حسب طريقة الدفع،
  والباك إند يعيد التحقق عند إنشاء الطلب.
- **الملفات المتوقعة:**
  - `frontend/interface/checkout.ts` (`IShippingArea`/`IShippingQuote`).
  - `frontend/store/shippingApi.ts` + `hooks/useCheckoutQuote`.
  - `frontend/components/ECommerce/Checkout/CheckoutAddressMainFields.tsx`
    (قائمة محافظات مفعّلة).
  - `frontend/components/ECommerce/Checkout/CheckoutShipping.tsx`.
  - `frontend/validation/checkout.ts` / `shipping.ts` + messages.
  - `backend/src/services/guest-checkout.service.ts` (تحقق نهائي).
- **المهام (مرقّمة):**
  1. `areas` يعرض فقط `Governorate.isActive && rate.isActive` مع السعرين/ETA.
  2. ربط اختيار طريقة الدفع بسعر الشحن في الـ quote (checkout quote مصدر الحقيقة).
  3. منع أي حساب سعر شحن في الفرونت (يعرض فقط).
  4. تحقق الباك إند عند إنشاء الطلب: محافظة مفعّلة + rate نشط + method.
  5. رسائل خطأ واضحة (ترجمة) وعدم إرسال السعر من العميل كقيمة موثوقة.
  6. اختبارات + دليل دمج.
- **الاعتماديات:** `SZ-2`.
- **DoD:** لا سعر من العميل يُعتمد؛ الشيك أوت لا يسمح بمحافظة معطّلة؛
  السعر يتغيّر صح مع تغيير طريقة الدفع.
- **الاختبارات:** frontend integration + backend request validation + negative cases.
- **المخاطر:** كسر checkout الحالي (regression).
- **موافقة مستقلة:** نعم.
- **التقدير:** 1 يوم.

### SZ-5 — Discounts Compatibility
- **الهدف:** التأكد أن Free Shipping / Online Shipping Discount / Coupons
  تتعامل صح مع السعرين حسب الأولوية الموثّقة.
- **الملفات المتوقعة:**
  - `backend/src/services/shipping-pricing.service.ts` (إن لزم).
  - `backend/src/services/shipping-pricing-config.service.ts`.
  - `backend/src/services/coupon.service.ts` (بعد إصلاح F-C1).
  - اختبارات التوليفات.
- **المهام (مرقّمة):**
  1. اختبار: COD base أعلى + كوبون → لا online shipping discount.
  2. اختبار: Online base + Online shipping discount → صحيح.
  3. اختبار: Free shipping يتفوق على online shipping.
  4. اختبار: threshold=0 (سلوك مقصود) موثّق.
  5. اختبار: coupon/preview يعكس نفس النتيجة.
  6. توثيق المصفوفة النهائية للأولوية.
- **الاعتماديات:** `SZ-4` + `B-R1` (F-C1).
- **DoD:** مصفوفة التوليفات كلها تمر + لا فروق بين quote/preview/order.
- **الاختبارات:** integration matrix.
- **المخاطر:** تعارض خصومات غير متوقع.
- **موافقة مستقلة:** نعم.
- **التقدير:** 0.5–1 يوم.

### SZ-6 — End-to-End Validation
- **الهدف:** إثبات كامل: إدارة شحن من الداشبورد → checkout → order → snapshot.
- **الملفات المتوقعة:** لا كود إنتاج؛ ملف دليل (evidence) + نتائج اختبار.
- **المهام (مرقّمة):**
  1. تشغيل على قاعدة اختبار مخصصة (بإذن).
  2. سيناريو: إضافة محافظة بسعرين → تفعيل → ظهورها في الشيك أوت.
  3. سيناريو: COD vs Online → سعر مختلف → خصومات → إجمالي صحيح.
  4. سيناريو: تعطيل محافظة → اختفاؤها + رفض الطلب.
  5. سيناريو: تغيير السعر بعد طلب → الطلب القديم لا يتأثر (snapshot).
  6. لقطات متصفح EN/AR + RTL + 4 themes + viewports.
  7. تصنيف الأدلة SOURCE/AUTOMATED/API/BROWSER/VISUAL.
- **الاعتماديات:** `SZ-3` + `SZ-4` + `SZ-5`.
- **DoD:** كل السيناريوهات PASS بأدلة مصنّفة؛ أو BLOCKED موثّق بسببه.
- **الاختبارات:** E2E + browser.
- **المخاطر:** تشغيل DB حي — يحتاج بيئة اختبار معزولة (كما في Day13A G8).
- **موافقة مستقلة:** نعم.
- **التقدير:** 1–2 يوم.

**إجمالي تقديري (تقريبي — للنقاش):** ~5–7 أيام عمل بعد قرارات المالك.
(يتضمن SZ-2 مكثّف؛ لا يشمل تأخيرات موافقات الـ DB.)

---

## 4) تصميم شاشة Dashboard — Shipping Management

- **المسار:** `/[locale]/dashboard/shipping` (عنصر nav «الشحن»).
- **الأدوار:** OWNER + ADMIN كتابة؛ STAFF قراءة فقط (أو منع — Q-SZ-8).
- **العناصر:**
  - Toolbar: بحث بالاسم، فلتر (الكل/مفعّل/معطّل)، زر «إضافة محافظة».
  - Table/Cards: المحافظة، سعر Online، سعر COD، ETA، الحالة (Badge+Toggle)،
    إجراءات (تعديل/تفعيل-تعطيل).
  - FormDialog: اسم AR/EN، slug، Online cost، COD cost، ETA min/max، isActive.
  - Confirm Dialog للتعطيل (لا `window.confirm`).
  - Empty/Error/Skeleton/Loading/Success + `aria-live`.
- **Validation:** أسعار أرقام عشرية > 0، ETA min≤max، عدم تكرار المحافظة/slug.
- **عرض المال:** مكوّن السعر فقط؛ لا حساب.
- **التوافق:** 4 themes عبر tokens، RTL/LTR، viewports 360/768/1024/1440،
  44px، label ظاهر، حالة مش بلون وحدها.
- **i18n:** كل النص في `messages`؛ ar=en؛ plurals عربية.

---

## 5) مخاطر عامة

| Risk | الوصف | تخفيف |
|---|---|---|
| R-SZ-1 | migration على بيانات مالك حقيقية | backup + Gate DB مستقلة + اختبار على clone |
| R-SZ-2 | كسر checkout الحالي | اختبارات regression + دليل تصنيف |
| R-SZ-3 | نظام تسعير مزدوج إذا بقي Tariff يُقرأ | حذف القراءة بعد الترحيل + اختبار يمنعها |
| R-SZ-4 | تعارض ترتيب الخصومات | مصفوفة SZ-5 موثّقة |
| R-SZ-5 | أسعار تُرسل من العميل | الباك إند يعيد الحساب دائمًا + لا ثقة بالعميل |
| R-SZ-6 | غموض COD/Online في تقارير قديمة | `shippingRate=null` للطلبات القديمة + UI متسامح |

---

## 6) قرارات المالك Q-SZ-*

| # | القرار | توصية الهندسة |
|---|---|---|
| Q-SZ-1 | اعتماد Option A (Governorate + Rate) | نعم |
| Q-SZ-2 | مصير `ShippingTariff` (ترحيل ثم legacy) | ترحيل ثم legacy، لا مصدرين |
| Q-SZ-3 | أولوية Free vs Online Shipping vs Coupon | Free يتفوق؛ Online على base Online فقط؛ Coupon كما هو |
| Q-SZ-4 | نطاق city-level | مؤجل لما بعد MVP المحافظة |
| Q-SZ-5 | معنى `amount=0` في Free Shipping | تثبيت «شحن مجاني دائم» أو منع 0 في UI |
| Q-SZ-6 | إلغاء طلب بشحنة نشطة | منع في الباك إند (409) |
| Q-SZ-7 | إعادة الشحن بعد FAILED_DELIVERY | endpoint/انتقال جديد |
| Q-SZ-8 | دور STAFF في شاشة الشحن | قراءة فقط أو منع |
| Q-SZ-9 | AuditLog إلزامي لكل كتابة شحن | نعم |

---

## 7) سجل التغيير

| Version | Date | Status | Change |
|---|---|---|---|
| 1.0 | 2026-12-11 | `PLAN WRITTEN — NO GATE OPENED — Q-SZ-1..9 OPEN` | تصميم إدارة شحن بمستوى المحافظة بسعرين + 7 بوابات SZ + لقطة تعريفة + تصميم UI + قرارات مالك. لا كود/schema/DB. |
