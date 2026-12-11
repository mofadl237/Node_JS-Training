# اليوم 13A — الشحن والخصومات وإعدادات المتجر — تاسكات التخطيط

> كُتب: 2026-12-09 (بعد تدقيق مصدر Day 13 + متطلبات `COMMERCE_PROMOTIONS_AND_SHIPPING_REQUIREMENTS.md`).
> المسارات نسبية لـ `Om-Eman/` إلا لو ذُكر غير كده.
> **حالة المستند (2026-12-11): G1–G7 COMPLETE؛ G8 = OWNER ACCEPTED (مع القيود المسجلة)؛ G9 = REVIEW COMPLETE — OWNER REVIEW PENDING. Day13A handoff جاهز لمراجعة المالك؛ لا ادعاء Production Ready. سجل diff والـ handoff في `frontend/docs/DAY13A_G9_FINAL_REVIEW.md`.**
> **سلسلة القراءة:** `frontend/AGENTS.md` → `backend/AGENTS.md` → `frontend/docs/COMMERCE_PROMOTIONS_AND_SHIPPING_REQUIREMENTS.md` → `frontend/docs/DAY13_TASKS.md` (§3.2) → `frontend/docs/PROGRESS.md §§110–112` → `frontend/docs/DAY13A_G9_FINAL_REVIEW.md` → **هذا الملف**.
> **فئات الأدلة (ثابتة):** `SOURCE` · `AUTOMATED` · `API` · `BROWSER` · `OWNER ACCEPTED` · `PRODUCTION READY`.
> **قاعدة اليوم:** لا Gate تبدأ بالاسم إلا بإذن المالك. أي تغيير Schema/Migration يحتاج إذنًا مستقلًا حتى لو كان داخل Gate مفتوحة.

---

## 0) قواعد التعامل (موروثة — مش بتتكرر بالكامل)

1. Gate واحدة في المرة؛ المالك يفتحها **باسمها**: قايمة ملفات بلا كود ← تنفيذ ← فحوص (كل أمر لوحده) ← مراجعة diff ← تسجيل ← `⛔ STOP`.
2. PASS يحتاج دليل. `API` = رد حقيقي من الباك الشغّال؛ اختبار mock/unit مش بديل عنه (يتسجّلوا منفصلين).
3. بنية `backend/AGENTS.md`: منطق الأعمال في `src/services/*.service.ts`، الـ controller رفيع، الـ service ما يبنيش HTTP response، كل action حسّاس = transaction + `AuditLog` في نفس الـ transaction، وأي مسار جديد يتحدّث في `src/config/swagger.ts` و`scripts/verify-swagger.ts` لازم يخضر.
4. ممنوع بدون إذن مستقل: schema/migration، dependencies، `.env*`/credentials، كتابة حية على DB، تاريخ git. الـ commit قرار المالك.
5. كل ID جديد بنفس نمط الخطة: `D13A-G<n>-<nn>`، والقرارات `Q-D13A-<nn>`.
6. الأسعار والخصومات بـ `Decimal` فقط؛ ممنوع `float`. أي مبلغ جديد لازم يكون عنده snapshots كافية لتفسير الطلب القديم.
7. لا تخترع قيم أعمال: مفيش نسبة خصم افتراضية، مفيش شحن مجاني ضمني، ومفيش حد أدنى مخترع. الإعداد المفقود = سلوك آمن موثّق، مش قيمة وهمية.
8. الجزء الأمامي لا يحسب المال كمرجع نهائي. الواجهة تعرض معاينة، والباك هو المرجع عند الـ quote وعند الـ checkout.

---

## 1) الهدف والنطاق

**هدف Day 13A:** نقل الشحن والخصومات من «بيانات موجودة + عرض تجميلي» إلى **حساب مرجعي واحد** يطبّقه الباك على checkout، ويظهر للعميل بنفس الأرقام، ويقدر المالك يضبطه بأمان، مع تاريخ طلب قابل للتفسير.

### داخل النطاق

- Shipping Pricing: التسعير الحالي + أي تفاصيل تسعير جديدة يوافق عليها المالك.
- Online Payment Product Discount: خصم حقيقي على المنتجات المؤهلة عند `ONLINE_TRANSFER`، مستقل عن خصم الشحن.
- Online Payment Shipping Discount: خصم/تخفيض شحن حقيقي عند `ONLINE_TRANSFER`، مستقل عن خصم المنتجات.
- تفعيل الاثنين مستقلًا أو معًا؛ `COD` بلا أي حافز دفع إلكتروني.
- إعداد المنتج/الشحن منفصل: enable/disable، نوع وقيمة الخصم، أهلية، بداية/نهاية اختيارية، وAuditLog.
- Free Shipping Threshold: تطبيق `FREE_SHIPPING_THRESHOLD` فعليًا في الباك، مش عرض فقط.
- Product-specific Free Shipping: أهلية منتج/عبوة للشحن المجاني حسب قرار المالك.
- Coupons & Promotion Stacking: قواعد الجمع بين الكوبون والعروض التلقائية والحدود.
- Merchant Settings: إعدادات المالك + تحقق + AuditLog + لوحة تحكم.
- Checkout Recalculation: إعادة حساب authoritative عند تغيير العنوان/الشحن/طريقة الدفع/الكوبون.
- Checkout UX: عرض subtotal الأصلي، خصم منتجات الدفع الإلكتروني، الشحن الأصلي، خصم شحن الدفع الإلكتروني، الشحن الفعلي، خصم الكوبون، الضريبة، الإجمالي النهائي، إجمالي التوفير، وسبب التوفير، برسائل RTL/LTR.

### خارج النطاق (وليه)

- Carrier API، ETA ديناميكي، وإعادة محاولة التسليم: Backlog حسب `DAY13_TASKS §3.2` و`COMMERCE... §1`.
- Refunds، referrals، cashback، wallet.
- **مؤجل لمرحلة مستقلة — Customer Loyalty Shipping Rewards:** loyalty milestones، permanent free-shipping tiers، loyalty progress، reward history UI. لا تنفيذ في Day 13A.
- تغييرات tax policy خارج دمج الضريبة الحالية.
- أي Migration أو إضافة Model/Field قبل `Q-D13A-02` وإذن مستقل.
- Production DB/credentials، وأي نشر أو commit.
- أي إعادة كتابة لدورة الطلبات المكتملة في Day 13 إلا لو لازمة للتكامل.

**قاعدة النطاق:** تأجيل Loyalty لا يلغي أو يضعف أي متطلب حالي في Day 13A. Online Payment Product/Shipping Discounts هما **P0 مؤكد**، وليسا display-only.

---

## 2) تدقيق المصدر الحالي (Baseline — بلا ادعاء Runtime)

> كل ده من قراءة المصدر في 2026-12-09. التشغيل الحي لازم يتأكد في G8.

| البند | ما موجود فعلًا | الفجوة/الخطر |
|---|---|---|
| Checkout totals | `checkout-totals.service.ts:45-81`: كوبون ← شحن ← ضريبة ← `grandTotal` | مفيش `paymentMethod` ولا items/product eligibility; مفيش free shipping أو شرح breakdown |
| Coupon | `coupon.service.ts:23-150`: كوبون واحد، `PERCENTAGE/FIXED`, min/max, usage limits, per-customer | لا stacking، ولا `PromotionTarget`/`combinationRules`/`allowOnDiscountedItems`، ولا free shipping |
| Shipping | `shipping.service.ts:19-46`: أرخص تعرفة نشطة للـ governorate/city | لا يعرف subtotal/items/payment method؛ لا free shipping |
| Free shipping setting | `store/settings/service.ts:39-44,107-110` يقرأ `FREE_SHIPPING_THRESHOLD` كـ display | لا أحد يستهلكه في checkout؛ `DAY12_TASKS` Q-D12-9 يمنع الوعد قبل التطبيق |
| Payment method | `checkout-contracts.ts:13-41` + `guest-checkout.service.ts:141-150`: يحدد صف `Payment` فقط | لا يؤثر على أي مبلغ؛ لا incentive |
| Online payment incentives (P0) | **قرار مالك مؤكد:** `ONLINE_TRANSFER` يجب أن يطبق Product Discount وShipping Discount حقيقيين، مستقلين ويمكن تفعيلهما معًا؛ `COD` بلا حافز | لا service/config/quote/snapshot تطبق أى منهما الآن؛ كل الأرقام المطلوبة لاحقًا غير موجودة، وممنوع اختراع قيم افتراضية |
| Promotion model | `schema.prisma:1018-1135`: `Promotion`, `PromotionTarget`, `PromotionRedemption`, `combinationRules`, `allowOnDiscountedItems` | Models موجودة، لكن لا service يطبّقها خارج الكوبون، وغير مثبت أنها تكفي لخصم الدفع الإلكتروني/تواريخه/أهليته |
| Product free shipping | `Product`/`ProductPackage` لا حقل أهلية شحن | لازم قرار schema أو استخدام PromotionTarget/FREE_SHIPPING |
| Order explainability | `Order` فيه totals فقط؛ `OrderItem.discountAmount` موجود؛ `PromotionRedemption.rulesSnapshot` موجود | checkout الحالي لا يملأ `discountAmount`، وsnapshot الكوبون minimal (`:159-162`)؛ لا breakdown للشحن/الدفع ولا snapshot لخصم المنتج/الشحن عند `ONLINE_TRANSFER` |
| SystemSetting | `schema.prisma:1272-1279` value JSON حر؛ generated CRUD | لا shape validation، ولا get/upsert-by-key، ولا لوحة إعدادات؛ STAFF يقرأ الكل |
| Quote API | `POST /store/coupons/validate` + `GET /store/shipping/quote` | مفيش quote موحّد يجمع items + address + coupon + payment method |
| Frontend checkout | `CheckoutContent.tsx:70-82` quote للعنوان فقط؛ `CheckoutCoupon.tsx` validation يدوي؛ `CheckoutSummary.tsx` subtotal/coupon/shipping فقط | مفيش recalc عند تغيير payment method، ولا tax/grandTotal/savings/free-shipping explanation |
| Tests | `backend/tests/integration/checkout-claim.test.ts` موجود | لا تغطية مخصصة ل coupon/shipping/free-shipping/stacking |
| Frontend build | Day 12/13 سجلوا فشل build متقطع سابقًا | لازم يتشغّل ويتسجل في G7/G9، بلا افتراض إنه أخضر |

