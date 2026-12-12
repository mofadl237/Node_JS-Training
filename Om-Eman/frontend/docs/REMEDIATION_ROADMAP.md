# Remediation Roadmap — قبل/بعد Day 14 (2026-12-11)

> **الحالة:** `PLANNING ONLY — NO GATE OPENED — NO IMPLEMENTATION`
> **المرجع:** `frontend/docs/DAY14_PRE_REMEDIATION_AUDIT.md` (الأدلة)
> و `backend/docs/SHIPPING_MANAGEMENT_GATES.md` (مسار الشحن SZ).
> **قاعدة:** كل Gate تُفتح باسمها وبإذن مالك مستقل؛ Gate واحدة كل مرة؛
> schema/migration تحتاج موافقة مستقلة؛ لا commit/push/deploy.

---

## 1) المبدأ الحاكم

- **الترتيب هدفه تقليل الـ rework وحماية منطق الأعمال الموجود.**
- **إدارة الشحن (Configuration) مسار مستقل** عن Orders Management في Day 14.
- **لكن عقد تسعير الشحن + شكل الـ Snapshot** لازم يتحدد **قبل** بناء شاشة
  إجماليات الطلب في Day 14 (`G2`) حتى نكتبها مرة واحدة وتتعامل مع الحالتين
  (طلبات قديمة بسعر واحد / طلبات جديدة بسعر مزدوج).
- **إصلاح سلامة الأموال (F-C1) لا يُؤجَّل** إلى ما بعد أي واجهة تجارية.
- **لا حذف أي مهمة من خطة Day 14** إلا بتسجيل السبب والقرار هنا وفي `DAY14_TASKS.md`.

---

## 2) ما يجب إصلاحه **قبل** Day 14

| # | الشغل | Gate | لماذا قبل Day 14 | تقدير |
|---|---|---|---|---|
| P-1 | **F-C1/F-C6: clamp الخصم ≥ 0 + رفض القيم السالبة** في `coupon.service.ts` و `promotion/validation.ts` (و أي `value`/`discountValue`) | `B-R1` (Backend money safety) | إجماليات الشيك أوت/الطلب هي قلب Day 14؛ لا نبني UI فوق حساب مالي معطوب | 2–3 ساعات |
| P-2 | **F-A1: منع تزوير AuditLog** (تقييد/تعطيل `POST /api/audit-logs` العام + إنشاء دالة forging داخلية) | `B-R2` (Audit integrity) | أي عملية إدارة شحن/كوبون جديدة لازم تكون موثقة؛ توقيت الختم قبل الإنتاج | 3–4 ساعات |
| P-3 | **قرار الشحن SZ-1 + backend SZ-2** (schema/migration/resolver/snapshot/quote/checkout) | `SZ-1` → `SZ-2` | شكل `incentiveSnapshot.shippingRate` يدخل شاشة تفاصيل الطلب؛ لو تأخر نعيد بناء G2 | 1–2 يوم (يحتاج موافقة schema) |
| P-4 | **D14-F1: توسيع `adminViews/order-select.ts`** بحقول 13A + عقد الشحن | `GB` (Day 14) | شاشة Orders Management في Day 14 تحتاجها | 3–4 ساعات |
| P-5 | **توثيق/تزامن الحالة** (تصحيح «NO COMMIT» في الوثائق، تسجيل OWNER ACCEPTED بنطاقه) | `D-R0` (docs only) | يمنع قرارات مبنية على حالة غلط | 1 ساعة |

> **ملاحظة توقيت:** P-1/P-2/P-5 صغيرة وآمنة. P-3 هو الوحيد اللي «يبلوكي» G2
> لو تقرر إن الشاشة تعرض snapshot الشحن الجديد. لو المالك اختار تأجيل P-3،
> تُكتب شاشة G2 لتتعامل مع حقول اختيارية (nullable) وندفع دين إعادة بناء لاحقًا.

---

## 3) ما يجب أن يكون **جزءًا من Day 14**

| # | الشغل | Gate | ملاحظة |
|---|---|---|---|
| D-1 | Preflight + تنظيف伤的 day12/13 | `G0` | كما في `DAY14_TASKS.md` |
| D-2 | توسيع الـ proxy المغلق + الأدوار | `G1` | يعالج D14-F3/D14-F6 |
| D-3 | adminViews split fields + list | `GB` → `G2` | يعالج D14-F1/D14-F5 |
| D-4 | Orders list/detail read-only | `G2` | يعرض شحن/خصومات من الـ Snapshot |
| D-5 | Status + payment review actions | `G3` | حسب `DAY14_HANDOFF` |
| D-6 | Shipments/COD/invoices actions | `G4` | **تشغيل الشحن (shipment) مش إعداداته** |
| D-7 | Style/motion + i18n + a11y | `G5` | design system |
| D-8 | Live proof (test DB) | `G6` | يشمل checkout بصفر BLOCKED |
| D-9 | Browser evidence | `G7` | لقطات مفتوحة وموصوفة |
| D-10 | Final review | `G8` | `OWNER ACCEPTED ≠ PRODUCTION READY` |
| D-11 | Day12 carry-over UI (window.confirm → Dialog، حوارات الصور، reorder ذرّي) | `GC` | يعالج D14-F7 |
| D-12 | إصلاح lint (D14-F8) | ضمن `G5/G8` | 3 errors + 5 warnings |

