# حالة Backend المتجر (BACKEND_PROGRESS)

> آخر تحديث: 2026-12-03. يلخص تنفيذ `docs/STORE_BACKEND_TASKS.md` (B1–B16)
> وما تبقى، وما مطلوب من صاحب المتجر شخصيًا.

## 🗄️ مزامنة قاعدة البيانات (2026-11-16)

قاعدة `om_eman` (PostgreSQL 17 في حاوية `postgres-db`) أصبحت متزامنة مع
`prisma/schema.prisma` بالكامل. **الأسلوب: `npx prisma db push`** — المشروع
لا يستخدم Prisma Migrate (لا يوجد مجلد `prisma/migrations`)، ولم يُنشأ أي
migration. تم أيضًا تطبيق `prisma/mvp/manual_constraints.sql` (مرتين —
idempotent). النتيجة المتحقق منها بالاستعلام المباشر:

| الكائن | العدد | ملاحظات |
| --- | --- | --- |
| Tables | 41 | = عدد الـ models بالضبط |
| Enums | 27 | |
| Foreign Keys | 61 | |
| Indexes (إجمالي) | 175 | 166 من Prisma + 5 trigram يدوية + 4 partial unique |
| CHECK constraints يدوية | 20 | كلها بأسمائها من `manual_constraints.sql` |
| Partial unique indexes | 4 | Invoice ISSUED، CustomerAddress default، Cart ACTIVE، ProductImage primary |
| Triggers | 5 | append-only ×3، bundle single package، no nested bundles |
| Views تقارير | 12 | `report_*` + `customer_order_stats_drift` + `cod_awaiting_settlement` + `bundle_pricing` |
| Extensions | 2 | `pg_trgm` + `unaccent` |

- Drift check بـ `prisma migrate diff --exit-code`: الاختلاف الوحيد هو فهارس
  trigram اليدوية الخمسة (Prisma لا يمثلها في الـ schema) — **لا drift فعلي**.
- `prisma validate` ✅ · `prisma generate` ✅ · `db pull --print` = 41 model / 27 enum مطابقة ✅
- دوال `search_products` / `suggest_similar` و`normalize_arabic` تعمل (smoke test).
- Backup قبل الـ push: `backups/om_eman_pre_push_20261116_200246.dump` (كانت القاعدة فارغة).
- Dry-run أُجري على قاعدة مؤقتة `om_eman_push_preview` ثم حُذفت — نجح بلا أي تحذير فقد بيانات.


## ✅ المنجز (الكود جاهز ومفحوص)

| المهمة | الحالة |
| --- | --- |
| B2 قائمة المنتجات + بطاقة `IStoreProductCard` (SQL واحد + lateral joins، فلاتر وترتيب وصفحات) | ✅ `src/modules/store/products/` |
| B3 تفاصيل منتج بالـ slug (صور، عبوات، `pricePer100g`، مكونات الباندل، منتجات مشابهة) | ✅ |
| B4 منتجات مشابهة (نفس القسم، 8 عناصر) | ✅ |
| B5 إعدادات عامة `GET /settings` (TAX_RATE / FREE_SHIPPING_THRESHOLD / STORE_CONTACT / STORE_SOCIAL — القيمة المفقودة = null بلا اختراع) | ✅ `store/settings/` |
| B6 شجرة أقسام مع عدّاد منتجات `GET /categories` | ✅ `store/categories/` |
| B7 محتوى: بانرز/FAQ/صفحات ثابتة `GET /banners` `GET /faqs` `GET /pages/:slug` | ✅ `store/content/` |
| B8 خريطة SEO `GET /sitemap` | ✅ `store/sitemap/` |
| B9 مناطق وعرض سعر الشحن `GET /shipping/areas` `GET /shipping/quote` | ✅ `store/shipping/` + `services/shipping.service.ts` |
| B10 Guest checkout كامل: `paymentMethod (COD / ONLINE_TRANSFER)` إجباري، كوبون، شحن، ضريبة، سناپشوتس، صف دفع PENDING، إجماليات سترينغ ديسيمال | ✅ `services/guest-checkout.service.ts` + `checkout-items/totals/contracts` |
| B10.3 إثبات التحويل `POST /payments/proof` (تحديث صف PENDING، رفض COD/المؤكد، رفع جديد بعد الرفض) | ✅ `store/payments/` |
| B11 كوبونات: `POST /coupons/validate` بلا كتابة + rate limit | ✅ `store/coupons/` + `services/coupon.service.ts` (قاعدة واحدة مشتركة بين الكوبونات والـ checkout) |
| B12 سلة مُثراة (بيانات المنتج/الصورة/الحجم/التوفر + itemsCount) | ✅ `store/cart/` |
| B13 بحث عربي مُثرى: نتائج = بطاقات + matchTier/score/matchedTerm، وصفر نتائج → اقتراحات من `suggest_similar`، وتسجيل `SearchLog` | ✅ `store/search/` |
| 6.2 رفع صور Cloudinary مباشر: `POST /uploads/sign` (موظف) و`POST /uploads/sign-proof` (عام بـ tracking token، 10/ساعة) | ✅ `modules/uploads/` |
| قاعدة Cloudinary URL في المولّد: `ProductImage.url`, `Category/Subcategory.imageUrl`, `Banner.imageUrl/mobileImageUrl`, `Payment.proofImageUrl` | ✅ `scripts/generate-modules.ts` + إعادة توليد |
| توثيق Swagger لكل endpoints المتجر والرفع | ✅ `src/config/swagger-store.ts` (116 paths, 168 schemas) |
| سكربت Seed الأساسي (OWNER + تسلسلات مستندات + إعدادات من `seed.config.json`) | ✅ `scripts/seed-base.ts` + `npm run db:seed` + `seed.config.example.json` |
| اختبارات integration موسعة (COD/ONLINE_TRANSFER، صف الدفع PENDING، رفض خارج المخزون، رفض منطقة بلا تعرفة، رفض sign-proof) | ✅ `tests/integration/checkout-claim.test.ts` |