### استنتاج التدقيق

- **الحساب الحالي سليم كأساس لكنه ليس كافيًا**: هو coupon + tariff + tax فقط، ولا يملك contract يسمح بـ payment method أو product eligibility أو stacking.
- **Online payment P0 غير منفّذ**: لا product discount، ولا shipping discount، ولا quote fields، ولا snapshot؛ أي label حالي غير مقبول كدليل.
- **جزء كبير من الـ Schema موجود بالفعل** (`Promotion`, targets, redemptions, snapshots). الاحتياج الحقيقي هو service/contract/test، وقد يكون schema إضافيًا محدودًا فقط بعد قرار المالك.
- **الوعد الحالي بالشحن المجاني غير مفروض**؛ أي إظهار له قبل G3/G8 يعتبر خطرًا تجاريًا.
- **الفرونت لا يعرض الإجمالي النهائي** في الملخص الحالي؛ لازم quote مرجعي قبل تحسين الـ UX.
- **Loyalty مؤجل لمرحلة مستقلة**؛ لا يُضاف model/UI/progress/reward history في Day 13A.

---

## 3) قرارات المالك المطلوبة قبل التنفيذ

> أي قرار `OPEN` يمنع Gate المرتبطة به. لا يفترض المنفّذ إجابة من المتطلبات.

| # | القرار | مرتبط بـ | الحالة |
|---|---|---|---|
| Q-D13A-01 | هل Day 13A يشمل الباك + الفرونت + لوحة المالك + إثبات حي، أم الباك فقط أولًا؟ | نطاق كل الـ Gates | **DECIDED 2026-12-09 (A)** — full end-to-end. |
| Q-D13A-02 | هل يُسمح بتغيير Schema/Migration؟ وما الحقول المسموحة؟ (أهلية شحن للمنتج/العبوة، snapshot breakdown، إعدادات مالية) | G2 | **DECIDED + EXECUTED 2026-12-09 (G2)** — split columns + JSON snapshot added and applied to local DB. See `backend/docs/DAY13A_G2_MIGRATION_REPORT.md`. |
| Q-D13A-03 | نوع حافز الدفع الإلكتروني: نسبة على منتجات مؤهلة، تخفيض شحن، أو الاثنان؟ وهل يمكن تفعيلهما معًا؟ | OD-CPS-02 / G4 | **DECIDED — OWNER CONFIRMED 2026-12-09** — Product Discount وShipping Discount مستقلان، يمكن تفعيلهما معًا، و`COD` بلا حافز. |
| Q-D13A-04 | هل الكوبون يتجمع مع حافز الدفع التلقائي؟ وما ترتيب التطبيق وحدود min/max؟ | OD-CPS-03 / G4 | **DECIDED 2026-12-09 (A)** — coupon one max; min-order on original subtotal; product discount first; coupon on remaining eligible subtotal; shipping not couponable; cap at subtotal. |
| Q-D13A-05 | ما قاعدة «المنتجات المؤهلة» وما المنتجات/الأقسام المستثناة؟ وهل يوجد min order / max discount؟ | OD-CPS-05/06 / G3/G4 | **DECIDED 2026-12-09 (A)** — all eligible by default; optional include/exclude product/category/package; optional min order; no max unless configured. |
| Q-D13A-06 | حد الشحن المجاني يُحسب قبل أم بعد خصومات المنتجات؟ وهل يستثني منتجات/ضريبة/شحن؟ | OD-CPS-04 / G3 | **DECIDED 2026-12-09 (A)** — after online product discount + coupon, before shipping/tax. |
| Q-D13A-07 | الشحن المجاني لمنتج معيّن: يعفي الشحنة كلها أم مساهمة المنتج فقط؟ وماذا في السلة المختلطة والحد الأدنى للكمية/القيمة؟ | OD-CPS-01/07 / G3 | **DECIDED 2026-12-09 (A)** — full waiver only when every cart item eligible; else no product-specific waiver (threshold may still apply). |
| Q-D13A-08 | هل تتجمع عروض تلقائية متعددة؟ وما precedence عند التعارض؟ رفض أم normalize؟ | G4 | **DECIDED 2026-12-09 (A)** — best single shipping benefit; free shipping wins over online shipping discount. |
| Q-D13A-09 | ترتيب الحساب النهائي والـ rounding: هل الخصم قبل الضريبة؟ هل الشحن داخل taxable base؟ (بدون تغيير tax policy العامة) | G1/G3/G4 | **DECIDED 2026-12-09 (A)** — keep current tax policy; taxable=`subtotal-onlineProductDiscount-couponDiscount`; shipping not taxed; Decimal 4dp ROUND_HALF_UP. |
| Q-D13A-10 | ما الذي يُحفظ في الطلب لتفسير التوتال تاريخيًا: JSON snapshot أم حقول صريحة؟ | G1/G2 | **DECIDED 2026-12-09 (A)** — explicit split columns + JSON reason snapshot. |
| Q-D13A-11 | مفاتيح Merchant Settings، شكل JSON، القيم المفقودة، والتحقق؛ ومين OWNER/ADMIN يكتب؟ | G6 | **DECIDED 2026-12-09 (A)** — validated `ONLINE_PAYMENT_INCENTIVES` JSON + separate free-shipping settings; OWNER/ADMIN; AuditLog; config version. |
| Q-D13A-12 | شكل quote/public recalculation: endpoint جديد؟ rate limit؟ هل الـ checkout يرفض quote قديم؟ | G5 | **DECIDED 2026-12-09 (A)** — `POST /store/checkout/quote`, quote id/hash, 15 min TTL; checkout rejects stale/mismatch/config-changed. |
| Q-D13A-13 | نطاق لوحة المالك: إعدادات فقط أم أيضًا Promotions/Coupons/ShippingTariffs؟ | G6 | **DECIDED 2026-12-09 (A)** — full OWNER/ADMIN dashboard UI in scope. **مُضيَّق بـ Q-D13A-20 (2026-12-10):** Coupons/Tariffs تدقيق فقط في G6، بلا CRUD UI؛ نطاق G6 = حافزا الدفع الإلكتروني + إعدادات الشحن المعتمدة. |
| Q-D13A-14 | إذن الكتابة الحية في G8: DB اختبار مخصصة، لا Production، وتنظيف مع حفظ التاريخ | G8 | **DECIDED 2026-12-09 (A)** — no live writes until explicit G8 approval; then controlled test order + cleanup plan. |
| Q-D13A-15 | أنواع/قيم الخصم المدعومة لكل حافز: نسبة، مبلغ ثابت، سعر شحن مخفض، أو مبلغ تخفيض؟ وهل قاعدة خصم المنتجات تشمل المنتجات المخفضة؟ | OD-CPS-08 / G1/G4 | **DECIDED 2026-12-09 (A)** — percentage/fixed for both; product base = current selling price (already discounted), before coupon. |
| Q-D13A-16 | دلالات بداية/نهاية العرض: timezone، هل النهاية inclusive، والسلوك لو انتهى العرض بين quote والـ checkout النهائي | OD-CPS-09 / G1/G4/G5 | **DECIDED 2026-12-09 (A)** — UTC store, Africa/Cairo display; start inclusive/end exclusive; open-ended; 15 min quote TTL; expiry/config change => `QUOTE_STALE`. |
| Q-D13A-17 | تأمين مفاتيح الإعدادات المالية الثلاثة (`ONLINE_PAYMENT_INCENTIVES` · `FREE_SHIPPING_THRESHOLD` · `PRODUCT_FREE_SHIPPING`) بـ API مخصّص ومتحقَّق منه، ومنع الكتابة غير المقيّدة عبر `/system-settings` | G6a | **DECIDED 2026-12-10 (YES)** — `/merchant-settings` + `409 SETTING_KEY_MANAGED` على الـ CRUD المولّد. |
| Q-D13A-18 | STAFF لا يقرأ الإعدادات المالية المُدارة | G6a | **DECIDED 2026-12-10 (YES)** — `/merchant-settings` OWNER/ADMIN فقط؛ القراءة العامة لا تخدم المفاتيح المُدارة؛ صفوف AuditLog للإعدادات مخفية عن STAFF. |
| Q-D13A-19 | التحقق من وجود/صلاحية IDs المنتجات والأقسام المختارة قبل الحفظ | G6a | **DECIDED 2026-12-10 (YES)** — الوجود فقط (منتج/عبوة/قسم/قسم فرعي)؛ `SETTING_REFERENCE_NOT_FOUND`. |
| Q-D13A-20 | Coupons وShipping Tariffs: تدقيق فقط في G6، بلا CRUD UI؛ أي نقص AuditLog ومتابعة مطلوبة تتتبّع منفصلًا | G6a/G6b | **DECIDED 2026-12-10 (YES)** — `backend/docs/DAY13A_G6_COMMERCE_AUDIT_FOLLOWUPS.md`. |
| Q-D13A-21 | `configVersion` يولّده السيرفر ولا يُقبل من العميل | G6a | **DECIDED 2026-12-10 (YES)** — `.strict()` يرفضه؛ `<ISO>-<8 hex>` لكل تغيير. |
| Q-D13A-22 | Preview نص إعلامي فقط بلا حساب مالي منفصل | G6b | **DECIDED 2026-12-10 (YES)** — ينفَّذ في G6b؛ لا مسار حساب موازٍ. |
| Q-D13A-23 | رفض `value = 0` لحافز مفعّل؛ المعطّل قد يحتفظ بصفر | G6a | **DECIDED 2026-12-10 (YES)**. نقطة مفتوحة: `FREE_SHIPPING_THRESHOLD` مفعّل بـ `amount=0` مقبول حاليًا (عقد G3)، ينتظر تأكيد المالك. |
| Q-D13A-24 | تقسيم G6 إلى G6a (باك) وG6b (فرونت) مع STOP ومراجعة المالك بينهما | G6 | **DECIDED 2026-12-10 (YES)** — G6a أُغلقت؛ G6b لا تبدأ قبل قبول G6a. |