**صراحة:** لا نضيف «إعداد المحافظات/الأسعار» إلى Day 14. Day 14 = Orders/Payments/
Shipment operations فقط. إعداد الشحن = مسار `SZ` منفصل.

---

## 4) ما يجب أن يكون **بوابات مستقلة بعد** Day 14

| # | الشغل | Gate | يعتمد على |
|---|---|---|---|
| A-1 | Dashboard Shipping Management UI (قائمة محافظات/تفعيل/سعرين/إضافة/تعديل) | `SZ-3` | `SZ-1`, `SZ-2` |
| A-2 | دمج الشيك أوت + Quote العام (سعرين حسب طريقة الدفع) | `SZ-4` | `SZ-2` |
| A-3 | توافق الخصومات (Free/UOS/Coupons) + اختبارات الأولوية | `SZ-5` | `SZ-4`, `B-R1` |
| A-4 | E2E للشحن على قاعدة اختبار + دليل متصفح | `SZ-6` | `SZ-3`, `SZ-4`, `SZ-5` |
| A-5 | Day 13 `G6`: rate limit login + حماية OWNER | `B-R3` | مستقل |
| A-6 | تغطية AuditLog للشحن/الكوبونات (إن لم تُنجز في B-R2/SZ-2) | `B-R4` | `B-R2` |
| A-7 | Day12 G4–G7 (NOT OWNER ACCEPTED / NOT RUN) | `D12-R` | قرار مالك |

---

## 5) ترتيب البوابات النهائي المقترح

```
[الآن] AUDIT + PLANNING (docs only)  ── مستندات هذه الجلسة
   │
   ├─ D-R0  docs/status sync (صغير)
   ├─ B-R1  money safety (F-C1/F-C6)            ← قبل أي UI تجاري
   ├─ B-R2  audit integrity (F-A1)              ← يحمي كل ما بعده
   │
   ├─ SZ-0  shipping audit (مُنجز في مستند التدقيق)
   ├─ SZ-1  قرار المعمارية + عقد التسعير + شكل الـ Snapshot (docs/decision)
   ├─ SZ-2  Backend + DB (schema/migration/resolver/snapshot/quote/checkout) [موافقة schema]
   │        └─ يمكن أن يتوازى مع Day14 G0/G1 لأنهم مستقلين عن schema الشحن
   │
   ├─ Day14: GB → G2 → G3 → G4 → G5 → G6 → G7 → G8 → GC
   │        (G2 يستهلك عقد Snapshot من SZ-2)
   │
   ├─ SZ-3  Dashboard Shipping Management UI
   ├─ SZ-4  Storefront quote/areas integration (تكملة)
   ├─ SZ-5  Discounts compatibility + priority tests
   ├─ SZ-6  E2E shipping (test DB + browser)
   │
   ├─ B-R3  Day13 G6 (rate limit + OWNER protection)
   └─ B-R4  Audit coverage closed + D12-R
   │
   └─ PRODUCTION READINESS REVIEW (منفصل تمامًا عن أي OWNER ACCEPTED)
```

### لماذا هذا الترتيب؟
1. **B-R1 قبل أي UI** لأن كل إجماليات ستعتمد على الحساب.
2. **SZ-1 قبل G2** لأن شكل `incentiveSnapshot.shippingRate` يدخل شاشة الطلب.
3. **SZ-2 قبل G2** حتى تُنشأ طلبات الاختبار في G6 بالعقد النهائي (بدل إعادة E2E).
4. **SZ-3 بعد Day 14** لأن إدارة الشحن UI كبيرة ومستقلة، ولا تبلوكي Orders Management.
5. **B-R3/B-R4 قبل الإنتاج** لأنها أمن/تدقيق.

---

## 6) هل إدارة المحافظات تسبق Day 14 أم تأتي بعده؟

**الإجابة المختصرة:** الإعداد **UI** يأتي بعد Day 14. لكن **القرار + الـ backend
(التسعير والـ Snapshot)** يأتي قبل بناء شاشة إجماليات الطلب في Day 14.

- **قبل Day 14 (إلزامي):** `SZ-1` + `SZ-2` (أو على الأقل تثبيت عقد الـ Snapshot).
- **قبل Day 14 (موصى به):** `B-R1` + `B-R2`.
- **بعد Day 14 (مسار مستقل):** `SZ-3` → `SZ-4` → `SZ-5` → `SZ-6`.
- **قبل الإنتاج:** `B-R3` + `B-R4` + مراجعة PRODUCTION READY.

---

## 7) مهام Day 14 — لا حذف بدون قرار

كل مهام `DAY14_TASKS.md` تبقى كما هي. التعديلات في هذا المستند **إضافية**:

- `GB` يتوسّع ليضم حقول 13A + عقد شحن (اختياري/nullable لو SZ-2 مؤجل).
- `G2` يعرض بطاقة إجماليات تتعامل مع snapshot قديم/جديد.
- `G4` يبقى «عمليات الشحنة» فقط؛ **لا** إعداد محافظات.
- `GC` يبقى كما هو لـ Day12 carry-over.
- البوابات `SZ-*` مسار خارجي مستقل، مذكورة هنا وفي `SHIPPING_MANAGEMENT_GATES.md`.

---

## 8) سجل التغيير

| Version | Date | Status | Change |
|---|---|---|---|
| 1.0 | 2026-12-11 | `PLANNING — NO GATE OPENED` | خطة إصلاح مرتبة: قبل/داخل/بعد Day 14 + مسار الشحن SZ + قرارات المالك. لا كود/DB. |