الفحص النهائي: `npx tsc --noEmit` ✅ | `npm run build` ✅ | `npm test` ✅ (10 unit تمر، integration تعمل skip بدون قاعدة)

## ⏳ متبقي (يحتاج قاعدة البيانات تشتغل)

1. ~~تشغيل قاعدة البيانات~~ — تم (حاوية `postgres-db` تعمل، PostgreSQL 17).
2. ~~`npx prisma migrate dev --name init` (B1)~~ — تم بدلًا منه بـ `npx prisma db push` (لا migrations في المشروع). لو أُريد Migrate لاحقًا: `npx prisma migrate dev --name init` على قاعدة نظيفة ثم baseline.
3. ~~`npx prisma db execute --file prisma/mvp/manual_constraints.sql`~~ — تم (idempotent، نفّذ مرتين بنجاح).
4. `cp seed.config.example.json seed.config.json` ثم تعبئة القيم الحقيقية ثم `npm run db:seed`.
5. تشغيل الاختبارات Integration كاملة بدون skip + تجربة curl سريعة للـ endpoints.
6. إعداد Cloudinary الفعلي (حساب + تعبئة `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET` في `.env`).

## ☁️ Cloudinary (مراجعة 2026-11-16)

- `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET` تُقرأ من env فقط (`src/config/env.ts`) — لا أي قيمة hardcoded في الكود، والـ Secret لا يظهر في أي log أو API response.
- سكربت تحقق جاهز: `npx tsx scripts/verify-cloudinary.ts` (لا يطبع الـ Secret) — يوقّع لكل الـ folders، يقارن التوقيع بإعادة حساب SHA-1 مستقلة، يرفع فعليًا ويحذف، يجرّب توقيعًا مرفوضًا ورفض صيغة نصية، ويختبر رفض `signProof` لطلب مجهول.
- ⚠️ **مفتوح على المالك:** `CLOUDINARY_CLOUD_NAME` في `.env` قيمته `omEman` — غير موجود في Cloudinary (جرّبنا `om-eman` أيضًا). انسخ الاسم حرفيًا من لوحة Cloudinary (حقل Cloud name) ثم أعد تشغيل السكربت — أجزاء الاختبار المعتمدة على رفع فعلي تنتظر هذه القيمة (8/9 نجحوا).

## 🌱 Seed الديمو (للتطوير فقط — 2026-11-16)

- `npm run db:seed:demo` يبني بيانات تجريبية للعمل عليها: 3 أقسام/4 أقسام فرعية/10 منتجات (منهم سلة bundle واحدة) + 11 عبوة `DEMO-*` + بانر + 3 FAQ + صفحتان ثابتتان + ناقل شحن تجريبي بـ 4 تعرفات + مرادفات بحث + عرض خصم 10% على الأعشاب مع كوبون `DEMO10`. صور الصور من picsum.photos (placeholders).
- `npm run db:seed:demo -- --clean` يحذف بيانات الديمو فقط. السكربت idempotent، يرفض العمل في `NODE_ENV=production`، ولا يلمس Employee/SystemSetting/طلبات/عملاء (الإنتاج يبقى بـ `npm run db:seed` الحقيقي).
- الـ seed احترم كل الـ CHECKs والـ triggers (bundle عبوة واحدة، ممنوع bundle داخل bundle، `compareAtPrice > sellingPrice`، scope العرض، `endsAt >= startsAt`).

## 🧪 حالة الاختبارات (2026-11-16)

`npm test` = **24/24 ✅** على قاعدة حقيقية (integration بقتل تشتغل بدل skip). قبل ذلك كانت اختبارات integration لم تُشغَّل فعليًا أبدًا، وظهرت أخطاء مكتوبة على الـ schema القديم:

| الإصلاح | المكان | النوع |
| --- | --- | --- |
| `nameAr/nameEn` → `name` + إضافة `code` إلزامي في إنشاء ناقل الاختبار | `tests/integration/checkout-claim.test.ts` | إصلاح setup كتب على full-schema |
| حذف الـ payments قبل الـ orders (Restrict) + حذف الـ packages قبل المنتجات (Restrict) + تعطيل مؤقت لتريغر append-only داخل transaction التنظيف فقط | نفس الملف (afterAll) | إصلاح تنظيف |
| عميل واحد بدل عميلين بنفس الهاتف (unique) | اختبار `rejects phone-based claim` | إصلاح بيانات اختبار |
| السلة المصدر تترقى ACTIVE لو الـ target مفيهوش سلة (سلوك `mergeCartsInTransaction` المصمم) | اختبار `merges a duplicate account` | تصحيح توقع |
| الإحصائيات تعدّ الطلبات المسلمة فقط — ثاني طلب لم يُسلَّم | اختبار الإحصائيات بعد الدمج | تصحيح توقع |
| `timeout + maxWait: 30s` لـ 50 transaction متزامنة على نفس صف التسلسل | `tests/integration/document-number.test.ts` | إصلاح توقيت |
| إجماليات checkout ترجع `"200.0000"` بدل `"200"` (توافق مع العقد الموثق ونمط باقي الخدمات: cart/coupons/card/settings كلها `.toFixed(4)`) | `src/services/guest-checkout.service.ts` (5 أسطر تنسيق) | **bug عقد يحتاج تصديق المالك — سهل الاسترجاع** |
| قراءة `Decimal` من adapter-pg تفقد trailing zeros → الـ assertions تستخدم `toFixed(4)` | نفس ملف الاختبار | إصلاح assertions |

بقايا جولات الاختبار القديمة نُظفت يدويًا مرة واحدة (القاعدة رجعت: 0 عملاء/طلبات، 10 منتجات demo، 11 عبوة، ناقل واحد).

## 📚 جرد Swagger مقابل الـ API الفعلي (2026-11-17)

سؤال صاحب المتجر: "هل كل الـ endpoints طالعة في الـ Swagger؟" — تم البناء بمقارنة
آلية: جرد الـ routes من ملفات الـ routers + مقارنتها بـ `swaggerSpec` المولد.
سكربت دائم: `npx tsx scripts/verify-swagger.ts` (exit 1 عند أي فرق).

**النتيجة قبل الإصلاح:** 11 endpoint حي غير موثق + 8 عناصر موثقة بدون كود حي.
**النتيجة بعد الإصلاح:** مطابقة تامة — **119 مسار / 222 عملية** على الطرفين.

| الفرق | الحقيقة | الإصلاح |
| --- | --- | --- |
| `GET /reports/*` (10 endpoints) | موجودة وتركيب على `/api` لكن غير موثقة إطلاقًا | توثيقها في `buildReportsPaths()` الجديدة (تاج Reports + bearerAuth + 401/403) |
| `POST /store/auth/logout` | الـ route حي بـ POST، لكن الـ spec وثّقها GET (helper كان يخمن الطريقة من وجود body) | خيار `method` صريح في `path()` + `method: "post"` للـ logout |
| `/store/payments/status/{trackingToken}` + schema `PaymentStatus` | موثقة لكن **لا يوجد route حي** (تتبع الطلب يتم عبر `/store/track`) | حذف من الـ spec (endpoint + schema يتيم) |
| CRUD `/auth-accounts` + `/auth-verification-tokens` + `/sessions` (6 paths) | موثقة لكن ممنوع توليد CRUD لها (EXCLUDED_MODELS عمدًا في المولّد — بدون routes حية) | فلترة `exposedMetadata` في `swagger.ts` بعيدًا عن الـ spec |
| 10 views تقارير | `report_*` (9) + `cod_awaiting_settlement` (1) — التحقق من أسمائها من `manual_constraints.sql` | الأسماء موثقة كما هي فعليًا |

- السكربت يستثني مسارات الـ docs نفسها (`/api/docs`, `/api/docs.json`) — UI وليست API.
- التحقق بعد الإصلاح: typecheck ✅، build ✅، npm test 24/24 ✅، و`verify-swagger` = "matches exactly".

## 🙋 ما مطلوب من صاحب المتجر



1. **الشعار** (قيد الإعداد) — يرفع على Cloudinary لاحقًا.
2. **بيانات الكتالوج الحقيقية**: CSV للمنتجات (نموذج: `docs/examples/products-import.csv`) — أسماء عربية، أوصاف، عبوات وأسعار.
3. **شركات الشحن وتعرفاتها** لكل محافظة/مدينة (ShippingCarrier + ShippingTariff) — لوحة التحكم أو CSV.
4. **رقم واتساب/تواصل** وسوشيال: تُدخل في `STORE_CONTACT` / `STORE_SOCIAL` داخل `seed.config.json`.
5. **نسبة الضريبة** وحد الشحن المجاني: `TAX_RATE` / `FREE_SHIPPING_THRESHOLD`.
6. **أكواد كوبونات** إن وجدت (Promotion + Coupon عبر لوحة التحكم).
7. **حساب Cloudinary** (مجاني) وتعبئة المتغيرات في `.env`.

## ملاحظات تقنية للمراجع

- المال يُعاد كنصوص عشرية دائمًا (Decimal strings).
- لا قيم أعمال مُختلقة: إعداد مفقود = null.
- `normalizePhone` انتقل إلى `src/utils/phone.ts`.
- ملفات الرفع المولدة تُحفظ: `PRESERVED_MODULE_FOLDERS = auth, productImport, store, reports, uploads`.

## B-PUB — Storefront product detail publication eligibility (2026-11-19)