**قاعدة:** لو قرار غير محسوم، يفضل السلوك الحالي بلا وعد جديد، ويتسجل `BLOCKED` في Gate، ولا يتم اختراع رقم/قاعدة.

---

## 4) الـ Gates

> **Required للـ Backend Truth:** G0 · G1 · G3 · G4 · G5 · G8 · G9.
> **Conditional:** G2 (لو Q-D13A-02 وافق على Schema/Migration).
> **Required للنطاق الكامل:** G6 · G7.
> **Cut line لو الوقت ضاق:** 13A-1 = G0 + G1 + G3 + G4 + G5 + G8 (فرض الباك أولًا، بلا وعود UI غير مدعومة). 13A-2 = G2 + G6 + G7.
> كل Gate تنتهي بـ `⛔ STOP`، ولا تبدأ التالية قبل تسجيل الحكم.

### G0 — `G0 — DAY 13A PREFLIGHT & SOURCE AUDIT` (وثائق/فحص فقط) · ~2h — **SOURCE AUDIT EXECUTED 2026-12-09**

| Task | P | ما يتعمل | الحالة |
|---|---|---|---|
| D13A-G0-01 | P0 | قراءة متطلبات Commerce + مراجعة Day 13 §3.2 + قراءة checkout/coupon/shipping/settings/promotion/schema | ✅ SOURCE |
| D13A-G0-02 | P0 | تسجيل baseline والفجوات في §2 بلا ادعاء Runtime | ✅ DONE |
| D13A-G0-03 | P0 | كتابة الخطة والـ Gates والقرارات (الملف ده) | ✅ DONE |
| D13A-G0-04 | P0 | المالك يراجع الخطة ويجاوب Q-D13A-01..16 قبل فتح G1؛ Q-D13A-03 مؤكد ومسجل | ✅ DONE 2026-12-09 — owner approved all recommendations |
| D13A-G0-05 | P1 | التأكد أن worktree الحالي (Day 13 G8) غير ملموس؛ لا reset/overwrite | ✅ READ-ONLY |
| D13A-G0-06 | P0 | تثبيت deferral لـ Loyalty كمرحلة مستقلة، وعدم إضعاف أي متطلب Day 13A حالي | ✅ DONE |

DoD: خطة مكتوبة + قرارات ظاهرة + لا كود/API/DB. `⛔ STOP — G0` (يتقفل بعد مراجعة المالك)

### G1 — `G1 — CALCULATION CONTRACT & DECISIONS` (تصميم/وثائق فقط) · ~3.5h — **✅ G1 CLOSED (DOCS) 2026-12-09 — OWNER APPROVED ALL RECOMMENDATIONS**

**Contract document:** `backend/docs/DAY13A_G1_CALCULATION_CONTRACT.md`

**Owner decision sheet:** `backend/docs/DAY13A_G1_OWNER_DECISIONS.md`

| Task | P | ما يتعمل | الحالة |
|---|---|---|---|
| D13A-G1-01 | P0 | تثبيت Q-D13A-03 المؤكد (منتج + شحن مستقلان، يمكن معًا، COD بلا حافز) وإغلاق Q-D13A-04..10 وQ-D13A-15/16 في سجل قرارات مع تاريخ وسبب مختصر | ✅ DONE — owner approved all recommendations (A) |
| D13A-G1-02 | P0 | كتابة contract موحّد: input (items/address/coupon/paymentMethod) ← output breakdown (`productSubtotal`, `onlinePaymentProductDiscount`, `originalShipping`, `onlinePaymentShippingDiscount`, `effectiveShipping`, `couponDiscount`, `freeShippingReason`, `tax`, `grandTotal`, `totalSavings`, `paymentMethod`) | ✅ DONE |
| D13A-G1-03 | P0 | تحديد ترتيب الحساب والـ rounding وقواعد الرفض/الـ normalize؛ لا float، ولا خصم على tax/shipping إلا بقرار صريح | ✅ DONE — Decimal/4dp ROUND_HALF_UP; order fixed |
| D13A-G1-04 | P0 | تحديد snapshot المطلوب للطلب وتاريخه، بما يشمل نوع/قيمة/نطاق خصمي المنتج والشحن وسبب التطبيق؛ ربطه بـ Q-D13A-10 | ✅ DONE — explicit split columns + JSON reason snapshot |
| D13A-G1-05 | P0 | تحديد إن كان G2 مطلوبًا أم يمكن التنفيذ على الـ Schema الحالي لحافزي الدفع الإلكتروني والتواريخ وsnapshot؛ لو مطلوب Schema، يتوقف التنفيذ حتى إذن مستقل | ✅ DONE — G2 كان مطلوبًا، وتم اعتماده وتنفيذه لاحقًا في G2 |
| D13A-G1-06 | P1 | تحديد error codes الجديدة وأسماء الحقول وانعكاسها على الفرونت/الترجمة | ✅ DONE — draft codes recorded; trigger mapping finalized in G4/G5 |
| D13A-G1-07 | P0 | تعريف عقد إعداد Product/Shipping incentive: enable منفصل، نوع/قيمة، أهلية، بداية/نهاية اختيارية أو open-ended، AuditLog، ومنع أي default مخترع | ✅ DONE |
| D13A-G1-08 | P0 | كتابة matrix اختبارات العقد لحالات COD/ONLINE، كل حافز منفردًا ومعًا، disabled، switching، coupon stacking، expiry، stale quote، snapshot | ✅ DONE — numeric expected values to be pinned in G4 tests |

**G1 execution log 2026-12-09:** source re-audited (`checkout-totals`, `coupon`, `shipping`, `checkout-items`, `guest-checkout`, `checkout-contracts`, store settings/quote validation, order/promotion/coupon/system-setting schema). Contract written in `backend/docs/DAY13A_G1_CALCULATION_CONTRACT.md`. Owner decision sheet prepared and then recorded as approved in `backend/docs/DAY13A_G1_OWNER_DECISIONS.md`. No code/schema/API/DB changes.

DoD: contract مكتوب، قرارات مسجلة، matrix واضحة، لا كود. **✅ G1 CLOSED (DOCS).** G2 got separate owner approval and is now closed below. `⛔ STOP — G3 NOT OPENED`

