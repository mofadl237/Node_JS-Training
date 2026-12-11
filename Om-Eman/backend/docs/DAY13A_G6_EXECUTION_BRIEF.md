# Day 13A — G6 Execution Brief (Merchant Settings & Dashboard Controls)

> **الغرض:** ملف تسليم لنموذج منفّذ. مكتوب بتاريخ 2026-12-10 بعد قراءة المصدر الفعلي. **ما اتنفّذ ولا سطر كود** من G6.
> **الحالة وقت الكتابة:** `G5 CLOSED` — `G6 NOT OPENED` — لا commit. G6 لا تبدأ إلا بإذن المالك باسمها: `افتح G6`.
> **المرجع الأعلى:** `frontend/docs/DAY13A_TASKS.md` §4 → G6 (`D13A-G6-01..08`) + §3 (`Q-D13A-11`, `Q-D13A-13`) + `backend/docs/DAY13A_G1_OWNER_DECISIONS.md`.
> لو الملف ده اتعارض مع `DAY13A_TASKS.md` أو مع المالك: المرجع هو `DAY13A_TASKS.md` ثم قرار المالك. الملف ده لا يخترع قرارات؛ أي نقطة مش محسومة مكتوبة في §9 كسؤال.

> **تحديث G6b (2026-12-10):** اتنفّذت واتقفلت — `frontend/docs/DAY13A_G6B_COMMERCE_SETTINGS_UI.md`. الانحرافات عن الـ brief: المسار `/dashboard/commerce-settings` (مش `settings/commerce`) عشان الـ breadcrumb يشتغل من nav بدون pattern جديد؛ الـ pickers بتجيب نتائج بحث (id يظهر بدل الاسم للعناصر المحفوظة من جلسة سابقة)؛ الـ proxy بقى يدعم `PUT` لمسار واحد فقط.

> **تحديث 2026-12-10:** المالك وافق على التوصيات الثمانية (`Q-D13A-17..24` في `DAY13A_TASKS.md` §3) وفتح **G6a فقط**، وG6a **اتنفّذت واتقفلت** — التقرير في `DAY13A_G6A_MERCHANT_SETTINGS.md`. الباقي من الملف ده صالح لـ **G6b (فرونت)** بعد مراجعة المالك. انحرافات التنفيذ عن الـ brief (موثّقة في التقرير): اسم الـ audit module = `merchant-settings` (مش `settings`)؛ المبالغ تتخزّن decimal strings (`"10.0000"`) بما فيها `amount`؛ قراءات `/system-settings` للمفاتيح المُدارة بتتقفل لكل الأدوار (مش STAFF بس)؛ إخفاء صفوف AuditLog الخاصة بالإعدادات عن STAFF؛ أكواد الأخطاء: `VALIDATION_ERROR` لقواعد الشكل والقيمة و`SETTING_REFERENCE_NOT_FOUND` للـ ids (لا `PRODUCT_FREE_SHIPPING_REQUIRES_SELECTOR`)؛ «valid» = موجود (بلا فلترة archived/inactive).

---

## 0) نقطة التوقف (دليل)

- آخر ملف اتعدّل في Day 13A = `backend/src/services/checkout-quote.service.ts` الساعة **14:46** و`DAY13A_G5_CHECKOUT_QUOTE.md` الساعة **14:45** (2026-12-10).
- فحص `find -newermt "2026-12-10 14:47"` على `backend/{src,tests,docs,scripts,prisma}` و`frontend/{docs,components,lib,store,app,messages,hooks,interface,validation,tests}` = **صفر ملفات**. يعني G6 **ما بدأش** خالص؛ اللي وقف عند G6 هو الإذن/الرصيد، مش كود نصف مكتوب.
- الـ worktree فيه كل شغل Day 13 + 13A **غير ملتزم**. ممنوع `reset/checkout/stash/clean`. الـ commit قرار المالك.
- الأرقام المسجلة كـ baseline بعد G5 (المنفّذ يعيد قياسها قبل ما يبدأ، ما يعتمدش عليها): unit 25 ملف/208 · integration 13 ملف/75 · `verify-swagger` 131 path/233 operation · `tsc` و`build` PASS.

---

## 1) قراءة إلزامية قبل أي تعديل (بالترتيب)