- **Scope (backend only):** `backend/src/modules/store/products/service.ts` (`StoreProductService.getStorefrontDetail`). No schema/migrations/listing/controller/routes/card/validation/swagger/frontend/test changes.
- **Change:** replaced `prisma.product.findUnique({ where: { slug } })` with `prisma.product.findFirst` enforcing the same baseline public eligibility as listing (`list.ts`): `status = "ACTIVE"`, publish window open (`publishedAt IS NULL OR publishedAt <= now()` via `OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }]`), `primarySubcategory.isActive = true`, `primarySubcategory.category.isActive = true`. Existing guard preserved: `if (!product || product.packages.length === 0) throw new NotFoundError("Product not found", "PRODUCT_NOT_FOUND")` (ineligible/nonexistent/no sellable active+published package → 404). Select/mapping/images/packages/bundleComponents/aliases/related/category/subcategory/response shape unchanged; no try/catch added (unexpected DB/server errors still propagate, not converted to 404).
- **Diff (actual):**
  - `findUnique({ where: { slug } })` → `findFirst({ where: { slug, status: "ACTIVE", OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }], primarySubcategory: { isActive: true, category: { isActive: true } } } })`
  - Comment updated to reflect storefront ineligibility parity.

**Checks (backend, 2026-11-19):**
- `npx tsc --noEmit` → EXIT 0
- `npm run build` → EXIT 0
- `npm test` (`vitest run`) → EXIT 0 (3 files, 24 tests passed). No backend `lint` script defined.

**Runtime evidence (`http://localhost:3002/api`, read-only):**
- Eligible/listed slugs → 200 with existing success/detail shape: `home-starter-bundle, mint-dried, anise, hibiscus, coriander-seeds, chili-powder, cumin, black-pepper, turmeric` all HTTP 200. Sample `GET /store/products/home-starter-bundle`: `success:true`, keys include `id,nameAr,nameEn,slug,descriptionAr,descriptionEn,productType,brand,aliases,publishedAt,updatedAt,images,packages,bundleComponents,category,subcategory,related` (`packages` len 1, `related` len 0).
- Nonexistent slug → 404 `PRODUCT_NOT_FOUND`: `GET /store/products/does-not-exist-slug-xyz` → `{"success":false,"message":"Product not found","code":"PRODUCT_NOT_FOUND"}`.

**Not runtime-verified (no fabrication):** ineligible cases by each condition — product status != ACTIVE, `publishedAt` in future (outside publish window), inactive primary subcategory, inactive parent category, or product with no active+published sellable package — could not be exercised on current environment due to unavailable/unknown test data and read-only/no DB mutation constraint. Implementation routes these to the existing 404 `PRODUCT_NOT_FOUND` path (filtered out/null or empty packages) consistent with listing policy; requires controlled data/env evidence for full B-PUB closure.

**Review status:** awaiting Astra review and Owner approval. G3 remains unauthorized until B-PUB closure is verified.

## Future planning — Smart Egypt Address & Location System (2026-11-22)

- Added `docs/FUTURE_SMART_EGYPT_ADDRESS_SYSTEM.md` as documentation-only planning for a future address/location feature.
- No backend source, Prisma schema, migration, seed, endpoint, environment variable, provider account, or data was added or modified.
- The plan records the existing `CustomerAddress`/`ShippingTariff` facts, the rule that administrative geography is not serviceability, candidate future architecture/APIs, data-source limitations, phases, and owner decisions.
- Status: **planning only; implementation not authorized**.

## GB — Day 11 Backend Prerequisites (2026-11-29)

**Authorization:** `GB — DAY 11 BACKEND PREREQUISITES` is open and authorized. `G3 — OWNER ACCEPTED` was recorded by the owner; GB itself remains awaiting owner review. Q-D11-6 recommends BE-10 + BE-13, but that recommendation is not an independent BE-13 implementation decision.

### SOURCE

- Added `src/utils/product-search-fields.ts`: pure helper deriving `searchNameArNormalized`, `searchNameEnNormalized`, and `searchText` from `nameAr`, `nameEn`, `searchKeywords`, and `brand`. Explicit derived values are preserved only when `preserveExplicitDerived: true`, matching the CSV importer contract.
- Reused the helper in `src/modules/productImport/service.ts`, preserving importer order and null handling: explicit derived CSV values win; otherwise ar/en normalized names, keywords, and brand are joined by single spaces; empty result is `null`.
- Encoded the behavior in `scripts/generate-modules.ts` so regeneration keeps it: `POST /products` derives fields from the create DTO; `PATCH /products/:id` reads the current `nameAr/nameEn/brand/searchKeywords`, merges the patch, and refreshes derived fields. Client-supplied `search*` fields never override server derivation on product CRUD.
- Added `tests/unit/product-search-fields.test.ts` (6 tests) covering importer order, `normalizeArabic` parity, empty blob, client-field override prevention, explicit importer preservation, and merged-update refresh.
- Added `scripts/backfill-product-search.ts`. Default mode is `dry-run`: reads `searchText IS NULL`, prints affected count plus up to five before/after samples, rereads the same snapshot, and verifies it is unchanged. `--apply` exists only for a separately authorized live run and was not executed.
- No schema, migration, seed, `.env`, dependency, frontend source, commit, push, PR, or deploy change. Aliases/category names and other schema-comment promises remain a documented follow-up.

### AUTOMATED