### G2 — `G2 — SCHEMA/MIGRATION` · ~3h — **G2 CLOSED (SCHEMA/MIGRATION) 2026-12-09 — LOCAL DB APPLIED — AUTOMATED CHECKS PASSED**

**Migration report:** `backend/docs/DAY13A_G2_MIGRATION_REPORT.md`

| Task | P | ما يتعمل | الحالة |
|---|---|---|---|
| D13A-G2-01 | P0 | مراجعة الحقول المقترحة واحدة واحدة؛ لا إضافة افتراضية بلا قرار. أمثلة تحتاج حسمًا: أهلية شحن المنتج/العبوة، إعداد Product/Shipping incentive المنفصل، تواريخ البداية/النهاية، ربط promotion/payment method، snapshot breakdown للطلب | DONE — الحقول المعتمدة فقط أضيفت؛ لا product shipping flag، لا promotion-payment relation، والتواريخ داخل settings JSON |
| D13A-G2-02 | P0 | Migration + `prisma generate` + تحديث `schema.prisma` والـ docs/ERD لو العلاقات اتغيرت | DONE — schema + manual additive SQL + Prisma Client v7.10.1؛ لا علاقات اتغيرت فلا ERD change |
| D13A-G2-03 | P0 | `modules:generate` + Swagger + منع أي تعديل يدوي في generated modules; diff idempotent | DONE — 41 modules، rerun hash مطابق، Swagger من `module-metadata`، وPATCH lock للحقول الجديدة |
| D13A-G2-04 | P0 | Nullable/backfill آمن بلا اختراع قيم أعمال؛ السلوك الافتراضي يظل «لا خصم/لا شحن مجاني» حتى لو الإعداد مفقود | DONE — monetary defaults = 0، snapshot fields nullable، والـ 4 orders موجودة بلا rewrite |
| D13A-G2-05 | P0 | اختبارات schema/migration/constraints + `prisma validate` + `tsc` | DONE — validate/typecheck PASS، G2 unit 4/4، targeted unit 34/34، integration filters 4/4 |
| D13A-G2-06 | P0 | تقييم صريح: هل `Promotion`/`PromotionTarget`/`SystemSetting` تكفي لحافزي الدفع والتواريخ؟ لو لا، يسجل النقص ولا ينفذ migration بلا Q-D13A-02 | DONE — كافية؛ لا schema gap مطلوب للحافزين أو التواريخ أو الأهلية |

**G2 execution log 2026-12-09:** owner authorized the migration/DB writes, then required stopping after G2. Added 10 approved `Order` fields; created and applied `backend/prisma/migrations-manual/20261209_day13a_g2_checkout_pricing_snapshot.sql` (plus rollback SQL) with `npx prisma db execute --file`. Verified all columns, kept `om_eman` order count at 4, and did not apply the destructive `migrate diff` (manual trigram index drops). `prisma validate`, `db:format`, `prisma generate`, `typecheck`, generator idempotency, and targeted tests passed. Full unit project run timed out at 120s, not failed. No calculation/API/UI, no commit.

DoD: Schema/Migration معتمدة ومختبرة، بلا كسر بيانات قديمة. **G2 CLOSED.** `⛔ STOP — AWAITING EXPLICIT G3 APPROVAL.`

### G3 — `G3 — SHIPPING PRICING & FREE SHIPPING ENGINE` (باك) · ~6h — **G3 CLOSED (SHIPPING ENGINE) 2026-12-09 — ENFORCED IN CHECKOUT — TESTS PASSED**

**Engine contract:** `backend/docs/DAY13A_G3_SHIPPING_ENGINE.md`

| Task | P | ما يتعمل | الحالة |
|---|---|---|---|
| D13A-G3-01 | P0 | توسيع عقد الشحن ليستقبل items/subtotal/coupon context بالشكل الذي يحدده G1، مع الحفاظ على `resolveShippingTariff` كمصدر واحد للتعرفة | DONE — `computeCheckoutTotals` يستقبل items وthreshold basis، والتعرفة ما زالت من `resolveShippingTariff` |
| D13A-G3-02 | P0 | تنفيذ order-threshold free shipping وفق Q-D13A-06 مع boundary tests (أقل/يساوي/أكبر) | DONE — basis بعد coupon/online product، مع 3 boundary tests |
| D13A-G3-03 | P0 | تنفيذ product-specific free shipping وفق Q-D13A-07، بما في ذلك السلة المختلطة والكمية/القيمة والمناطق | DONE — selectors للمنتج/العبوة/القسم/القسم الفرعي، كل البنود لازم تكون مؤهلة، والمنطقة عبر التعرفة الأصلية |
| D13A-G3-04 | P0 | إرجاع breakdown: `originalShipping`, `onlinePaymentShippingDiscount`, `shippingDiscount`, `effectiveShipping`, `freeShippingApplied`, `freeShippingReason` — بلا كسر العملاء الحاليين | DONE — breakdown من `computeShippingPricing`؛ online shipping discount = 0 حتى G4 |
| D13A-G3-05 | P0 | دمج مع الضريبة والإجمالي وفق Q-D13A-09؛ كل الحسابات `Decimal` | DONE — `taxableSubtotal`, `taxTotal`, `effectiveShipping`, `grandTotal`, `totalSavings` بـ Decimal |
| D13A-G3-06 | P0 | اختبارات unit + integration للحالات: لا تعرفة، تعرفة غير نشطة، threshold، eligible/mixed، inactive product flag، تغيير طريقة الدفع، decimal boundaries | DONE — 11 unit + 6 integration؛ تغيير طريقة الدفع لا يغيّر الشحن في G3 لأن مفيش online incentive branch بعد |
| D13A-G3-07 | P1 | توثيق source/contract في `backend/docs` وتحديث Swagger لو ظهر عقد جديد | DONE — `DAY13A_G3_SHIPPING_ENGINE.md`؛ لا API جديد فلا Swagger change |
| D13A-G3-08 | P0 | التأكد أن خصم شحن الدفع الإلكتروني وخصم المنتج لا يطبقان إلا من engine/contract G4، وأن `effectiveShipping` لا يصبح سالبًا أو أعلى من الأصلي | DONE — online discount = 0، `effectiveShipping` clamped، ولا G4 code |

**G3 execution log 2026-12-09:** owner authorized G3 and required stopping after it. Implemented `shipping-pricing.service.ts` + `shipping-pricing-config.service.ts`; threshold uses `FREE_SHIPPING_THRESHOLD.amount` after discounts, product-specific rules use `PRODUCT_FREE_SHIPPING` selectors and require every cart item to be eligible. Integrated free shipping into `computeCheckoutTotals`/guest checkout; `resolveShippingTariff` remains the single tariff source and missing/inactive tariff still fails with `SHIPPING_AREA_NOT_CONFIGURED`. Guest orders persist `originalShippingTotal`, `freeShippingDiscount`, `taxableSubtotal`, `totalSavings`; `shippingTotal` stores effective shipping. No online-payment discount, quote API, dashboard, schema/migration, commit, or push.

DoD: الشحن المجاني مفروض في الباك، وليس مجرد display. **G3 CLOSED.** `⛔ STOP — AWAITING EXPLICIT G4 APPROVAL.`

### G4 — `G4 — PAYMENT INCENTIVES, COUPONS & STACKING` (باك) · ~8h — **G4 CLOSED (ONLINE INCENTIVES + COUPON STACKING) 2026-12-10 — COD ZERO — SNAPSHOT PERSISTED — TESTS PASSED**

**Engine contract:** `backend/docs/DAY13A_G4_ONLINE_PAYMENT_INCENTIVES.md`