1. `frontend/AGENTS.md` ثم `backend/AGENTS.md`.
2. `frontend/docs/DAY13A_TASKS.md` (G6 + القرارات + §0 القواعد).
3. `backend/docs/DAY13A_G1_CALCULATION_CONTRACT.md` §settings (سطر ~178-181) و`DAY13A_G1_OWNER_DECISIONS.md` (Q-11, Q-13, Q-16).
4. `backend/docs/DAY13A_G3_SHIPPING_ENGINE.md` §3 و`DAY13A_G4_ONLINE_PAYMENT_INCENTIVES.md` §3 (شكل الـ JSON المعتمد) و`DAY13A_G5_CHECKOUT_QUOTE.md` (الـ quote token بيتأثر بتغيير الإعدادات).
5. المصدر: `src/services/online-payment-incentives-config.service.ts` · `src/services/shipping-pricing-config.service.ts` · `src/modules/systemSetting/*` · `src/modules/store/settings/service.ts` · `src/services/payment-review-audit.service.ts` (نمط AuditLog المعتمد) · `src/modules/paymentActions/*` (نمط preserved module) · `scripts/generate-modules.ts` (سطور 31-42 و1747-1775).

---

## 2) حقائق المصدر المتحقق منها (مش افتراضات)

| # | الحقيقة | المصدر |
|---|---|---|
| F1 | مفاتيح `SystemSetting` اللي الـ engine بيقراها: `ONLINE_PAYMENT_INCENTIVES` · `FREE_SHIPPING_THRESHOLD` · `PRODUCT_FREE_SHIPPING` (+ `TAX_RATE` خارج G6). | `online-payment-incentives-config.service.ts` · `shipping-pricing-config.service.ts` · `checkout-totals.service.ts:46` |
| F2 | `SystemSetting` = `{id, key @unique, value Json, description?, createdAt, updatedAt}`. لا حقل version ولا actor. | `schema.prisma` ~1290 |
| F3 | الـ CRUD المولّد `/api/system-settings`: `GET` (list/byId) = `authenticate` فقط (**STAFF يقرأ كل الإعدادات**)؛ `POST/PATCH/DELETE` = OWNER/ADMIN، و`value: z.unknown()`، **بلا تحقق شكل ولا AuditLog**. ده معناه إن أي OWNER/ADMIN يقدر يكتب JSON غلط يخلّي الـ engine يرجع safe-zero بصمت، أو يمسح المفتاح، بدون أثر في التدقيق. | `systemSetting/router.ts` · `validation.ts` · `service.ts` |
| F4 | parser الحوافز **متساهل بالتصميم** (invalid ⇒ zero benefit): يقبل `FIXED` كاسم بديل لـ `FIXED_AMOUNT`، يقبل number أو string للقيم، `value` ≥ 0، النسبة ≤ 100، `startsAt < endsAt` لو الاتنين موجودين، الأرقام السالبة = INVALID، `enabled` لازم `true` بالضبط. الكاتب الجديد لازم يكون **أشد** من الـ parser ويطلع JSON canonical يقراه الـ parser كـ `OK`. | `online-payment-incentives-config.service.ts` |
| F5 | `PRODUCT_FREE_SHIPPING` بدون ولا include selector (حتى لو `enabled:true`) = **لا فائدة صامتة**. لازم الكاتب يرفضه. | `shipping-pricing-config.service.ts` `parseProductFreeShipping` |
| F6 | `FREE_SHIPPING_THRESHOLD`: الـ engine يقبل `amount` number أو string ويحترم `enabled:false`. **لكن** الـ storefront العام `GET /store/settings` (`readAmount`) **بيتجاهل `enabled` ويشترط `typeof amount === "number"`**. يعني `{enabled:false, amount:250}` الـ engine مش بيطبقه والـ storefront بيعلنه كـ `freeShippingThreshold` ⇒ **وعد كاذب** (يخالف Q-D12-9 وR-D13A-03). | `store/settings/service.ts` `readAmount` |
| F7 | `configVersion` لـ `ONLINE_PAYMENT_INCENTIVES` بيتقرا من `configVersion`/`version` في الـ JSON، وإلا من `updatedAt`. إعدادات الشحن المجاني **مش** داخلة في الـ version، لكن quote token بيربطها بـ fingerprint منفصل (G5) فالـ staleness مغطّى. | G4 §3 · G5 doc |
| F8 | نمط AuditLog المعتمد: `tx.auditLog.create({ actorEmployeeId, action, module, entityType, entityId, result:"SUCCESS", reason, oldValues, newValues, ipAddress, userAgent })` **داخل نفس الـ transaction**. `IAuthRequest.employee.id` + `req.ip` + `req.get("user-agent")`. | `payment-review-audit.service.ts` · `paymentActions/controller.ts` |
| F9 | نمط الـ preserved module: مجلد في `PRESERVED_MODULE_FOLDERS` (generate-modules.ts:31) + import/`router.use` يتولّدوا في `src/modules/index.ts` من سطور 1760-1773 في المولّد. أي مجلد جديد لازم يتسجّل في **المولّد نفسه** وإلا `modules:generate` يمسحه. | `generate-modules.ts` |
| F10 | `Coupon`/`Promotion`/`ShippingTariff`/`ShippingCarrier` عندهم CRUD مولّد، write = OWNER/ADMIN، و**مفيش أي `auditLog.create` فيهم** (الاستخدامات الوحيدة: productImage + services/*). | grep `auditLog.create` |
| F11 | الفرونت: **مفيش** أي صفحة/nav/proxy-route/Zod/`dashboardApi` endpoint لـ settings أو coupons أو tariffs. الـ proxy قائمة مغلقة (`lib/server/admin/routeTable.ts` ← auth/product/package/catalog/image/upload فقط). nav: `components/Dashboard/data/dashboardNavLinks.ts`. | frontend source |
| F12 | `npm run build` للفرونت فاشل متكرر بـ `0xc0000142` (D12-F3). يتسجّل بصدق ولا يُفترض أخضر. | `DAY13_TASKS.md` §0 |

---

## 3) النطاق المقترح — مقسّم داخليًا (زي ما §5 في الخطة سمحت لـ G3/G4)

**أنا بوصي بتنفيذ G6 على مرحلتين، كل واحدة تنتهي بـ STOP ومراجعة:**

- **G6a — Backend فقط:** `D13A-G6-01, 02, 03, 07` + الجزء الباك من `06` و`08`.
- **G6b — Frontend فقط:** `D13A-G6-05, 06` + `08` (lint/check/tsc/vitest/build).
- `D13A-G6-04` (Coupons/Promotions/ShippingTariff) = **تقرير تدقيق فقط** في G6a، والواجهة تنتظر قرار §9-Q4.

> لو المالك فضّل Gate واحدة كاملة: نفس الترتيب (G6a ثم G6b) بدون STOP بينهم، وSTOP واحد في الآخر. ما تخلطش الباك والفرونت في نفس الخطوة.

---

## 4) G6a — Backend

### 4.1 الملفات المقترحة (يعرضها المنفّذ على المالك قبل الكتابة، ومفيش كود قبل الموافقة)

| ملف | مسؤولية واحدة |
|---|---|
| `src/modules/merchantSettings/router.ts` | wiring: `authenticate` ← `authorize(OWNER, ADMIN)` ← `validateParams/validateBody` |
| `src/modules/merchantSettings/controller.ts` | رفيع: يستخرج actor ويستدعي الـ service (على نمط `PaymentActionsController`) |
| `src/modules/merchantSettings/validation.ts` | Zod strict لكل مفتاح + `keyParam` enum بالمفاتيح المُدارة فقط |
| `src/services/merchant-settings.service.ts` | `listMerchantSettings` · `getMerchantSetting(key)` · `upsertMerchantSetting(key, value, actor, reason?)` في transaction واحدة |
| `src/services/merchant-settings-audit.service.ts` | `writeMerchantSettingAudit(tx, event)` (نفس شكل `payment-review-audit.service.ts`) |
| `src/services/merchant-settings-state.service.ts` | يحوّل الصف الخام لـ `{key, value, status, enforcement, configVersion, updatedAt}` باستخدام الـ parsers الموجودة (لا parser موازي) |
| تعديل `scripts/generate-modules.ts` | إضافة `merchantSettings` لـ `PRESERVED_MODULE_FOLDERS` + سطر import/`router.use` + (انظر 4.4) حارس المفاتيح المُدارة |
| تعديل `src/config/swagger.ts` | مسارات + schemas الجديدة (يدوي زي `/payments/{id}/confirm`) |
| تعديل `src/modules/store/settings/service.ts` | إصلاح F6 فقط |
| `docs/DAY13A_G6_MERCHANT_SETTINGS.md` | تقرير الـ Gate (بعد التنفيذ) |

كل ملف ≤200 سطر. لا `any`/`console`/`TODO`/`@ts-ignore`. كل المبالغ `Prisma.Decimal` أو decimal strings، ممنوع float.

### 4.2 الـ API (مسارات مقترحة — تتأكد من عدم التعارض مع `/system-settings`)

| Method | Path | الصلاحية | الوظيفة |
|---|---|---|---|
| GET | `/api/merchant-settings` | OWNER, ADMIN | حالة المفاتيح المُدارة الثلاثة (حتى لو مفقودة: `status: "MISSING"`) |
| GET | `/api/merchant-settings/:key` | OWNER, ADMIN | مفتاح واحد |
| PUT | `/api/merchant-settings/:key` | OWNER, ADMIN | upsert-by-key، body `.strict()`: `{ value, reason? }` |

- `:key` ∈ `ONLINE_PAYMENT_INCENTIVES | FREE_SHIPPING_THRESHOLD | PRODUCT_FREE_SHIPPING` فقط؛ غيره ⇒ 400.
- STAFF ⇒ 403 `FORBIDDEN` (اختبار wiring ثابت، لأن مفيش `supertest` في المشروع — نفس طريقة G2 في Day 13).
- الرد: envelope المعتاد `ApiResponse.ok(...)`، والمبالغ decimal strings.
- `enforcement`: كل مفتاح من الثلاثة = `ENFORCED_IN_CHECKOUT` (لأن الـ engine بيقراه فعلًا). أي مفتاح مستقبلي بلا consumer = `DISPLAY_ONLY` ولا يظهر في القائمة (G6-06).

### 4.3 شكل الـ value (canonical — يطابق G3/G4 بالحرف، ولا حقل جديد)

**`ONLINE_PAYMENT_INCENTIVES`**
```
{ configVersion?: string (server-generated, انظر Q5),
  product?:  { enabled, type: PERCENTAGE|FIXED_AMOUNT, value, minOrderSubtotal?, maxDiscountAmount?, startsAt?, endsAt?,
               productIds[], productPackageIds[], categoryIds[], subcategoryIds[],
               excludeProductIds[], excludeProductPackageIds[], excludeCategoryIds[], excludeSubcategoryIds[] },
  shipping?: { نفس الحقول } }
```
**`FREE_SHIPPING_THRESHOLD`** = `{ enabled, amount }` · **`PRODUCT_FREE_SHIPPING`** = `{ enabled, <8 selector arrays> }`.

### 4.4 قواعد التحقق (Zod strict — أشد من الـ parser)

1. `.strict()` على كل object؛ أي حقل مجهول ⇒ 400.
2. `enabled`: boolean إلزامي لكل incentive/threshold/product-free-shipping (ما فيش default).
3. `type`: `PERCENTAGE` أو `FIXED_AMOUNT` فقط (الـ alias `FIXED` يُقبل بس في القراءة؛ الكاتب يخزّن canonical).
4. `value`: decimal ≥ 0، و`PERCENTAGE` ≤ 100، حد أقصى 4 خانات عشرية، **ويتخزّن كـ JSON number أو decimal string بشكل ثابت** (انظر F6 للـ threshold: `amount` يتخزّن **number** عشان `readAmount` في الـ storefront يقراه).
5. `minOrderSubtotal`/`maxDiscountAmount`: اختياريين، ≥ 0.
6. `startsAt`/`endsAt`: ISO-8601 UTC بـ `Z`، اختياريين (open-ended)، و`startsAt < endsAt` لو الاتنين موجودين (Q-D13A-16).
7. `shipping` incentive: لو فيه selectors ⇒ ينطبق فقط لو كل عناصر السلة مؤهلة (سلوك الـ engine الحالي، يتوثق في الـ UI).
8. `PRODUCT_FREE_SHIPPING` مع `enabled:true` ⇒ لازم ≥1 include selector (F5)، وإلا 400 `PRODUCT_FREE_SHIPPING_REQUIRES_SELECTOR`.
9. **IDs الـ selectors لازم تتحقق وجودها** (Product/ProductPackage/Category/Subcategory) داخل الـ transaction؛ ID غير موجود ⇒ 400 `SETTING_REFERENCE_NOT_FOUND` (وإلا الكاتب بيسمح بنشر benefit بيتحول لـ no-op بصمت — ضد G6-03). *(إضافة مبررة؛ تتأكد من المالك في Q3.)*
10. **Round-trip إلزامي:** كل قيمة تعدّي الـ Zod لازم `parseOnlinePaymentIncentivesConfig`/`parseShippingPricingConfig` يرجعها `status: "OK"` (أو `DISABLED` لو `enabled:false`) — يتختبر بـ unit test، ولا يتكرر منطق الـ parser.
11. مفيش default مخترع: ممنوع يتولّد `value` أو `amount` أو تاريخ لو الـ body ما فيهوش.

### 4.5 الـ Transaction والـ Audit (G6-01, G6-07)

داخل `prisma.$transaction`:
1. اقرأ الصف القديم بالـ key (أو null).
2. حوّل القيمة الجديدة لـ canonical؛ لو **متطابقة** مع الحالية ⇒ رجّع 200 `changed:false` **بدون** write ولا audit ولا version bump (نفس مبدأ «لا duplicate audit» في payment confirm).
3. `upsert` على `key` (للـ `ONLINE_PAYMENT_INCENTIVES`: يكتب `configVersion` جديد من السيرفر).
4. `auditLog.create` في **نفس الـ tx**: `action` = `MERCHANT_SETTING_CREATED | MERCHANT_SETTING_UPDATED`، `module: "settings"`، `entityType: "SystemSetting"`، `entityId` = id الصف، `reason`، `oldValues` = القيمة القديمة (أو null)، `newValues` = الجديدة، + `actorEmployeeId`/`ipAddress`/`userAgent`.
5. فشل الـ audit ⇒ rollback كامل (اختبار صريح، مثل rollback-on-history-failure في G2/Day 13).
6. الوقت يتسجل `createdAt` بتاع AuditLog (UTC). العرض Africa/Cairo مسؤولية الفرونت.

### 4.6 سد الـ bypass (F3) — **يحتاج قرارك Q1/Q2 قبل التنفيذ**

الـ CRUD المولّد `/system-settings` يقدر يكتب نفس المفاتيح بدون تحقق/audit، فبدون سد G6-01 («رفض القيم الغلط … AuditLog لأي تغيير») بيبقى ناقص.
- **المقترح:** في المولّد (مش يدوي في الملف الناتج، عشان `modules:generate` يفضل idempotent) إضافة قائمة `managedSettingKeys` بحيث `POST/PATCH/DELETE` على صف مفتاحه ضمن الثلاثة ⇒ 409 `SETTING_KEY_MANAGED` مع توجيه لـ `/merchant-settings`. المنفّذ يقرأ آلية `updateLockedFields` (generate-modules.ts:355) كمرجع لشكل الإضافة.
- باقي المفاتيح (`TAX_RATE`, `STORE_CONTACT`, `STORE_SOCIAL`…) تفضل زي ما هي (خارج G6).
- قراءة STAFF للإعدادات (O-3 المفتوح من Day 13): **قرار مالك** (Q2). لو اتقرر تقييدها، تنفّذ كـ OWNER/ADMIN-only على `GET /system-settings*` للمفاتيح المُدارة فقط.

### 4.7 إصلاح F6 (وعد كاذب) — صغير ومحدد

`readAmount` في `store/settings/service.ts`: يرجع `null` لو `enabled === false`، ويقبل `amount` number أو decimal string (نفس منطق الـ engine). **ما يتغيرش شكل الرد العام** (`freeShippingThreshold: string | null`). يتضاف unit test. ده تغيير مطلوب لـ G6-06 («مفروض مقابل display only») وG6-03.

### 4.8 D13A-G6-04 — تدقيق Coupon / Promotion / ShippingTariff (تقرير فقط في G6a)

اقرأ `coupon.service.ts` و`shipping.service.ts` (`resolveShippingTariff`) واكتب في تقرير G6 جدولًا: الحقول اللي checkout **بيستهلكها فعلًا** ↔ تحقق الـ Zod الحالي في `coupon/validation.ts`/`promotion/validation.ts`/`shippingTariff/validation.ts` ↔ فجوات (مثلاً: نسبة > 100، `endsAt <= startsAt`، تعرفة بمنطقة مكررة، سعر سالب). **بلا تعديل** على الـ modules دي ولا إضافة audit لها في G6a؛ الإضافة تتحدد في Q4. لا تخترع قاعدة غير موجودة في `coupon.service.ts`.

### 4.9 الاختبارات (G6-07/08)

- **Unit:** مصفوفة Zod لكل مفتاح (valid/invalid لكل قاعدة في 4.4)؛ round-trip مع الـ parsers؛ `STAFF` ⇒ 403 (wiring ثابت)؛ المفتاح غير المُدار ⇒ 400؛ سلوك الـ no-op المتطابق؛ F6؛ حارس `SETTING_KEY_MANAGED`؛ شكل Swagger.
- **Integration (self-skip لو مفيش DB، على DB اختبار فقط):** create ثم update ⇒ صفين audit بـ old/new صحيحين؛ rollback لما الـ audit يفشل؛ كتابة غلط ⇒ لا تغيير ولا audit؛ كتابتين متزامنتين لنفس المفتاح ⇒ كلاهما audited والأخيرة هي النهائية بلا صف مكرر؛ بعد الكتابة `loadOnlinePaymentIncentivesConfig` يرجع `OK`؛ بعد تغيير الإعداد quote قديم + checkout بـ `quoteId` ⇒ `QUOTE_STALE` (النمط موجود في `day13a-checkout-quote.test.ts`).
- لا تعديل في صيغ الحساب (`checkout-totals`, `online-payment-incentives`, `shipping-pricing`). لو اختبار G3/G4/G5 اتكسر ⇒ وقّف واكتب السبب، ما تعدّلش الاختبار.

### 4.10 أوامر الفحص (كل أمر لوحده، نتيجة حقيقية، بلا افتراض)

`npm run db:validate` (لازم صفر تغيير schema) · `npm run typecheck` · `npm run modules:generate` **مرتين** (نفس الـ hash؛ الفرق المسموح = `merchantSettings` + الحارس فقط) · `npx tsx scripts/verify-swagger.ts` · `npx vitest run` (unit ثم integration، مرتين) · `npm run build`. أي timeout يتسجل «timeout» مش «fail» ولا «pass».

### 4.11 الوثائق في نهاية G6a

`backend/docs/DAY13A_G6_MERCHANT_SETTINGS.md` · سطر في `backend/docs/BACKEND_PROGRESS.md` · نسخة 1.8 في سجل تغيير `DAY13A_TASKS.md` + حالة الرأس. الحالة الصحيحة: `G6a CLOSED — BACKEND SETTINGS API — NO UI — NO COMMIT — G7 NOT OPENED`.

---

## 5) G6b — Frontend (بعد قبول G6a)

> قواعد `frontend/AGENTS.md`: ملف ≤200 سطر (يفضّل 150)، مسؤولية واحدة، `I`/`T` prefixes، Zod لأي payload، loading/error/empty/success، كل نص من `messages/ar.json` + `en.json` بنفس المفاتيح بالظبط، RTL-safe (`ms-*/me-*`)، `@/i18n/navigation`، لا `any`. الألوان tokens فقط، والحركة بالـ wrappers الموجودة (`FadeIn`, `Shake`, `CountUp`, `animate-fade-up`) و`motion-reduce`. **لا keyframes ولا ألوان ولا تصميم جديد**: المالك قرر إن الشكل والحركة نقررهم سوا بعد البنية (frontend/AGENTS.md آخر قسم) — G6b وظيفية فقط.

| طبقة | ملفات (مقترحة) |
|---|---|
| Interfaces | `interface/adminMerchantSettings.ts` + تصدير في `interface/index.ts` |
| Validation | `validation/adminMerchantSettings*.ts` (ملف لكل مفتاح + ids + قراءة الرد) — مرآة للـ Zod في الباك، **مش مرجع نهائي** |
| Proxy | `lib/server/admin/routes/merchantSettingsRoutes.ts` + تسجيله في `routeTable.ts` (GET list/GET key/PUT key فقط، قائمة مغلقة، parseBody بـ Zod) + تحديث `tests/adminProxyRoutes.test.ts` |
| Data | `store/dashboardMerchantSettingsEndpoints.ts` + tag جديد في `ADMIN_API_TAG_TYPES` + هوكس في `hooks/` |
| Route | `app/[locale]/(Dashboard)/dashboard/(protected)/settings/commerce/{page,loading,metadata}.ts(x)` + بند nav في `dashboardNavLinks.ts` بـ `roles: ["OWNER","ADMIN"]` وتحديث اختبار breadcrumb |
| UI | `components/Dashboard/Settings/…`: نموذج لكل مفتاح (ProductIncentive, ShippingIncentive, FreeShippingThreshold, ProductFreeShipping)، `EligibilityFields`، `DateWindowFields`، `EnforcementBadge`، `ConfigStatusBanner` (MISSING/INVALID/DISABLED/OK)، تأكيد التفعيل بـ `Dialog` (مش `window.confirm` — عيب D12-F4 ما يتكررش) |

قواعد سلوك:
- يعرض فقط الخيارات اللي الباك يفرضها؛ أي حقل بلا consumer ⇒ مش موجود أو disabled بعلامة «غير مفروض».
- التواريخ: تتعرض Africa/Cairo وتتخزن/تتبعت UTC بـ `Z` (Q-D13A-16) + اختبار تحويل (بما فيه حد الصيف/الشتاء).
- عند الحفظ: toast + invalidate tag + عرض `configVersion`/آخر تعديل؛ عند 400 يعرض أخطاء الحقول المترجمة حسب `code`.
- صفر قيم افتراضية معروضة كأنها حقيقية (placeholder فقط، مش `defaultValue` بقيمة أعمال).
- اختيار الـ selectors: يعيد استخدام قراءات الكتالوج الموجودة (`adminProduct*`, `adminCategory*`, packages) — ما يبنيش fetch جديد لو الموجود يكفي.
- الاختبارات: Vitest للـ schemas + الـ proxy allowlist + تحويل التواريخ؛ وفحوص `npm run lint` · `npm run check` · `npx tsc --noEmit` · `npx vitest run` · `npm run build` (يتسجّل فشل D12-F3 كما هو لو اتكرر، ما يتصلحش بتعديل config بدون إذن).
- **لا إثبات بصري/متصفح** يتدّعى؛ كل شاشة جديدة = `BROWSER: NOT TESTED` لحد G8/المراجعة مع المالك.

---

## 6) ممنوعات G6 (لا تتجاوزها)

- أي تغيير في `schema.prisma` أو migration أو dependency أو `.env*` أو credentials أو DB غير الاختبار أو تاريخ git. ⇒ لو احتجته: وقّف واسأل.
- تغيير صيغ الحساب أو ترتيبها أو الـ rounding أو الـ tax policy أو `TAX_RATE`.
- UI الـ checkout / استدعاء `/store/checkout/quote` من الفرونت (= G7).
- كتابة حية أو إثبات حي (= G8)، Loyalty، Carrier/ETA، Referrals.
- خصم/شحن مجاني/نسبة افتراضية مخترعة.
- تعديل يدوي في الملفات المولّدة بدون المرور بالمولّد.
- commit/push.

---

## 7) Definition of Done (G6 كاملة)

1. المالك يضبط حافز المنتج وحافز الشحن **منفصلين** (enable/نوع/قيمة/أهلية/تواريخ) + حد الشحن المجاني + شحن المنتج المجاني، من الباك والداشبورد.
2. أي قيمة غلط ⇒ 400 بكود ثابت، بلا تغيير ولا audit.
3. كل تغيير ⇒ صف `AuditLog` واحد بـ actor/time/old/new/reason داخل نفس الـ transaction؛ المتطابق ⇒ لا audit.
4. صفر طريق لكتابة المفاتيح المُدارة بدون تحقق/audit (الـ bypass مسدود).
5. الـ storefront ما بيعلنش حاجة الـ engine مش بيطبّقها (F6 مصلّح + test).
6. `verify-swagger` أخضر، `modules:generate` idempotent، كل اختبارات G3/G4/G5 الموجودة لسه خضرا.
7. الفرونت: صفحة واحدة لـ OWNER/ADMIN، STAFF مش بيشوفها ولا الـ proxy بيسمح له، كل الحالات الأربع، ar/en متطابقين، `check` أخضر.
8. تقرير G6 + `BACKEND_PROGRESS.md` + `DAY13A_TASKS.md` + `frontend/docs/PROGRESS.md` + جدول الـ proxy في `frontend/AGENTS.md` متزامنين.
9. آخر سطر: **`⛔ STOP — G6 CLOSED. AWAITING EXPLICIT OWNER APPROVAL BEFORE G7.`** (و`⛔ STOP — G6a` بعد الباك لو اتقسّمت).

---

## 8) شكل تقرير المنفّذ (لكل مرحلة)

الملفات اللي اتغيرت (مسار + مسؤولية) · نتيجة كل أمر فحص منفردًا (PASS/FAIL/TIMEOUT + العدد) · أي انحراف عن الخطة وسببه · الفئات: `SOURCE/AUTOMATED/API/BROWSER` كل واحدة PASS أو NOT RUN · المتبقي · سؤال للمالك لو فيه.

---

## 9) أسئلة للمالك قبل الفتح (مقترحات مش قرارات — الأرقام Q-D13A-17+ مسودة)

| # | السؤال | توصيتي |
|---|---|---|
| Q1 | سد bypass `/system-settings` للمفاتيح المُدارة (409 `SETTING_KEY_MANAGED`) عبر المولّد؟ | **نعم** — بدونه G6-01 ناقص |
| Q2 | قراءة STAFF للإعدادات المُدارة (O-3 المفتوح): تتقيّد OWNER/ADMIN؟ | **نعم** للمفاتيح المُدارة فقط |
| Q3 | التحقق من وجود IDs في الـ selectors قبل الحفظ؟ | **نعم** (يمنع no-op صامت) |
| Q4 | Coupons/Promotions/ShippingTariffs: تقرير تدقيق فقط في G6، ولا واجهة + audit كاملين؟ (`DAY13A_TASKS` Q-13 بيقول «full dashboard UI»، وورقة القرارات بتقول «لكلا الحافزين» فقط — تعارض لازم تحسمه) | تقرير + audit-gap في G6، والواجهة Gate منفصلة |
| Q5 | `configVersion` يتولّد من السيرفر (timestamp) ولا المالك يكتبه؟ | **السيرفر** (يمنع تكرار/نسيان) |
| Q6 | «Preview» (في ورقة القرارات): ملخّص نصي لأثر الإعداد (نوع/قيمة/تواريخ بتوقيت القاهرة/مفروض أو لا) بدون حساب مبالغ؟ لأن حساب أرقام حقيقية محتاج engine بإعداد draft = مسار حساب موازٍ (R-D13A-02). | ملخّص نصي فقط، والأرقام الحقيقية في G8 عبر quote |
| Q7 | `value = 0` لحافز `enabled:true`: يترفض؟ (الـ parser يقبله لكنه بلا أثر) | **يترفض** (لا نشر benefit فاضي) |
| Q8 | تنفيذ G6 كمرحلتين G6a/G6b بـ STOP بينهم؟ | **نعم** |

---

## 10) برومبت جاهز للمنفّذ (انسخه كما هو بعد ما المالك يوافق)

```
أنت تنفّذ Day 13A / G6 على مشروع Om-Eman. اقرأ أولًا: Om-Eman/backend/docs/DAY13A_G6_EXECUTION_BRIEF.md كاملًا ثم frontend/AGENTS.md وbackend/AGENTS.md وfrontend/docs/DAY13A_TASKS.md (G6).
- ابدأ من G6 فقط؛ G1..G5 مقفولة، ممنوع إعادة فتحها أو تعديل صيغ الحساب.
- نفّذ المرحلة المطلوبة فقط: [G6a | G6b]. قبل أي كتابة: اعرض قايمة الملفات ومسؤولية كل واحد وانتظر موافقتي.
- أجوبة المالك على §9: [املأها].
- لا schema/migration/deps/.env/commit/push. لا خلط باك وفرونت. لا تخترع قيم أعمال.
- أعد قياس baseline قبل ما تبدأ، وشغّل كل فحص لوحده وسجّل النتيجة الحقيقية (PASS/FAIL/TIMEOUT).
- اختم بالتقرير حسب §8 وبسطر ⛔ STOP.
```