- `npx prisma format` — EXIT 0.
- `npx prisma validate` — EXIT 0 (`The schema ... is valid`).
- `npx prisma generate` — EXIT 0.
- `npm run modules:generate` — EXIT 0 (`Generated 41 modules`); only `src/modules/product/service.ts` changed among generated modules.
- `npx tsc --noEmit` — EXIT 0 after strict `exactOptionalPropertyTypes` adjustment.
- `npm run build` — EXIT 0.
- `npm test` — EXIT 0 (`6 files`, `53 tests passed`).
- `npx tsx scripts/verify-swagger.ts` — EXIT 0 (`Live routes: 120 paths / 223 operations`, `Spec paths: 120 paths / 223 operations`, exact match).
- `npx tsx scripts/backfill-product-search.ts` — EXIT 0: `{"mode":"dry-run","matched":0,"representativeSampleSize":0,"writeCallsPlanned":0}` and `{"mode":"dry-run","dryRunUnchanged":true}`.
- `git diff --check -- backend` — no errors (known LF/CRLF warnings only). No backend package/dependency diff.

### API

- `BLOCKED`: no throw-away product create/update was authorized, so no valid-write API evidence was produced and no `GET /store/search` proof was attempted.
- No failing write probe, live backfill, or other persisting API call was executed in GB.

### BROWSER

- `NOT APPLICABLE` to this backend-only gate. No frontend source changed and no browser evidence was collected.

### VISUAL

- `NOT APPLICABLE` to this backend-only gate. No screenshots were captured or claimed.

### PROPOSALS / DECISIONS

- BE-13: **proposal only, not implemented.** Smallest safe option is to require employee authentication on the four generated admin-oriented reads (`GET /api/products`, `GET /api/products/:id`, `GET /api/product-packages`, `GET /api/product-packages/:id`) by removing `Product` and `ProductPackage` from `publicReadModels` in `scripts/generate-modules.ts`, regenerating modules/metadata, and letting Swagger add `bearerAuth`/`401`. Do not hand-edit `src/config/swagger.ts`. Regression plan: anonymous reads → 401; STAFF/ADMIN/OWNER reads → 200; storefront `/api/store/products*` unchanged → 200; `verify-swagger.ts` exact parity. Implementation remains blocked until an explicit owner decision is recorded.
- BE-1a: **recommendation only, not implemented.** Add a generator-backed `productId` filter to `/product-packages`; current workaround remains `q=<productId>` plus equality filtering.
- BE-12: **recommendation only, not implemented.** Add strict decimal positivity, cross-field `compareAtPrice > sellingPrice`, and SQLSTATE 23514 → 400 `CHECK_VIOLATION` mapping through the generator/shared mapper.
- Live backfill remains `BLOCKED` pending explicit owner approval after review of the dry-run output.

### OWNER ACCEPTED

- G3: accepted by owner (not re-recorded here).
- GB: accepted by owner as inspection complete only; that acceptance did not authorize implementation.

### PRODUCTION READY

- `NOT READY`: no valid-write API proof, no live backfill, BE-13 decision still open, and other Day 11 production blockers remain outside GB.

GB IMPLEMENTATION COMPLETE — BE-10 DELIVERED — BACKFILL DRY-RUN ONLY — BE-13 STATUS EXPLICIT — LIVE WRITES/BACKFILL BLOCKED PENDING OWNER AUTHORIZATION — NO COMMIT — STOP — AWAITING OWNER REVIEW.

## RU1 — BE-17 Error Mapping (2026-12-02)

**Authorization:** RU1 only, explicitly limited to BE-17. GB's acceptance was inspection-only and did not authorize implementation. RU2 and all deferred scope remain unauthorized.

### SOURCE

- Updated `src/shared/errors/prisma-error.mapper.ts`:
  - `P2003` on `DELETE` → `409 REFERENCED_BY_OTHER_RECORDS`.
  - `P2003` outside `DELETE` remains `400 FOREIGN_KEY_ERROR`.
  - SQLSTATE `23514` → `400 CHECK_VIOLATION`, including Prisma `P2010` messages/meta and the PostgreSQL driver-adapter `DriverAdapterError` shape.
  - Added optional `{ isDelete }` mapping context; existing response envelope is unchanged.
- Updated `src/middlewares/error.middleware.ts` to pass `{ isDelete: req.method === "DELETE" }`.
- Added `tests/unit/prisma-error.mapper.test.ts` and `tests/integration/error-mapping.test.ts`.

### AUTOMATED

- `npm test` — EXIT 0 (`8 files`, `62 tests passed`).
- `npx vitest run tests/unit/prisma-error.mapper.test.ts tests/integration/error-mapping.test.ts --reporter=verbose` — EXIT 0 (`2 files`, `9 tests passed`).
- `npm run typecheck` — EXIT 0.
- `npm run build` — EXIT 0.
- `npx tsx scripts/verify-swagger.ts` — EXIT 0 (`120 paths / 223 operations`, exact match).
- `git diff --check -- backend` — EXIT 0 with known LF/CRLF warnings only.

### DB INTEGRATION

- Real PostgreSQL CHECK violation (`23514`) mapped to `400 CHECK_VIOLATION`: **PASSED**.
- Real restricted category delete mapped to `409 REFERENCED_BY_OTHER_RECORDS`: **PASSED**.
- Same `P2003` without delete context mapped to `400 FOREIGN_KEY_ERROR`: **PASSED**.
- Test rows use the `zz-ru1-` prefix and are removed in `afterAll`.

### API

- `NOT RUN / NOT AUTHORIZED`: no live API write or HTTP endpoint verification was performed under RU1.