| Task | P | ما يتعمل | الحالة |
|---|---|---|---|
| D13A-G4-01 | P0 | تنفيذ **Online Payment Product Discount** على المنتجات المؤهلة عند `ONLINE_TRANSFER` فقط؛ COD = صفر؛ enable/disable مستقل؛ value/type من الإعداد بلا default | DONE — product incentive مستقل، COD zero، config صارم |
| D13A-G4-02 | P0 | تنفيذ **Online Payment Shipping Discount** كتخفيض حقيقي على الشحن عند `ONLINE_TRANSFER` فقط؛ COD = صفر؛ enable/disable مستقل؛ value/type من الإعداد بلا default | DONE — shipping incentive مستقل، COD zero، free shipping يتغلب |
| D13A-G4-03 | P0 | دعم تفعيل الحافزين معًا أو كل واحد منفردًا؛ لا يلغي أحدهما الآخر، ولا يطبق أي منهما لو disabled | DONE — كل incentive له enable مستقل، والاختبارات تغطي enable/disable matrix |
| D13A-G4-04 | P0 | تطبيق eligible products/scope وفق Q-D13A-05/Q-D13A-15، مع min/max/caps كما تقرر؛ لا خصم على tax/shipping للمنتج | DONE — product/package/category/subcategory include/exclude، min order، max cap، لا tax/shipping للمنتج |
| D13A-G4-05 | P0 | تعميم coupon/promotion resolution: coupon واحد + عروض تلقائية وفق Q-D13A-04 وQ-D13A-08؛ ممنوع stacking صامت | DONE — coupon واحد بعد online product، free shipping precedence، بلا automatic promotions أو stacking صامت؛ السلوك غير المحسوم موثق كغير منفذ |
| D13A-G4-06 | P0 | احترام تواريخ البداية/النهاية أو open-ended وفق Q-D13A-16؛ offer منتهي/غير نشط = صفر؛ سلوك quote/checkout عند الانتهاء = Q-D13A-16 | DONE — start inclusive/end exclusive، open-ended، expired/not-started zero؛ quote/stale في G5 |
| D13A-G4-07 | P0 | احترام `PromotionTarget` و`combinationRules` و`allowOnDiscountedItems` **فقط** وفق القرارات؛ أى حقل غير محسوم يظل مرفوض/غير مستخدم | DONE — الحقول غير المحسومة لم تُستخدم ولم يُخترع لها سلوك |
| D13A-G4-08 | P0 | منع double redemption؛ snapshot/redemption يحتوي شرح الحافزين المطبقين (نوع/قيمة/سبب/وقت) بالقدر المتفق عليه | DONE — `incentiveSnapshot` + `rulesSnapshot` يشرحان النوع/القيمة/السبب/الوقت؛ usage limits الحالية محفوظة |
| D13A-G4-09 | P0 | تحديث `OrderItem.discountAmount`/snapshot لو قرر G1 أن التوزيع مطلوب؛ بلا تغيير تاريخ الطلبات القديمة | NOT REQUIRED — G1 لم يطلب توزيع per-item؛ snapshot على مستوى الطلب |
| D13A-G4-10 | P0 | اختبارات صريحة طبقًا لـ T-D13A-OP-01..11: COD بلا خصم؛ ONLINE product فقط؛ ONLINE shipping فقط؛ الاثنان معًا؛ disabled منفردًا ومعًا؛ switching ONLINE→COD وCOD→ONLINE؛ coupon stacking وفق القواعد؛ expired/inactive؛ missing/invalid config؛ min/max؛ mixed eligible؛ rounding | DONE — 14 unit + 10 integration PASS |
| D13A-G4-11 | P1 | أكواد أخطاء واضحة لأى combination/إعداد مرفوض، وتوثيقها في Swagger/الترجمة | DONE/DEFERRED — reason codes داخل snapshot؛ لا HTTP errors جديدة لأن invalid config = zero آمن؛ public quote/stale mapping في G5 |

**G4 execution log 2026-12-10:** owner authorized G4 and required stopping after it. Implemented `online-payment-incentives.service.ts` + `online-payment-incentives-config.service.ts`; product and shipping incentives are independent, `COD` is always zero, dates are start-inclusive/end-exclusive, and missing/invalid/disabled config is a safe zero. Coupon resolves after online product discount against `subtotal - onlinePaymentProductDiscount`; free shipping wins over online shipping discount. Guest checkout persists the G4 split plus `incentiveSnapshot`, and `PromotionRedemption.rulesSnapshot` records the coupon order. No schema/migration/API/dashboard/quote/live-proof/commit.

DoD: حساب مرجعي واحد للخصومات، خصمان حقيقيان عند ONLINE، COD بلا حافز، snapshot قابل للتفسير، بلا stacking غير مقصود. **G4 CLOSED.** `⛔ STOP — AWAITING EXPLICIT G5 APPROVAL.`

### G5 — `G5 — STORE QUOTE / RECALCULATION API` (باك) · ~5h — **G5 CLOSED (QUOTE/RECALCULATION API) 2026-12-10 — STALE QUOTE REJECTED — TESTS PASSED**

**Quote contract:** `backend/docs/DAY13A_G5_CHECKOUT_QUOTE.md`

| Task | P | ما يتعمل | الحالة |
|---|---|---|---|
| D13A-G5-01 | P0 | إضافة endpoint quote/recalculate وفق Q-D13A-12 — المدخلات items + address + coupon + paymentMethod، والمخرجات breakdown G1 كاملًا بما فيه `onlinePaymentProductDiscount` و`onlinePaymentShippingDiscount` و`effectiveShipping` و`totalSavings` | DONE — `POST /api/store/checkout/quote` عبر optional customer auth، وbreakdown كامل + `appliedIncentives` + `quoteId` صالح 15 دقيقة |
| D13A-G5-02 | P0 | نفس engine المستخدم في checkout؛ ممنوع مسار حساب موازٍ | DONE — quote وcheckout يستخدمان `loadCheckoutPackages` + `prepareCheckoutItems` + `computeCheckoutTotals` |
| D13A-G5-03 | P0 | Zod strict للطلب والرد، decimal strings، error codes ثابتة، rate limit مناسب للقراءة/الحساب | DONE — quote request/response Zod strict، money strings، `QUOTE_INVALID` / `QUOTE_EXPIRED` / `QUOTE_PAYMENT_METHOD_MISMATCH` / `QUOTE_STALE`، rate limit 60/15m |
| D13A-G5-04 | P0 | checkout النهائي يعيد التحقق من quote/الأرقام ولا يثق في القيم المرسلة من الفرونت | DONE — checkout يعيد الحساب دائمًا، وعند تمرير `quoteId` يقارن input/result fingerprints قبل إنشاء الطلب |
| D13A-G5-05 | P0 | منع stale quote: ربط quote بالمدخلات/نسخة الإعداد أو رفضه لو تغيرت طريقة الدفع/الإعداد/السلة؛ منع switching يحتفظ بخصم غير صالح | DONE — signed HMAC quote token، expiry عند أول boundary للحافز، السلة/العنوان/الكوبون/طريقة الدفع/الأسعار/إعدادات الشحن/الضريبة/الحوافز تفسد quote |
| D13A-G5-06 | P0 | Swagger + `verify-swagger` أخضر + اختبارات contract (شكل الرد/الحدود) | DONE — Swagger quote path/schemas، `verify-swagger` 131 paths / 233 operations، 9 unit contract + 7 integration |
| D13A-G5-07 | P1 | منع كشف أي إعداد داخلي/PII في الرد العام | DONE — الرد لا يحتوي address/phone/couponId/promotionId/raw incentive snapshot أو selectors داخلية |

**G5 execution log 2026-12-10:** owner authorized G5 and required stopping after it. Implemented signed checkout quote endpoint, shared package/quote total engine, strict quote request/response contracts, optional customer auth, and checkout revalidation of payment method, cart, address, coupon, prices, tariffs, tax, incentive config, and free-shipping config. Quote tokens are stateless HMAC tokens (no schema/migration), capped by incentive start/end boundaries. No UI/dashboard/live-proof/schema/migration/commit.

DoD: الواجهة تقدر تعرض نفس أرقام الباك قبل الطلب، والباك يرفض القديم/غير المتسق أو يعيد الحساب. **G5 CLOSED.** `⛔ STOP — AWAITING EXPLICIT G6 APPROVAL.`

### G6 — `G6 — MERCHANT SETTINGS & DASHBOARD CONTROLS` · ~7h — **مقسّمة: G6a (باك) ✅ CLOSED 2026-12-10 · G6b (فرونت) ✅ CLOSED 2026-12-10**

**G6a report:** `backend/docs/DAY13A_G6A_MERCHANT_SETTINGS.md` · **G6b report:** `frontend/docs/DAY13A_G6B_COMMERCE_SETTINGS_UI.md` · **G6 execution brief:** `backend/docs/DAY13A_G6_EXECUTION_BRIEF.md` · **Commerce audit/follow-ups:** `backend/docs/DAY13A_G6_COMMERCE_AUDIT_FOLLOWUPS.md` · **Frontend build diagnosis:** `frontend/docs/FRONTEND_BUILD_DIAGNOSIS.md`

**حالة المهام:** G6-01 ✅ (API + Zod + OWNER/ADMIN + AuditLog) · G6-02 ✅ باك (الحافزان منفصلان، لا default) · G6-03 ✅ باك (status مشتق من نفس parsers الـ checkout؛ المفاتيح الثلاثة `ENFORCED_IN_CHECKOUT`) · G6-04 ✅ تدقيق فقط (Q-D13A-20) · G6-05 ✅ G6b (صفحة `/dashboard/commerce-settings` بأربع فورمات صغيرة + حالات loading/error/empty/success) · G6-06 ✅ G6b (شارة «Enforced in checkout»، لا خيار غير مفروض، preview نصي فقط) · G6-07 ✅ باك · G6-08 ✅ باك + frontend: tsc/lint/check/vitest PASS، `npm run build` (Turbopack) **FAIL بيئي** (`0xc0000142`، موثّق في `frontend/docs/FRONTEND_BUILD_DIAGNOSIS.md`)، و`next build --webpack` تشخيصيًا PASS. BROWSER: NOT TESTED.

| Task | P | ما يتعمل |
|---|---|---|
| D13A-G6-01 | P0 | Admin settings API: get/upsert-by-key، Zod shape لكل مفتاح، رفض القيم الغلط، OWNER/ADMIN فقط، AuditLog لأي تغيير مالي/وعد للعميل |
| D13A-G6-02 | P0 | إعدادات منفصلة لـ Online Payment Product Discount وShipping Discount: enable/disable، نوع/قيمة، أهلية، start/end اختياري أو open-ended؛ لا default |
| D13A-G6-03 | P0 | ربط الإعدادات بالـ engine: لا UI يسمح بنشر benefit لا يستطيع checkout حسابه؛ إظهار أي إعدادغير مفروض كـ disabled |
| D13A-G6-04 | P0 | إعدادات Promotions/Coupons/ShippingTariff: تدقيق الحقول المطلوبة والـ validation حسب Q-D13A-13؛ إعادة استخدام modules الموجودة إن كفت |
| D13A-G6-05 | P0 | Dashboard UI صغيرة/مقسمة (form + fields + hook + validation) لكل إعداد/عرض، بالحالات loading/error/empty/success |
| D13A-G6-06 | P0 | توضيح «مفروض في checkout» مقابل «display only»؛ منع أي خيار غير مدعوم |
| D13A-G6-07 | P0 | AuditLog قبل/بعد لكل تغيير، ويشمل actor/time/old/new؛ اختبارات الصلاحيات والتحقق |
| D13A-G6-08 | P0 | اختبارات backend للصلاحيات/validation/audit + `lint/build/check` للفرونت |

DoD: المالك يقدر يضبط الحافزين مستقلًا بأمان، وأي إعداد معروض مفروض في الباك ومسجل في Audit. **G6a CLOSED** — `⛔ STOP — G6a (AWAITING OWNER REVIEW BEFORE G6b)`. **G6b CLOSED** — `⛔ STOP — G6b (AWAITING OWNER REVIEW BEFORE G7)`.

### G7 — `G7 — CHECKOUT RECALCULATION UX, I18N & MOTION` · ~6h

**Status:** IMPLEMENTATION COMPLETE — 2026-12-10 — SOURCE/AUTOMATED/BROWSER-SMOKE COMPLETE — LIVE CART/QUOTE MATRIX BLOCKED — G8 NOT OPENED — NO COMMIT

Execution plan: `frontend/docs/DAY13A_G7_EXECUTION_PLAN.md`

| Task | P | ما يتعمل |
|---|---|---|
| D13A-G7-01 | P0 | ربط checkout بـ quote API عند تغيير address/city/coupon/paymentMethod، مع إلغاء الطلبات القديمة ومنع stale totals |
| D13A-G7-02 | P0 | breakdown واضح: subtotal الأصلي، خصم منتجات ONLINE، الشحن الأصلي، خصم شحن ONLINE، الشحن الفعلي، خصم الكوبون، الضريبة، الإجمالي النهائي، إجمالي التوفير، سبب الشحن المجاني |
| D13A-G7-03 | P0 | شرح صريح أن التوفير الإضافي متاح لأن العميل اختار Online Payment؛ عند الرجوع لـ COD تختفي الخصومات ويعاد الحساب |
| D13A-G7-04 | P0 | عدم عرض أي benefit غير مفروض؛ إخفاء أي وعد قديم لحد ما الباك يرجعه |
| D13A-G7-05 | P0 | رسائل error مترجمة `ar/en` مع RTL/LTR؛ لا نصوص hard-coded |
| D13A-G7-06 | P1 | حركة مناسبة: Shake للكوبون الغلط، انتقالات ناعمة للتوتال/الشحن/الخصومات عند switching، hover/focus، احترام `prefers-reduced-motion` |
| D13A-G7-07 | P0 | اختبارات frontend (Vitest) + `npm run lint` + `npm run build` + `npm run check` |

DoD: العميل يشوف نفس أرقام الباك قبل التأكيد، وكل خصم ONLINE ظاهر ومفسر، والتجربة مفهومة ومتحركة بلا وعود كاذبة. `⛔ STOP — G7`

### G8 — `G8 — AUTOMATED + LIVE API PROOF` (بإذن كتابة صريح) · ~5h + وقت المالك

**Status:** EXECUTED 2026-12-11 — BACKEND/API/SNAPSHOT/PROOF EVIDENCE COMPLETE — BROWSER CHECKOUT PARTIAL — G9 NOT OPENED — OWNER ACCEPTANCE PENDING

| Task | P | ما يتعمل |
|---|---|---|
| D13A-G8-01 | P0 | تشغيل الباك + `prisma validate` + `tsc` + `build` + `verify-swagger` + `vitest` كامل (unit + integration) على DB اختبار مخصصة |
| D13A-G8-02 | P0 | تنفيذ كل اختبارات G3/G4/G5 مرتين إن كان فيه race/parallelism؛ توثيق أي skip بيئي |
| D13A-G8-03 | P0 | Matrix حية إلزامية: COD = لا خصم؛ ONLINE = product فقط؛ ONLINE = shipping فقط؛ ONLINE = الاثنان؛ كل حافز disabled منفردًا ومعًا؛ ONLINE→COD يزيل الخصمين؛ COD→ONLINE يطبقهما؛ coupon stacking حسب القواعد؛ threshold boundary؛ mixed cart؛ expired/inactive؛ missing/invalid setting؛ stale quote؛ invalid coupon؛ رفض combination |
| D13A-G8-04 | P0 | التأكد أن checkout النهائي يرفض/يعيد حساب أي totals قديمة أو غير متسقة، وأن switching للدفع لا يحتفظ بخصم غير صالح |
| D13A-G8-05 | P0 | فحص snapshots/redemptions/AuditLog: صف لكل تطبيق، لا double redemption، وتاريخ الطلب يفسر product/shipping discount المطبقين |
| D13A-G8-06 | P0 | تنظيف بيانات الاختبار بالطريقة المناسبة مع الحفاظ على التاريخ المطلوب؛ ممنوع Production DB/credentials |

**Online Payment Test Matrix (إلزامية — كل صف دليل مستقل):**

| Test ID | السيناريو | المتوقع |
|---|---|---|
| T-D13A-OP-01 | `COD` مع تفعيل الحافزين | لا product discount ولا shipping discount؛ payable = normal |
| T-D13A-OP-02 | `ONLINE_TRANSFER` — product فقط enabled | product discount مطبق؛ shipping discount = 0 |
| T-D13A-OP-03 | `ONLINE_TRANSFER` — shipping فقط enabled | shipping discount مطبق؛ product discount = 0 |
| T-D13A-OP-04 | `ONLINE_TRANSFER` — الاثنان enabled | product + shipping discount مطبقان معًا؛ payable reduced |
| T-D13A-OP-05 | product disabled وshipping disabled | لا حافز؛ payable = normal |
| T-D13A-OP-06 | تعطيل product فقط ثم shipping فقط | الحافز المعطل = 0 والآخر يظل مطبقًا لو enabled |
| T-D13A-OP-07 | `ONLINE_TRANSFER`→`COD` | الخصمان يختفيان؛ quote/payable يعاد حسابهما؛ لا stale discount |
| T-D13A-OP-08 | `COD`→`ONLINE_TRANSFER` | الخصمان يطبقان حسب الإعداد؛ quote/payable يعاد حسابهما |
| T-D13A-OP-09 | coupon + online incentive | stacking/الترتيب حسب القواعد المعتمدة؛ لا double discount |
| T-D13A-OP-10 | final checkout بعد quote | الباك يعيد الحساب/يرفض القديم؛ payable النهائي هو المرجع |
| T-D13A-OP-11 | order snapshot بعد checkout | snapshot يفسر product/shipping discount ونوعه/قيمته/سببه تاريخيًا |

DoD: كل صف PASS/FAIL/BLOCKED بملف دليل؛ تغطية T-D13A-OP-01..11 كاملة؛ صفر BLOCKED إلا بتنازل مكتوب؛ لا tokens/PII في الأدلة. `⛔ STOP — G8`

### G9 — `G9 — DAY 13A FINAL REVIEW & HANDOFF` (مراجعة/وثائق فقط) · ~2h

| Task | P | ما يتعمل |
|---|---|---|
| D13A-G9-01 | P0 | مراجعة diff + حدود الملفات + لا `any/console/TODO/@ts-ignore` + لا تعديل generated modules بلا توثيق |
| D13A-G9-02 | P0 | مزامنة `frontend/docs/PROGRESS.md` و`frontend/AGENTS.md` و`backend/docs/BACKEND_PROGRESS.md` + عقد Day 14 لو اتأثر |
| D13A-G9-03 | P0 | توثيق المتبقي: Carrier API/ETA/retry، Loyalty، SEO/Meta Pixel، إعدادات/بوابة الدفع خارج G8، حدود Day 13A واعتماديات Day 14 |
| D13A-G9-04 | P0 | فصل `OWNER ACCEPTED` عن `AUTOMATED/API/BROWSER VERIFIED` وعن `PRODUCTION READY`؛ لا commit/push |