### SCOPE

- No schema, migration, seed, dependency, environment, generated module, frontend, Git stage/commit/push, or deploy change.

### OWNER ACCEPTED

- RU1: awaiting Owner review. No RU1 acceptance written by the model.

RU1 IMPLEMENTATION COMPLETE — BE-17 DELIVERED — AUTOMATED + DB INTEGRATION PASSED — API VERIFICATION NOT AUTHORIZED — NO COMMIT — STOP — AWAITING OWNER REVIEW.

## RU2 — BE-14 Equality Filters (2026-12-02)

**Authorization:** RU2 only. RU1 accepted for execution continuity; RU3+ remain unauthorized.

### SOURCE

- Updated `scripts/generate-modules.ts` with per-model list filter config and generator-driven validation/service/metadata output.
- Added equality filters:
  - `product-packages`: `productId`
  - `product-images`: `productId`
  - `subcategories`: `categoryId`, `isActive`
  - `categories`: `isActive`
  - `shipping-carriers`: `isActive`
  - `shipping-tariffs`: `carrierId`, `isActive`
- Updated `src/config/swagger.ts` to render `listFilters` query params from module metadata.
- Regenerated modules/metadata (`npm run modules:generate`); generator formatting also normalized indentation in generated service files.
- Added `tests/unit/module-filters.test.ts` and `tests/integration/module-filters.test.ts`.

### AUTOMATED

- `npm run modules:generate` — EXIT 0 (`Generated 41 modules`).
- `npm test` — EXIT 0 (`10 files`, `66 tests passed`).
- `npx vitest run tests/integration/module-filters.test.ts --reporter=verbose` — EXIT 0 (`1 file`, `2 tests passed`) after fixing test fixture to include required `ShippingCarrier.code`.
- `npm run typecheck` — EXIT 0.
- `npm run build` — EXIT 0.
- `npx tsx scripts/verify-swagger.ts` — EXIT 0 (`120 paths / 223 operations`, exact match).
- `git diff --check -- backend` — EXIT 0 with known LF/CRLF warnings only.

### DB INTEGRATION

- Real DB filter checks passed for `productId` (packages/images), `categoryId` (subcategories), and `isActive=false` (categories/subcategories/shipping carriers/shipping tariffs).
- `isActive=false` parsed as boolean `false` (unit coverage) and returned only inactive rows in DB integration.

### API

- `NOT RUN / NOT AUTHORIZED`: no live API writes/HTTP endpoint verification performed under RU2.

### SCOPE

- No schema, migration, seed, dependency, environment, frontend, Git stage/commit/push, or deploy change.

### OWNER ACCEPTED

- RU2: awaiting Owner review. No RU2 acceptance written by the model.

RU2 IMPLEMENTATION COMPLETE — BE-14 DELIVERED — AUTOMATED + DB INTEGRATION PASSED — API VERIFICATION NOT AUTHORIZED — NO COMMIT — STOP — AWAITING OWNER REVIEW.

## RU3 — BE-13 Authentication on Generated Catalog Reads (2026-12-02)

**Authorization:** RU3 only. RU2 accepted for execution continuity; RU4+ remain unauthorized.

### SOURCE

- Updated `scripts/generate-modules.ts`: removed `Product`, `ProductPackage`, `ProductImage`, `Category`, `Subcategory` from `publicReadModels`.
- Regenerated modules/metadata. The five target modules now require `authenticate` on `GET /` and `GET /:id`; writes remain `OWNER/ADMIN`.
- `/api/store/*` unchanged (preserved store modules; not generated CRUD). No frontend changes.

### AUTOMATED

- `npm run modules:generate` — EXIT 0 (`Generated 41 modules`).
- `npm test` — EXIT 0 (`10 files`, `66 tests passed`).
- `npm run typecheck` — EXIT 0.
- `npm run build` — EXIT 0.
- `npx tsx scripts/verify-swagger.ts` — EXIT 0 (`120 paths / 223 operations`, exact match).

### DB INTEGRATION

- `NOT APPLICABLE / NOT RUN`: RU3 is route/auth/metadata wiring; no DB behavior changed.

### API

- `NOT RUN / NOT AUTHORIZED`: no live API writes/HTTP endpoint verification performed under RU3.

### SCOPE

- No schema, migration, seed, dependency, environment, frontend, Git stage/commit/push, or deploy change.

### OWNER ACCEPTED

- RU3: awaiting Owner review. No RU3 acceptance written by the model.

RU3 IMPLEMENTATION COMPLETE — BE-13 DELIVERED — AUTOMATED PASSED — DB INTEGRATION N/A — API VERIFICATION NOT AUTHORIZED — NO COMMIT — STOP — AWAITING OWNER REVIEW.

## RU4 — BE-12 Validation & Duplicate Tariffs (2026-12-03)

**Authorization:** RU4 only. RU3 accepted for execution continuity; RU5+ remain unauthorized.

### SOURCE

- Updated `scripts/generate-modules.ts`:
  - `ProductPackage` create validation: `sellingPrice >= 0`, `sizeValue > 0`, optional `compareAtPrice > sellingPrice`.
  - `ProductPackage` update validates merged existing + PATCH values.
  - `ShippingTariff` create/update validation: `baseCost >= 0`, `etaMaxDays >= etaMinDays`; update validates merged values.
  - Added generated base schemas/refinement helpers so `.omit()` is no longer used after `.superRefine()`.
  - Added generated `ShippingTariff` duplicate precheck on normalized `carrierId + governorate + city`.
- Updated `src/modules/productImport/validation.ts` and `service.ts`: CSV product/package import now uses the same package refinement; removed the separate duplicated `compareAtPrice` check.
- Duplicate tariff check includes active/inactive rows, trims and lowercases governorate/city, treats `city = null` separately, and excludes the current record on update.
- No Schema, migration, seed, dependency, environment, frontend, live API write, or deploy change.
- No DB unique constraint was added. Duplicate prevention is a service-level precheck only; concurrent requests can still race. This limitation is documented in generated code.

### AUTOMATED

- `npm run modules:generate` — EXIT 0 (`Generated 41 modules`).
- `npm test` — EXIT 0 (`12 files`, `77 tests passed`).
- `npm run typecheck` — EXIT 0.
- `npm run build` — EXIT 0.
- `npx prisma validate` — EXIT 0.
- `npx prisma generate` — EXIT 0.
- `npx tsx scripts/verify-swagger.ts` — EXIT 0 (`120 paths / 223 operations`, exact match).
- `git diff --check -- backend` — EXIT 0 (no whitespace errors).

### DB INTEGRATION

- RU4 integration tests ran against the available test DB and passed:
  - `ProductPackage` update rejects invalid merged `sellingPrice`, `sizeValue`, and `compareAtPrice`.
  - `ShippingTariff` update rejects invalid merged `baseCost` and ETA bounds.
  - Normalized duplicates are rejected across active and inactive rows.
  - `city = null` is treated separately from a named city.
  - Updating a tariff excludes its own row from duplicate detection.
- Test data uses `zz-ru4-*` identifiers and is cleaned in `afterAll`.

### API

- `NOT RUN / NOT AUTHORIZED`: no live API write or HTTP endpoint verification was performed under RU4.

### SCOPE

- No schema, migration, seed, dependency, environment, frontend, Git stage/commit/push, or deploy change.

### OWNER ACCEPTED

- RU4: awaiting Owner review. No RU4 acceptance written by the model.

RU4 IMPLEMENTATION COMPLETE — BE-12 DELIVERED — AUTOMATED + DB INTEGRATION PASSED — API VERIFICATION NOT AUTHORIZED — NO COMMIT — STOP — AWAITING OWNER REVIEW.

## RU5 — BE-15 Atomic Set Primary (2026-12-03)

**Authorization:** RU5 only. RU4 accepted for execution continuity; GB review and G1+ remain unauthorized.

### SOURCE

- Updated `scripts/generate-modules.ts`:
  - Added generated `ProductImageService.setPrimary(imageId, actorEmployeeId)`.
  - Uses one `Prisma.TransactionIsolationLevel.Serializable` transaction for target lookup, old-primary lookup, clearing, setting, and AuditLog creation.
  - Retries `P2002` / `P2034` up to `maxAttempts = 3`; exhaustion throws `ConflictError` with code `PRODUCT_IMAGE_PRIMARY_CONFLICT`.
  - Already-primary images return success without update or new AuditLog.
  - Old-primary lookup is scoped to the target image’s `productId`.
  - Added generated `ProductImageController.setPrimary` using `IAuthRequest` / `req.employee!.id`.
  - Added generated `POST /:id/set-primary` route with `authenticate`, `authorize(OWNER, ADMIN)`, and `validateParams`.
- Generated files updated:
  - `src/modules/productImage/service.ts`
  - `src/modules/productImage/controller.ts`
  - `src/modules/productImage/router.ts`
- Updated `src/config/swagger.ts` with `/product-images/{id}/set-primary`, `operationId: setProductImagePrimary`, bearer security, `IdPath`, and standard success/error responses.
- Existing partial unique index `ProductImage_productId_primary_key` remains the database uniqueness guard.
- No schema, migration, seed, dependency, environment, frontend, live API write, Cloudinary, or deploy change.

### AUTOMATED

- `npx vitest run tests/unit/product-image-set-primary.test.ts tests/integration/product-image-set-primary.test.ts` — EXIT 0 (`2 files`, `5 tests passed`).
- `npm run modules:generate` — EXIT 0 (`Generated 41 modules`).
- `npm test` — EXIT 0 (`14 files`, `82 tests passed`).
- `npm run typecheck` — EXIT 0.
- `npm run build` — EXIT 0.
- `npx prisma validate` — EXIT 0.
- `npx prisma generate` — EXIT 0 (Prisma Client v7.10.1).
- `npx tsx scripts/verify-swagger.ts` — EXIT 0 (`121 paths / 224 operations`, exact match).
- `git diff --check -- backend` — EXIT 0 (line-ending warnings only; no whitespace errors).
- Added generator persistence coverage in `tests/unit/product-image-set-primary.test.ts`.
- Added DB integration coverage in `tests/integration/product-image-set-primary.test.ts`.

### DB INTEGRATION

- RU5 integration tests ran against the available test DB and passed:
  - Missing image returns `404 PRODUCTIMAGE_NOT_FOUND` and writes no audit.
  - Switching primary clears the previous primary, sets the target primary, and leaves another product’s primary untouched.
  - AuditLog records actor, action `PRODUCT_IMAGE_SET_PRIMARY`, module `productImage`, entity `ProductImage`, and old/new `productId` + `primaryImageId`.
  - Repeating the request on an already-primary image returns success without a new audit.
  - Concurrent switches within one product settle successfully and leave exactly one primary image.