DoD: وثائق متزامنة، handoff مكتوب، حالة القبول واضحة، وكل خصم ONLINE له دليل backend/snapshot. `⛔ STOP — G9`

**G9 final status (2026-12-11):** Review and documentation synchronization complete;
owner review is pending. G8 is explicitly `OWNER ACCEPTED`; this is not production
readiness. See `frontend/docs/DAY13A_G9_FINAL_REVIEW.md` for the reviewed worktree,
findings, evidence classes, deferred scope, and Day 14 handoff. Five source/test
files were found above the 200-line hard limit; G9 documents the follow-up and
does not refactor application code.

---

## 5) الاعتماديات والمسار الحرج

```
G0 ─► G1 ─► G2 (لو Schema مطلوب) ─► G3 ─► G4 ─► G5 ─► G7 ─► G8 ─► G9
                         └────────────► G6 ─────────────┘
```

- **المسار الحرج:** G1 ← G3/G4 ← G5 ← G7 ← G8.
- G3 وG4 يمكن تقسيمهما داخليًا (G3a/G3b) لكن كل واحدة تتقفل بأدلتها.
- G6 تعتمد على G1/G2؛ G7 تعتمد على G5 وG6 لو الإعدادات هتظهر هناك.
- ممنوع G7/G8 قبل G3/G4/G5 لأن الواجهة هتبني على contract غير ثابت.

---

## 6) المخاطر

| ID | الخطر | التخفيف |
|---|---|---|
| R-D13A-01 | Schema/Migration غير معتمدة أو تكسر بيانات قديمة | Q-D13A-02 + G2 مستقلة + nullable/backfill آمن |
| R-D13A-02 | stacking غير مقصود أو ترتيب حساب مختلف بين quote/checkout | G1 contract واحد + G5 نفس engine + G8 matrix |
| R-D13A-03 | وعود شحن مجاني/خصم في الواجهة بلا فرض في الباك | G3/G4 قبل G7؛ إخفاء أي setting غير مفروض |
| R-D13A-04 | stale quote أو تلاعب من الفرونت | checkout يعيد الحساب/يرفض القديم في G5 |
| R-D13A-05 | أخطاء Decimal/rounding في الفلوس | Decimal فقط، boundary tests، ممنوع float |
| R-D13A-06 | تعديل يدوي في generated modules | `modules:generate` + diff idempotent في كل Gate باك |
| R-D13A-07 | لوحة المالك تنشر إعدادًا غير مفهوم/غير مدعوم | Zod shape + AuditLog + «مفروض/display only» |
| R-D13A-08 | Worktree اليوم 13 مفتوح/غير ملتزم | عدم reset/overwrite؛ commit قرار المالك |
| R-D13A-09 | تعقيد النطاق (Carrier/ETA/Refunds/Loyalty) | Out of scope + Gates جديدة فقط؛ Loyalty مرحلة مستقلة |
| R-D13A-10 | فشل build فرونت متقطع (سابق) | تسجيل النتيجة الحقيقية في G7/G9، بلا افتراض |
| R-D13A-11 | Online payment discount يظهر كـ label فقط بلا خصم فعلي في الباك | G4 يحسب product/shipping discount، G5 يرجعهما، G8 يثبت تغير payable amount |
| R-D13A-12 | switching من ONLINE إلى COD يحتفظ بخصم أو quote قديم | G5 stale quote/rebuild + G7 recalc + G8 matrix |
| R-D13A-13 | إعداد خصم/تاريخ غير صالح أو default مخترع | G1 contract + G6 Zod/validation + G4 fail-safe |
| R-D13A-14 | snapshot الطلب لا يفسر product/shipping discount تاريخيًا | G1 snapshot contract + G4/G5 persistence + G8 فحص |
| R-D13A-15 | Scope creep من Loyalty أثناء Day 13A | Deferral صريح + G9 handoff + لا model/UI/progress |

---

## 7) التقدير (مطوّر واحد، بلا انتظار المالك)

| Gate | الساعات |
|---|---:|
| G0 | 2 ✅ |
| G1 | 3.5 |
| G2 | 3 (conditional) |
| G3 | 6 |
| G4 | 8 |
| G5 | 5 |
| G6 | 7 |
| G7 | 6 |
| G8 | 5 + وقت المالك |
| G9 | 2 |
| **الإجمالي** | **≈ 47.5 س + وقت المالك** |

---

## 8) DoD (Day 13A)

- كل Gates المطلوبة مقفولة بأدلة `SOURCE/AUTOMATED/API/BROWSER` حسب النطاق.
- `prisma validate` · `tsc` · `build` · `npm test` · `verify-swagger` أخضر في الباك.
- `modules:generate` بلا diff غير مقصود.
- لا `any`/`console`/`TODO`/`@ts-ignore` في الملفات المسلّمة.
- كل حساب نقدي بـ `Decimal`، وكل Quote/Checkout يستخدمان نفس engine.
- Online Payment Product Discount وShipping Discount حقيقيان في الباك، مستقلان، ويمكن تفعيلهما معًا؛ COD بلا أي منهما.
- switching ONLINE↔COD يعيد الحساب، ولا يحتفظ بخصم أو quote غير صالح.
- quote/checkout يعيدان breakdown كاملًا ويخزنان snapshot يفسر الخصمين تاريخيًا.
- لا وعد شحن مجاني/خصم غير مفروض في الباك، ولا إعداد Dashboard غير مفروض في checkout.
- إعدادات الخصمين لها Zod/validation + AuditLog قبل/بعد.
- Snapshots/Audit/Redemption كافية لتفسير الطلب تاريخيًا.
- اختبارات COD/ONLINE product/shipping/both/disabled/switching/expiry/stale/coupon/snapshot موجودة وخضراء.
- Loyalty غير منفذ في Day 13A ومسجل كمرحلة مستقلة.
- `ar/en` + RTL/LTR سليمان في أي UI جديد.
- `PROGRESS.md` + `AGENTS.md` + `BACKEND_PROGRESS.md` متزامنين.
- `OWNER ACCEPTED` منفصل عن `PRODUCTION READY`؛ لا commit/push.

---

## 9) سجل التغيير

| Version | Date | Status | Change |
|---|---|---|---|
| 1.0 | 2026-12-09 | `PLAN WRITTEN — G0 SOURCE AUDIT EXECUTED — NO IMPLEMENTATION` | خطة Day 13A مبنية على تدقيق المصدر والمتطلبات؛ لا Gate تنفيذ مفتوحة. |
| 1.1 | 2026-12-09 | `PLAN REVISED — OWNER SCOPE CONFIRMED — LOYALTY DEFERRED — NO IMPLEMENTATION` | تثبيت Online Payment Product/Shipping Discounts كـ P0 مستقلين ويمكن معًا، COD بلا حافز. تأجيل Loyalty كمرحلة مستقلة. تحديث G1/G2/G4/G5/G6/G7/G8 واختبارات COD/ONLINE والـ snapshot والـ stale quote. لا كود أو migration. |
| 1.2 | 2026-12-09 | `G1 OPEN — CONTRACT DRAFTED — BLOCKED ON OWNER DECISIONS — NO IMPLEMENTATION` | فتح G1، إعادة تدقيق المصدر، كتابة `backend/docs/DAY13A_G1_CALCULATION_CONTRACT.md`، وتسجيل أن G1 لا يتقفل قبل Q-D13A-01/02/04..16. لا كود أو DB. |
| 1.3 | 2026-12-09 | `G1 OPEN — OWNER DECISION SHEET PREPARED — NO DECISION APPLIED` | إضافة `backend/docs/DAY13A_G1_OWNER_DECISIONS.md` بخيارات وتوصيات غير ملزمة لكل قرار مفتوح. لا كود أو DB. |
| 1.4 | 2026-12-09 | `G2 CLOSED — SCHEMA/MIGRATION APPLIED LOCALLY — AUTOMATED CHECKS PASSED — G3 NOT OPENED` | تنفيذ G2 بإذن المالك: إضافة حقول snapshot المعتمدة على `Order`، manual additive migration + rollback، تطبيقها على `om_eman` مع الحفاظ على 4 orders، `prisma generate`/`modules:generate` idempotent، PATCH lock للحقول الجديدة، واختبارات G2. لا calculation/API/UI، لا commit. التقرير: `backend/docs/DAY13A_G2_MIGRATION_REPORT.md`. |
| 1.5 | 2026-12-09 | `G3 CLOSED — FREE SHIPPING ENFORCED IN CHECKOUT — TESTS PASSED — G4 NOT OPENED` | تنفيذ G3: threshold free shipping بعد الخصومات، product-specific free shipping بكل البنود المؤهلة، breakdown + ضريبة/إجمالي، حفظ split على الطلب، وإبقاء online discounts = 0 حتى G4. 11 unit + 6 integration PASS. لا schema/migration/API/dashboard/commit. التقرير: `backend/docs/DAY13A_G3_SHIPPING_ENGINE.md`. |
| 1.6 | 2026-12-10 | `G4 CLOSED — ONLINE INCENTIVES + COUPON STACKING — TESTS PASSED — G5 NOT OPENED` | تنفيذ G4: online product/shipping discounts مستقلين عند `ONLINE_TRANSFER` فقط، COD = zero، coupon بعد product discount، free shipping precedence، min/max/dates/eligibility، وحفظ `incentiveSnapshot` + شرح الـ redemption. 14 unit + 10 integration PASS؛ full unit 199 وintegration 68 PASS. لا schema/migration/API/dashboard/quote/commit. التقرير: `backend/docs/DAY13A_G4_ONLINE_PAYMENT_INCENTIVES.md`. |
| 1.7 | 2026-12-10 | `G5 CLOSED — QUOTE/RECALCULATION API — STALE QUOTE REJECTED — TESTS PASSED — G6 NOT OPENED` | تنفيذ G5: `POST /api/store/checkout/quote` عبر نفس checkout engine، quote token موقّع HMAC وصالح 15 دقيقة، Zod strict للطلب والرد، rate limit، ومنع stale/mismatch/config-change عند checkout النهائي. 9 unit + 7 integration PASS؛ full unit 208 وintegration 75 PASS؛ `verify-swagger` وtypecheck/build PASS. لا schema/migration/UI/dashboard/commit. التقرير: `backend/docs/DAY13A_G5_CHECKOUT_QUOTE.md`. |
| 1.8 | 2026-12-10 | `G6a CLOSED — BACKEND MERCHANT SETTINGS API + MANAGED-KEY GUARDS — TESTS PASSED — G6b NOT OPENED` | تسجيل قرارات المالك Q-D13A-17..24 وتنفيذ G6a: `GET/GET/PUT /api/merchant-settings` (OWNER/ADMIN) للمفاتيح الثلاثة، Zod strict أشد من الـ readers، تحقق وجود الـ selector ids، `configVersion` من السيرفر، AuditLog ذري (module `merchant-settings`)، no-op عند التطابق، سد الـ bypass على `/system-settings` وإخفاء صفوف الـ audit عن STAFF (عبر المولّد)، وإصلاح `/store/settings` ليعلن الحد فقط لو الـ checkout يطبقه. unit 28/247 وintegration 15/87 PASS (مرتين)، `verify-swagger` 133/236، typecheck/build/db:validate PASS. لا schema/migration/UI/commit. تدقيق Coupons/Tariffs ومتابعاته في `DAY13A_G6_COMMERCE_AUDIT_FOLLOWUPS.md`، وتشخيص فشل build الفرونت (Turbopack `0xc0000142`، webpack ينجح) في `FRONTEND_BUILD_DIAGNOSIS.md`. التقرير: `backend/docs/DAY13A_G6A_MERCHANT_SETTINGS.md`. |
| 1.9 | 2026-12-10 | `G6b CLOSED — COMMERCE SETTINGS DASHBOARD UI — AUTOMATED CHECKS PASSED — BROWSER NOT TESTED — TURBOPACK BUILD FAILS (ENV) — G7 NOT OPENED` | تنفيذ G6b بعد قبول المالك لـ G6a: صفحة `/dashboard/commerce-settings` (OWNER/ADMIN) بأربع فورمات (خصم منتجات الدفع الإلكتروني، خصم الشحن، حد الشحن المجاني، شحن مجاني لمنتجات محددة)، تواريخ بتوقيت القاهرة↔UTC، pickers للأهلية، preview نصي فقط، Dialog تأكيد قبل أي تفعيل، proxy مغلق (`GET`/`GET :key`/`PUT :key` فقط) مع `parseBody` يستقبل الـ segments، وحفظ النصف الآخر من `ONLINE_PAYMENT_INCENTIVES` كما هو. tsc/lint/check PASS، vitest 14 ملف/82 PASS (مرتين)، عقد الباك↔الفرونت مثبت بسكربت مؤقت. `npm run build` (Turbopack) فشل بيئي معروف؛ webpack تشخيصي PASS. لا backend/schema/migration/dependency/commit. التقرير: `frontend/docs/DAY13A_G6B_COMMERCE_SETTINGS_UI.md`. |
| 2.0 | 2026-12-10 | `G7 IMPLEMENTATION COMPLETE — SOURCE/AUTOMATED/BROWSER-SMOKE COMPLETE — LIVE QUOTE/CART MATRIX BLOCKED — G8 NOT OPENED` | دمج G5 unified quote في checkout عبر RTK Query، lifecycle/recalc، quoteId في submission، breakdown backend-derived، stale/expired/error/retry states، عناوين ar/en وRTL/LTR. tsc PASS، 85 اختبار PASS، check PASS، Turbopack build PASS. Live cart-backed quote matrix and valid checkout/browser interaction blocked until a safe fixture/authorization is available. No backend/schema/deps/live writes/commit/push. |
| 2.1 | 2026-12-11 | `G8 FULL EXECUTION PARTIAL/BACKEND COMPLETE — LIVE API/SNAPSHOT/PROOF PASS — BROWSER CHECKOUT PARTIAL — G9 NOT OPENED` | Dedicated test DB `om_eman_g8_test_20261211t0304z`; schema + manual constraints; backend unit 247/247, G3/G4/G5 integration 23/23, full integration 87/87, typecheck/build/Swagger PASS. Live quote matrix, checkout, stale/tamper/expiry/payment proof PASS; browser route smoke desktop/mobile AR/EN PASS with horizontal overflow 0, but cart-backed interactive browser checkout remained partial due dev/HMR loading and is not counted as PASS. Cleanup removed carts/settings and preserved order/payment/redemption/AuditLog evidence. No production access, commit/push/deploy, or G9. |
| 2.2 | 2026-12-11 | `G8 BROWSER FINALIZED — HMR RESOLVED BY ISOLATED PRODUCTION TEST BUILD — EN DESKTOP/AR MOBILE CART+QUOTE+SWITCH VERIFIED — ONE EN TEST ORDER SUBMITTED — G9 NOT OPENED` | Browser used isolated Next production build on port 3005 with test backend 3999/test database. EN 1440x900: COD 164, ONLINE 142.60, POST `/store/checkout` HTTP 201, quoteId in payload, test order `ORD-2026-000010`, persisted snapshot 142.60. AR 390x844 RTL: COD 164, ONLINE 142.60, back to COD 164, overflow 0. HMR eliminated. Browser proof upload/success redirect remain separate evidence; lint defect review found 3 existing untracked G6b render-test errors and 2 existing RHF warnings. No G9, commit/push/deploy. Evidence: `frontend/docs/G8_BROWSER_EVIDENCE.md`. |
| 2.3 | 2026-12-11 | `G8 OWNER ACCEPTED — G9 REVIEW COMPLETE — OWNER REVIEW PENDING — NOT PRODUCTION READY` | سجل المالك قبول G8 مع قبول قيود browser proof upload وsuccess redirect والـ lint. اكتملت مراجعة الـ diff ومزامنة G9 والتسليم إلى Day 14؛ تفاصيل inventory/findings وscope المنفذ والمؤجل في `frontend/docs/DAY13A_G9_FINAL_REVIEW.md`. لا source/backend/schema/dependency/environment/DB تغييرات ضمن G9، ولا commit/push/deploy. |
| 2.4 | 2026-12-11 | `G9 COMPLETE — DIFF FINDINGS DOCUMENTED — OWNER REVIEW PENDING` | مراجعة كاملة للـ tracked/untracked على `Om-Eman`: 0 staged؛ 73 modified؛ 150 untracked بعد إضافة تقرير G9. توثيق 5 ملفات source/test تتجاوز 200 سطر، تصحيح سجل file-size، تدقيق كلمات `any/console/TODO/@ts-ignore`، ومزامنة handoff. لا refactor أو تغييرات تطبيقية. Production Ready غير مثبت. |

**G5 CLOSED — STORE QUOTE/RECALCULATION API IMPLEMENTED — SHARED CHECKOUT ENGINE — STALE/MISMATCH REJECTED.**

**G6a CLOSED — MERCHANT SETTINGS API (BACKEND) — MANAGED KEYS GUARDED.**

**G6b CLOSED — COMMERCE SETTINGS DASHBOARD UI (FRONTEND) — BROWSER NOT TESTED IN G6b — TURBOPACK BUILD FAILED IN G6b ENVIRONMENT RUN — G7/G8 LATER COMPLETED.** G8 is OWNER ACCEPTED; G9 review is complete pending owner review. The earlier G6b build failure and later G7/G8 build evidence are both retained. See `frontend/docs/DAY13A_G9_FINAL_REVIEW.md`; no Production Readiness claim.