- Test data uses `zz-ru5-*` identifiers and is cleaned in `afterAll`; audit cleanup temporarily disables the append-only trigger inside the test transaction only.

### API VERIFICATION

- Swagger verification passed: `121 paths / 224 operations`, exact match with live routes.
- `NOT RUN / NOT AUTHORIZED`: no live HTTP API write or Cloudinary verification was performed under RU5.

### RISK / LIMITATION

- Under extreme concurrent contention, three serializable retry attempts may be exhausted and return `409 PRODUCT_IMAGE_PRIMARY_CONFLICT`; state remains consistent via transaction rollback and the existing partial unique index.
- No additional DB constraint or migration was added.

### OWNER ACCEPTED

- RU5: awaiting Owner’s full GB review. No RU5 or GB acceptance written by the model.

RU5 IMPLEMENTATION COMPLETE — BE-15 DELIVERED — AUTOMATED + DB INTEGRATION PASSED — SWAGGER EXACT — NO COMMIT — STOP — AWAITING OWNER FULL GB REVIEW.

## RU6 — D12-F1 Reorder Moved Into Generator + Swagger (2026-12-07)

### SOURCE

- `POST /product-images/reorder` (atomic swap, XR-01) had been hand-added to the generated `productImage` module, absent from `scripts/generate-modules.ts` and `src/config/swagger.ts`. `npm run modules:generate` would have erased it and `verify-swagger.ts` failed (`MISSING FROM SPEC: POST /product-images/reorder`).
- `scripts/generate-modules.ts`: new `ProductImage` branches emit `reorderProductImagesSchema` + `IReorderProductImagesInput` (validation), `reorder()` + retry helper (service), `reorder` handler (controller), and `POST /reorder` + schema import (router), same pattern as `set-primary`. Behavior is identical to the XR-01 code (only the explanatory comment was dropped).
- `src/config/swagger.ts`: added `/product-images/reorder` (strict body `imageIdA/imageIdB`, 200 array of `ProductImageResponse`, 400/401/403/404/409/500).
- No schema/migration/dependency/env change.

### AUTOMATED

- `npm run modules:generate`: 41 modules; compared with a pre-generation snapshot of `src/modules`: validation/controller/router for `productImage` byte-identical, other 40 modules unchanged, `productImage/service.ts` differs only by method order and one removed comment.
- `npx tsx scripts/verify-swagger.ts`: `122 paths / 225 operations`, exact match with live routes.
- `npx tsc --noEmit` EXIT 0; `npm run build` EXIT 0; `prisma validate` OK.
- `npx vitest run`: 16 files / 93 tests PASS with `--no-file-parallelism` and in one further default run. **Finding (pre-existing, not caused by RU6):** two default parallel runs each failed one different DB-integration file (`checkout-claim`, `module-filters`) while the same file passes alone; the shared test DB is not isolated across parallel integration files.

### API / OWNER

- `NOT RUN / NOT AUTHORIZED`: no live HTTP write. Owner acceptance: not written by the model. NO COMMIT.
- Open (needs decision): equal `sortOrder` between the two images is a silent no-op (D12-F6; see `DAY13_TASKS §5 D13-GA-04`).

## RU7 — Day 13 GA-04 / GA-05 (2026-12-07)

### SOURCE

- **GA-04 (owner decision):** `ProductImageService.reorder` in the generator now treats equal `sortOrder` as a **renumber**, not a silent no-op. Inside the same transaction it loads the product's images ordered by `sortOrder, createdAt, id`, swaps the A/B positions, writes temporary negative values then final `0..n-1`, and writes one `AuditLog` with `renumbered:true`. The distinct-order path is unchanged (3-step temp swap).
- **GA-05 (owner decision):** `vitest.config.ts` now defines two inline projects — `unit` (files run in parallel) and `integration` (`fileParallelism:false`). Unit tests keep their parallelism; integration files share the PostgreSQL pool one at a time.
- No schema, migration, dependency, `.env` or credential change.

### AUTOMATED

- `tests/unit/product-image-reorder.test.ts`: **7/7 PASS**, including the new "renumbers the product and swaps positions when sortOrders tie (no silent no-op)" case (asserts final `sortOrder` values and `renumbered:true` audit).
- `npm run modules:generate`: 41 modules; compared with the pre-GA snapshot, only `productImage/service.ts` differs (the tie branch). Other 40 modules unchanged.
- `npx vitest run` twice in a row: **16 files / 94 tests PASS** each run (unit parallel + integration serial).
- `npx tsc --noEmit` EXIT 0 · `npm run build` EXIT 0 · `prisma validate` OK · `npx tsx scripts/verify-swagger.ts`: `122 paths / 225 operations`, exact match.

### API / OWNER

- `NOT RUN / NOT AUTHORIZED` under RU7: no live HTTP write. Owner acceptance: not written by the model. NO COMMIT.
- Resolves RU6 open item (equal `sortOrder` no-op). Open business rules tracked in `frontend/docs/DAY13_TASKS.md §11` (O-1..O-6) before the matching Day 13 gates.
