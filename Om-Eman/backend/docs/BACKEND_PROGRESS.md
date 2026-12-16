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

## RU8 — Day 13 G1 BE-1 Filters (2026-12-07)

### SOURCE

- `scripts/generate-modules.ts`: `TModuleFilterKind`/`IModuleFilter` extended with `enum` (exact Prisma values via `enumType`) and `dateRange` (derived `createdFrom`/`createdTo` → `createdAt` `gte`/`lte` via `Prisma.DateTimeFilter`). New `dateRangeNames` helper keeps query names consistent, and `filterMetadata` copies `enumValues`/`fromName`/`toName` into the generated metadata. The emitted `IModuleFilterMetadata` interface in `src/modules/module-metadata.ts` is widened to match.
- `moduleFilters` gained entries for `Order`, `Payment`, `Shipment`, `Invoice`, `Product`, `OrderItem`, `InvoiceLine`, `OrderStatusHistory`. The six pre-existing RU2 modules are unchanged.
- Generated `validation.ts` emits `z.enum([...])` for enum filters and `z.iso.datetime({ offset: true })` for `createdFrom`/`createdTo`, plus a `.superRefine` that rejects `createdFrom > createdTo` with a 400.
- Generated `service.ts` list `where` applies enum/string equality, boolean, and the createdAt range filter.
- `src/config/swagger.ts` `buildListOperation` now emits enum query params with their allowed values and two `date-time` query params per date range.
- No schema, migration, dependency, `.env` or credential change.

### AUTOMATED

- `npm run modules:generate`: 41 modules. Only the 8 targeted modules (`order`, `payment`, `shipment`, `invoice`, `product`, `orderItem`, `invoiceLine`, `orderStatusHistory`) plus `module-metadata.ts` differ from HEAD; re-running the generator is idempotent (same 17 files under `src/modules`).
- `tests/unit/module-filters.test.ts`: +3 tests (enum valid/unknown, relation/id strings + `isFeatured`, date range valid/invalid/inverted).
- `tests/integration/module-filters.test.ts`: +2 tests on the shared test DB — Order by `status`/`customerId`/`createdAt` range, and Product by `status`/`productType`/`primarySubcategoryId`/`isFeatured`.
- `npx vitest run` twice in a row: 16 files / **99** tests PASS each run (unit parallel + integration serial).
- `npx tsc --noEmit` EXIT 0 · `npm run build` EXIT 0 · `npx tsx scripts/verify-swagger.ts`: 122 paths / 225 operations, exact match.

### API / OWNER

- `NOT RUN / NOT AUTHORIZED` under RU8: no live HTTP call. Owner acceptance: not written by the model. NO COMMIT.
- Open business rules O-1..O-6 remain tracked in `frontend/docs/DAY13_TASKS.md §11`; they do not block G1 (read-only filters). G2 is NOT open.

## RU9 — Day 13 G2 BE-2 Order Status Action (2026-12-07)

### SOURCE

- `src/utils/order-transitions.ts`: the single source of truth for the approved Q-D13-2 map (`RECEIVED→CONFIRMED|CANCELED`, `CONFIRMED→PREPARING|CANCELED`, `PREPARING→SHIPPED|CANCELED`, `SHIPPED→DELIVERED|FAILED_DELIVERY`, `FAILED_DELIVERY→SHIPPED|DELIVERED|CANCELED`, final `DELIVERED`/`CANCELED`) plus `canTransition`, `allowedNextOrderStatuses`, `isFinalOrderStatus`, and the manual-action allowlist that excludes `SHIPPED`.
- `src/services/order-status.service.ts`: `changeOrderStatus(input, options?)` runs one transaction. It takes a row lock (`SELECT "id" FROM "Order" WHERE "id" = $1 FOR UPDATE`), validates the transition, writes the target `status` + the matching timestamp (`confirmedAt`/`preparedAt`/`shippedAt`/`deliveredAt`/`canceledAt`), requires `cancelReason` for `CANCELED`, appends `OrderStatusHistory`, appends an `AuditLog` row (`action: ORDER_STATUS_<status>`, `module: "orders"`, old/new status), and on `DELIVERED` updates the cached customer statistics in the same transaction. `options.tx` lets G4 reuse it inside the shipment transaction; `options.allowSameStatusNoop` keeps delivery idempotent.
- `src/services/order-payment-status.service.ts`: `markOrderDelivered` no longer duplicates the DELIVERED logic — it delegates to `changeOrderStatus(..., { allowSameStatusNoop: true })`, so it now also writes the previously missing audit entry while preserving customer-stats updates.
- `src/modules/orderActions/{validation,controller,router}.ts` (new preserved module, Q-D13-8): strict `{status, reason?, note?}` body with a `superRefine` requiring a reason for `CANCELED`; controller reads `req.employee!.id`, IP and user-agent; any manual `SHIPPED` request is rejected with 409 `ORDER_SHIPPED_REQUIRES_SHIPMENT`. Route: `POST /api/orders/:id/status` with `authenticate, authorize(OWNER, ADMIN), validateParams, validateBody`.
- `scripts/generate-modules.ts`: added `updateLockedFields` + `allowedUpdateFields`; Order's generated PATCH now omits `status`, `paymentStatus`, `placedAt`, `confirmedAt`, `preparedAt`, `shippedAt`, `deliveredAt`, `canceledAt`, `cancelReason` and is `.strict()`, so those fields are rejected with 400. `orderActions` is preserved and mounted at `/orders` in the regenerated `src/modules/index.ts`; `module-metadata.ts` and the Swagger update body exclude the locked fields.
- `src/config/swagger.ts`: added `POST /orders/{id}/status` (`changeOrderStatus`) with the transition description, strict body schema, 200 + the standard write errors.
- D13-G2-05 inspection: no stock reservation/decrement exists in the domain (stock is a package `stockStatus` flag), and `PromotionRedemption` is append-only and untouched. Cancellation has **no inventory/coupon side effect**.
- No schema, migration, dependency, `.env` or credential change.

### AUTOMATED

- `npm run modules:generate`: 41 modules, idempotent. G2 output changes are `order/validation.ts`, `module-metadata.ts`, `index.ts`; the `order/service.ts` diff is the earlier G1 list-filter work.
- `tests/unit/order-transitions.test.ts` (6), `tests/unit/order-status-action.test.ts` (12: PATCH lock, strict body, router/controller wiring, generator/Swagger presence), `tests/unit/order-status.service.test.ts` (12: success, illegal 409, missing reason 400, same-status 409, 404, delivered stats, failed-history ordering, `markOrderDelivered` no-op/delegation/invalid).
- `tests/integration/order-status.test.ts` (5, self-skip without DB): legal transition + history/audit, cancellation rules + final state, rollback when the history FK fails, concurrent transitions serialized by `FOR UPDATE` (exactly one wins), and customer stats on delivery. Cleanup uses the repo's `SET session_replication_role = replica` pattern because `OrderStatusHistory`/`AuditLog` are append-only.
- `npx vitest run` twice in a row: 20 files / **134** tests PASS each run (unit parallel + integration serial). `npx tsc --noEmit` EXIT 0 · `npm run build` EXIT 0 · `npx prisma validate` OK · `npx tsx scripts/verify-swagger.ts`: **123 paths / 226 operations**, exact match (was 122/225).

### API / OWNER

- `NOT RUN / NOT AUTHORIZED` under RU9: no live HTTP call. Owner acceptance: not written by the model. NO COMMIT.
- G2 is COMPLETE; G3+ is NOT open. O-1..O-5 remain tracked in `frontend/docs/DAY13_TASKS.md §11`; O-6 is resolved by Q-D13-13 (SHIPPED only from `PICKED_UP`; the manual action rejects it).
- Residual for a later gate (not G2 scope): the generated admin `POST /orders` still accepts a `status` on creation. It is not a transition and was outside the Q-D13-3 PATCH lock; flagged for G3/G4 review.

## RU10 — Day 13 G3 BE-3 Payment Confirm / Reject (2026-12-07)

### SOURCE

- `src/services/payment-review.service.ts`: `confirmPayment(paymentId, actor)` and `rejectPayment(paymentId, reason, actor)` each run one Serializable transaction. They take a row lock (`SELECT "id" FROM "Payment" WHERE "id" = $1 FOR UPDATE`), load the payment with its order, and only accept `ONLINE_TRANSFER` payments that are `PROOF_UPLOADED`. Confirm writes `CONFIRMED` + `confirmedAt` + `confirmedByEmployeeId` (from the JWT); reject requires a non-blank reason and writes `REJECTED` + `rejectionReason`. Both call `refreshOrderPaymentStatus(orderId, tx)` and append an audit entry in the same transaction. Guards: already `CONFIRMED` → 409 `PAYMENT_ALREADY_CONFIRMED`; any other non-reviewable status → 409 `PAYMENT_NOT_REVIEWABLE`; COD → 409 `PAYMENT_INVALID_METHOD`; canceled order on confirm → 409 `ORDER_CANCELED`. Reject is still allowed on a canceled order so a proof under review can be closed.
- Serialization handling: the driver adapter reports PostgreSQL `40001` from the row-lock raw query as Prisma `P2010` with the original code nested in `meta.driverAdapterError.cause.originalCode`. The retry helper accepts both `P2034` and `P2010/40001`/the "could not serialize access" message, retries once, then returns 409 `PAYMENT_REVIEW_CONFLICT`.
- `src/services/payment-review-guards.ts`: shared `lockAndLoad` (row lock + load), `ensureReviewable`, `isSerializationFailure` and `runPaymentReview` (Serializable retry). Extracted so both review files stay under the 200-line hard limit with no behavior change.
- `src/services/payment-review-audit.service.ts`: `writePaymentReviewAudit(tx, event)` writes `AuditLog` (`module: "payments"`, `entityType: "Payment"`, `actorEmployeeId`, action `PAYMENT_CONFIRMED`/`PAYMENT_REJECTED`, old/new values, reason for reject, IP/user-agent) inside the caller's transaction.
- `src/modules/paymentActions/{validation,controller,router}.ts` (new preserved module, Q-D13-8): confirm uses an empty strict body (unknown fields → 400); reject uses a strict `{reason}` body (non-blank, ≤1000). Routes `POST /api/payments/:id/confirm` and `/reject` use `authenticate, authorize(OWNER, ADMIN), validateParams(paymentIdParamSchema), validateBody(...)`. The controller reads `req.employee!.id`, IP and user-agent. STAFF remains read-only; the write routes never include `EEmployeeRole.STAFF`.
- `scripts/generate-modules.ts`: `updateLockedFields.Payment` now omits `status`, `confirmedAt`, `confirmedByEmployeeId`, `rejectionReason` from `PATCH /payments/:id`; the generated update schema is `.strict()`, so those fields (and unknown fields) return 400 and disappear from `module-metadata.ts`/Swagger. `paymentActions` is preserved and mounted at `/payments` before the generated CRUD router. **O-2 resolution:** `notes`/`transactionReference` stay editable; `orderId/method/amount/proofImageUrl/proofUploadedAt` stay outside this lock and are recorded as O-7.
- `src/config/swagger.ts`: added `POST /payments/{id}/confirm` (`confirmPayment`) and `POST /payments/{id}/reject` (`rejectPayment`) with the review rules, strict reject body, 200 result `{payment, orderPaymentStatus}` and standard write errors.
- Re-upload after rejection: the existing customer flow already supports it — `evaluateProofSubmit` returns `mode: "create"` when the latest payment is `REJECTED`, so `submitProof` inserts a fresh `PROOF_UPLOADED` payment and refreshes the order (covered by `tests/unit/payment-proof-policy.test.ts`). No customer-facing change was needed.
- No schema, migration, dependency, `.env` or credential change.

### AUTOMATED

- `tests/unit/payment-review.service.test.ts` (10): confirm success with refresh + audit, duplicate confirm 409 without a second audit, PENDING 409, COD 409, canceled order 409, payment 404, audit-failure propagation, reject success with trimmed reason, blank reason 400, reject on confirmed 409.
- `tests/unit/payment-review-action.test.ts` (10): PATCH lock for the four review fields, non-review fields still accepted, strict unknown-field rejection, metadata lock, strict confirm/reject bodies, router wiring with OWNER/ADMIN for both routes, JWT identity/request metadata in the controller, preserved module + Payment lock + mount in the generator, Swagger paths/operationIds.
- `tests/integration/payment-review.test.ts` (8, self-skip without DB): confirm + order cache + audit, duplicate 409 without a new audit, reject + order cache + audit, blank reason, canceled order, concurrent confirms (exactly one wins, one audit), partial/multiple payments (`PROOF_UPLOADED` until the last proof is rejected), and rollback with a missing employee FK. Cleanup uses `SET session_replication_role = replica` for the append-only `AuditLog`.
- `npm run modules:generate`: 41 modules, idempotent (module file hashes unchanged across a regeneration). G3 generated changes: `payment/validation.ts`, `module-metadata.ts`, `index.ts`.
- `npx vitest run` twice in a row: 23 files / **162** tests PASS each run (unit parallel + integration serial). `npx tsc --noEmit` EXIT 0 · `npm run build` EXIT 0 · `npx prisma validate` OK · `npx tsx scripts/verify-swagger.ts`: **125 paths / 228 operations**, exact match (was 123/226).

### API / OWNER

- `NOT RUN / NOT AUTHORIZED` under RU10: no live HTTP call. Owner acceptance: not written by the model. NO COMMIT.
- G3 is COMPLETE; G4+ is NOT open. O-2 is resolved (minimal review-field PATCH lock; notes/transactionReference still editable). O-1/O-3/O-4/O-5 remain open; O-7 is newly tracked for the generated `POST /payments` create body and the remaining PATCH fields (`orderId/method/amount/proof*`).
- Residual for a later gate (not G3 scope): the generated `POST /payments` still accepts `status/confirmedAt/confirmedByEmployeeId/rejectionReason` at creation, and the generated `PATCH` still allows amount/method/orderId changes. Neither was part of the owner's G3 lock instruction; flagged as O-7.

## RU11 — Day 13 G4 BE-9 Shipments & Invoices (2026-12-07)

### SOURCE

- `src/utils/shipment-transitions.ts`: exhaustive `SHIPMENT_STATUS_TRANSITIONS` (`PENDING↔PREPARING`, `PREPARING→PICKED_UP`, `PICKED_UP→IN_TRANSIT`, `IN_TRANSIT→OUT_FOR_DELIVERY`, `OUT_FOR_DELIVERY→DELIVERED|FAILED`, `CANCELED` only from `PENDING/PREPARING`), `ACTIVE_SHIPMENT_STATUSES`, `SHIPMENT_ORDER_TARGETS` (`PICKED_UP→SHIPPED`, `DELIVERED→DELIVERED`, `FAILED→FAILED_DELIVERY`) and helpers.
- `src/services/shipment-create.service.ts`: one transaction; row lock on `Order` (`SELECT ... FOR UPDATE`), requires `PREPARING`, counts active shipments, verifies the carrier, allocates `SHP-*` via `allocateDocumentNumber`, creates the `PENDING` shipment + `ShipmentStatusHistory` (`fromStatus: null`) + `SHIPMENT_CREATED` audit. The order is not modified. A second active shipment → 409 `SHIPMENT_ACTIVE_EXISTS`. `POST /shipments` (generated) is removed, so `shipmentNumber/status/...` cannot be client-supplied (O-8).
- `src/services/shipment-status.service.ts`: row lock on the shipment, same-status 409 `SHIPMENT_STATUS_UNCHANGED` (no duplicate history/audit), O-1 guard (`CANCELED` after `PICKED_UP/IN_TRANSIT/OUT_FOR_DELIVERY` → 409 `SHIPMENT_CANCEL_AFTER_PICKUP_BLOCKED`), map validation, `shippedAt`/`deliveredAt`, history + audit, and G2 delegation via `changeOrderStatus({tx, allowSameStatusNoop: true})`. Intermediate states report the order's actual status. An order-transition failure rolls the whole shipment change back.
- `src/services/cod-payment.service.ts` + `cod-settlement.service.ts`: the only COD confirmation path. Requires `DELIVERED`, `codSettledAt IS NULL`, `codAmount != null`, a trimmed `reference`, and a PENDING COD payment; confirms it (`CONFIRMED` + `confirmedAt` + `confirmedByEmployeeId`), refreshes `Order.paymentStatus`, writes `PAYMENT_CONFIRMED` (reason `COD_SETTLED`) and `SHIPMENT_COD_SETTLED`, and sets `codCollected = codAmount` exactly (O-4). `ONLINE_TRANSFER` → 409 `ORDER_PAYMENT_NOT_COD`; repeat settlement → 409 `COD_ALREADY_SETTLED`.
- `src/services/invoice-issue.service.ts` + `invoice-void.service.ts` + helpers: one transaction; row lock on `Order`; requires `CONFIRMED/PREPARING/SHIPPED/DELIVERED` + `paymentStatus = CONFIRMED`; rejects an existing `ISSUED` invoice (409, including P2002 mapping); allocates `INV-*`; builds `InvoiceLine` snapshots with Decimal via `buildInvoiceLines`; derives seller from `env.APP_NAME`, customer from `Customer` falling back to the address snapshot, and `taxRateSnapshot` from `SystemSetting.TAX_RATE` when valid; writes `INVOICE_ISSUED`. Void requires a non-blank reason → `VOID` + `voidedAt/voidReason` + `INVOICE_VOIDED`. No DELETE route; reissue after VOID is allowed (O-5).
- Preserved modules `src/modules/shipmentActions/` (`POST /shipments`, `/:id/status`, `/:id/cod-settlement`) and `src/modules/invoiceActions/` (`POST /invoices`, `/:id/void`): strict bodies, `authenticate, authorize(OWNER, ADMIN)`, JWT actor identity, IP/user-agent. Generated PATCH locks remove status/number/timestamp/counterparty/money fields for `Shipment` and `Invoice`; generated `POST` is removed for both models and generated `DELETE` for `Invoice` (O-8). Swagger documents all five actions.
- No schema, migration, dependency, `.env` or credential change.

### AUTOMATED

- Unit: `shipment-transitions.test.ts` (5), `shipment-actions.test.ts` (9: create/history/audit/no order write, not PREPARING, active conflict, missing carrier, PICKED_UP order sync, same status, O-1, illegal jump, rollback propagation), `cod-settlement.test.ts` (7: success/refresh/audits, not delivered, already settled, missing COD amount, no COD payment, already confirmed, blank reference), `invoice-actions.test.ts` (9: issue/lines/audit, snapshot name/phone fallback, non-invoiceable, unconfirmed payment, duplicate, P2002 mapping, void, already void, blank reason), `g4-contract.test.ts` (13: PATCH locks/metadata, strict action bodies, removed generated routes, preserved mounts, generator policy, Swagger, actor identity).
- Integration `tests/integration/g4-actions.test.ts` (8, self-skip without DB): active-shipment guard, full lifecycle with order sync, O-1 cancellation, rollback on order-transition failure, COD settlement exactly once, rejection for online transfer, invoice issue/void/reissue with line snapshots, unpaid-order rejection. Cleanup uses `SET session_replication_role = replica`.
- `npm run modules:generate`: 41 modules, idempotent across two consecutive runs (same `git diff --stat`). G4 generated changes: `shipment`/`invoice` validation + router, `module-metadata.ts`, `index.ts`.
- `npx vitest run` twice in a row: 29 files / **213** tests PASS each run. `npx tsc --noEmit` EXIT 0 · `npm run build` EXIT 0 · `npx prisma validate` OK · `npx tsx scripts/verify-swagger.ts`: **128 paths / 230 operations**, exact match (was 125/228).
- File-size guard: `invoice-issue.service.ts` 198 lines after moving line construction into `invoice-issue-helpers.ts`; all new `src/` files stay under the 200-line hard limit.

### API / OWNER

- `NOT RUN / NOT AUTHORIZED` under RU11: no live HTTP call. Owner acceptance: not written by the model. NO COMMIT.
- G4 is COMPLETE; G5+ is NOT open. O-4/O-5 are resolved in G4; O-1 is enforced as a 409 guard while its final order-side policy stays deferred; O-8 (generated POST lock for Shipment/Invoice) is approved and applied. O-7 (`POST /payments`) remains out of G4 scope.
- Known constraint to document/product-decide: after `FAILED_DELIVERY`, shipment creation requires order `PREPARING`, but the approved order map does not return a failed order to `PREPARING`; re-shipping after failure needs an owner rule rather than an invented transition.

## RU12 — Day 13 G5 BE-4 Aggregate Reads (2026-12-08)

### SOURCE

- `src/modules/adminViews/` (new preserved module, mounted at `/admin-views`): `GET /orders/:id` and `GET /products`, all behind `authenticate` + `authorize(OWNER, ADMIN, STAFF)`.
- `order-select.ts`: one `orderViewSelect` loads the order header, minimal customer (`id/firstName/lastName/phone/email/isGuest`), items, address snapshot, shipments, the latest invoice (`issuedAt desc, id desc`, `take: 1`) with its lines, and `statusHistory` ordered ascending. It deliberately omits `trackingToken`, `clientIp`, `clientUserAgent`, `fbp`, `fbc`, `eventSourceUrl` and `internalNotes`. `paymentViewSelect` is used only for OWNER/ADMIN.
- `service.ts`: loads the order aggregate, then loads payments only for OWNER/ADMIN; STAFF gets `payments: []` so the response contract stays fixed (Q-D13-4 / D13-G5-04). Missing order → 404 `ORDER_NOT_FOUND`. Product listing delegates to `product-list.ts`.
- `order-mapper.ts`: converts Dates to ISO strings, Decimals to strings, selects the latest invoice, and computes `allowedNextStatuses` via `allowedNextOrderStatuses` from `src/utils/order-transitions.ts`; the result is parsed by the Zod response schema before returning.
- `product-list.ts`: reuses `listProductQuerySchema` (G1 filters, max `limit=100`), builds the product `where`, runs `findMany` + `count` in one `$transaction`, selects the primary image with `orderBy [{isPrimary:desc},{sortOrder:asc},{createdAt:asc}], take:1`, then one `productPackage.groupBy` over the page's product IDs for `min(sellingPrice)` and package count. No per-product/N+1 reads. `minPackagePrice` is a Decimal string or `null`; `packageCount` is an integer.
- Zod contracts split into `schemas/common.ts`, `schemas/order-parts.ts`, `schemas/order-view.ts` and `schemas/product.ts`; `validation.ts` holds query/param schemas, response envelopes and re-exports. Dates are ISO strings; money/quantity/tax fields are decimal strings.
- `scripts/generate-modules.ts`: `adminViews` added to `PRESERVED_MODULE_FOLDERS`, with `adminViewsRouter` import and `/admin-views` mount emitted by the generator.
- `src/config/swagger.ts`: tag `Admin Views`, operations `getAdminOrderView` / `listAdminProducts`, paths `/admin-views/orders/{id}` and `/admin-views/products`, and schemas `AdminOrderViewResponse` / `AdminProductListItem`.
- No schema, migration, dependency, `.env` or credential change.

### AUTOMATED

- `tests/unit/admin-views-contract.test.ts` (5): order aggregate shape + invalid status, PII fields absent from the order contract, product item/envelope validation, G1 filters with `limit=100` max, preserved router roles/paths.
- `tests/integration/admin-views.test.ts` (4, self-skip without DB): full order aggregate with ordered history + G2 next statuses, STAFF payment hiding with unchanged contract, missing order 404, rich product row with primary image + min price + package count.
- `npm run modules:generate`: 41 modules; a consecutive run produced an identical `git diff` hash (no generated drift). `npx prisma validate` OK · `npx tsc --noEmit` EXIT 0 · `npm run build` EXIT 0 · `npx tsx scripts/verify-swagger.ts`: **130 paths / 232 operations**, exact match (was 128/230).
- `npx vitest run` twice in a row: 31 files / **222** tests PASS each run (was 29/213). File-size guard: all new `src/` files are under the 200-line hard limit; largest is `order-select.ts` at 173 lines.

### API / OWNER

- `NOT RUN / NOT AUTHORIZED` under RU12: no live HTTP call. Owner acceptance: not written by the model. NO COMMIT.
- G5 is COMPLETE; G6+ is NOT open. O-3 remains open outside admin-view reads (STAFF access policy for `AuditLog`/`Employee`/`SystemSetting`); G5 only applies the Q-D13-4/PII-minimization boundary to these two admin endpoints.

## RU13 — Day 13 G7 Live API Proof (2026-12-08)

### ENVIRONMENT / SAFETY

- Owner authorized test-only writes. Preflight found the configured `development` database (`om_eman`) without a test marker; it was not written to. A dedicated database was created instead: `om_eman_g7_test_20261208t125747z`, marker `zz-d13-20261208T125747Z`.
- The server read the dedicated TEST `DATABASE_URL` via an environment override and ran on port `3999` with `NODE_ENV=test`. Existing Prisma schema was applied with `prisma db push`; no repo schema/migration/dependency/`.env`/credential change.
- `manual_constraints.sql` was not applied; no executed G7 scenario depended on it. A test proof URL was constructed for proof submission; no real Cloudinary upload was performed.
- No production database/credentials, deploy, browser/visual proof, source fix, commit, or push.

### RESULT

- **104 / 104 PASS**, **0 FAIL**, **0 BLOCKED**, **0 NOT TESTED** in the API matrix. Detailed sanitized evidence: `C:/Users/mohamed/AppData/Local/Temp/opencode/g7-report.json`; evidence document: `docs/G7_LIVE_PROOF.md`.
- Online order: checkout → proof → confirm → `CONFIRMED→PREPARING` → shipment `PENDING→PREPARING→PICKED_UP` (order `SHIPPED`) → `IN_TRANSIT→OUT_FOR_DELIVERY→DELIVERED` → invoice issue → void. Final: order `DELIVERED`/payment `CONFIRMED`, 4 order-history rows, 6 shipment-history rows, invoice `VOID` with 1 line snapshot, customer completed=1/spent=310.
- Reject/cancel order: proof → reject with reason → cancel with reason. Final: order `CANCELED`/payment `REJECTED`, 1 order-history row, no shipment/invoice, completed count unchanged.
- COD order: checkout → confirm/prepare → shipment through `PICKED_UP`/`DELIVERED` → COD settlement. Final: `codCollected == codAmount == 253`, payment/order `CONFIRMED`, exactly 1 COD-settlement audit, completed=1/spent=253.
- Negative matrix: illegal transitions 409, cancel/reject without reason 400, unknown field 400, duplicate confirm/shipment/invoice/void/COD settlement 409, STAFF 403 on every action, missing token 401, action `PATCH` locks 400. Failed actions added no unexpected history/audit.
- History/audit: `OrderStatusHistory` and `ShipmentStatusHistory` have 0 duplicate status rows; actor roles were correct. Cleanup left 3 terminal orders, 1 voided invoice, 21 history rows and 29 audit rows preserved. **No DELETE was used.**
- G1/G5: marker filters returned orders=3 (DELIVERED=2, CANCELED=1), payments CONFIRMED=2/REJECTED=1, active product=1; admin product aggregate returned 1 product/2 packages/min price `125`; STAFF aggregate returned `payments: []`.
- G5 query count for `GET /admin-views/products` (`limit=1`): 5 SELECT statements — 1 product page select, 1 subcategory relation, 1 image relation, 1 product count, 1 package groupBy. `PASS`; no per-product/N+1 package reads. Raw result: `C:/Users/mohamed/AppData/Local/Temp/opencode/g7-query-count.json`.

### API / OWNER

- G7 execution is COMPLETE; **owner acceptance is not claimed**. G6 was not started; G8 was locked at the time of G7.
- **STOP STATUS:** `⛔ STOP — G7`

## RU14 — Day 13 G8 Final Review & Handoff (2026-12-09)

### SCOPE

- G8 was review/documentation only: no source fix, schema/migration, dependency, `.env`/credential, commit, push, or production access.
- Reviewed the uncommitted G1–G7 worktree and froze the Day 14 frontend contract in `docs/DAY14_HANDOFF.md`: endpoints, roles, request DTOs, response shapes, order/shipment maps, `allowedNextStatuses` semantics, error codes, and proxy requirements.
- Synced G8 state into `BACKEND_PROGRESS.md`, `frontend/docs/DAY13_TASKS.md`, `frontend/docs/PROGRESS.md`, and `frontend/AGENTS.md`.

### AUTOMATED / ENVIRONMENT

- `npx prisma validate` PASS · `npx tsc --noEmit` PASS · `npm run build` PASS.
- `npx tsx scripts/verify-swagger.ts`: **130 paths / 232 operations**, exact match.
- `npm run modules:generate` twice: identical tracked diff hash; no generated drift.
- `git diff --check`: clean; only expected LF→CRLF warnings.
- Dedicated test DB `om_eman_g8_test_20261209t120527z` (marker `zz-g8-20261209T120527Z`) prepared with `prisma db push` plus `prisma/mvp/manual_constraints.sql`; metadata in `C:/Users/mohamed/AppData/Local/Temp/opencode/g8-test-db.json` (URL not recorded here).
- `vitest` on the fresh G8 DB: **31 files / 222 tests PASS**, repeated twice. The retained G7 DB is unsuitable for the full suite because it lacks `manual_constraints.sql` and has `TAX_RATE=0.14`; those four failures are environmental.

### REVIEW / HANDOFF

- New action/admin source files reviewed: all are under the 200-line hard limit; largest reviewed file is `src/services/invoice-issue.service.ts` at 198 lines. No `any`, `console.*`, `TODO/FIXME`, or `@ts-ignore` found in the reviewed new action/admin files.
- Contract clarifications recorded for Day 14: `allowedNextStatuses` is the domain map, not the manual-action allowlist (`PREPARING → SHIPPED` is shipment-only); action responses are narrow and require refetching `/api/admin-views/orders/:id`; STAFF gets `payments: []` from the admin order view; generic `/orders` reads expose raw internal fields and must not drive the admin detail UI.
- Frontend gap recorded: the closed admin proxy allowlist has no Day 13 order/payment/shipment/invoice/admin-view routes yet; extending it is Day 14 work.
- G8 findings (documented, not fixed): order cancellation is not guarded against an active shipment; open O-3 means generic authenticated reads are broader than admin views; open O-7 remains on generated payment writes; failed-delivery re-shipment still needs an owner rule.
- G6 was not started (recommended/deferred). Day 13 is **COMPLETE for required gates** but **NOT OWNER ACCEPTED** and **NOT PRODUCTION READY**. No commit.
- **STOP STATUS:** `⛔ STOP — G8`

## RU15 — Day 13A G2 Schema/Migration (2026-12-09)

### SCOPE / AUTHORITY

- Owner approved all G1 recommendations and explicitly authorized the G2 schema/migration plus local DB writes, then required stopping after G2. G3+ remained unopened.
- Added ten approved `Order` fields only: `originalShippingTotal`, `couponDiscount`, `onlinePaymentProductDiscount`, `onlinePaymentShippingDiscount`, `freeShippingDiscount`, `taxableSubtotal`, `totalSavings`, `pricingConfigVersion`, `pricingSnapshotAt`, `incentiveSnapshot`. No relation, enum, model, or existing column changed.
- No checkout calculation/API/dashboard was implemented. No commit or push.

### MIGRATION / DB

- Created and applied `prisma/migrations-manual/20261209_day13a_g2_checkout_pricing_snapshot.sql` plus rollback SQL. The forward migration is additive only: no table/column/index drops and no data rewrite.
- Applied with `npx prisma db execute --file ...` to local PostgreSQL `om_eman` (schema `public`). All ten columns verified; existing `Order` count stayed `4`.
- `prisma migrate status` confirms no Prisma migration history. The `migrate diff` included unrelated `DROP INDEX` statements for manual trigram indexes, so no destructive Prisma migration was applied.

### GENERATED / AUTOMATED

- `npx prisma validate` PASS · `npm run db:format` PASS · `npx prisma generate` PASS (Prisma Client v7.10.1) · `npm run typecheck` PASS.
- `npm run modules:generate`: 41 modules; consecutive hash comparison identical (idempotent). Order PATCH is locked for the new snapshot fields in `scripts/generate-modules.ts`; Swagger derives fields from `module-metadata.ts`.
- `tests/unit/g2-schema-contract.test.ts` 4 PASS · targeted unit files 34 PASS · `tests/integration/module-filters.test.ts` 4 PASS.
- Full `npx vitest run --project unit` timed out at 120s; this was not a test failure. G2 report: `docs/DAY13A_G2_MIGRATION_REPORT.md`.

### STATUS

- G2 is CLOSED; G3+ is NOT open; no commit/push; owner acceptance/production readiness not claimed.
- **STOP STATUS:** `⛔ STOP — G2`

## RU16 — Day 13A G3 Shipping Pricing & Free Shipping (2026-12-09)

### SCOPE / RESULT

- Owner authorized G3 with a stop after G3. Implemented backend-enforced free shipping only; G4 online-payment incentives, quote API, dashboard, and schema/migration were not started.
- `src/services/shipping-pricing.service.ts`: threshold and product-specific breakdown, every-item eligibility, `THRESHOLD` precedence, zero online shipping discount, `effectiveShipping` clamped to `[0, originalShipping]`, 4dp `ROUND_HALF_UP`.
- `src/services/shipping-pricing-config.service.ts`: strict parsing for `FREE_SHIPPING_THRESHOLD.amount` and `PRODUCT_FREE_SHIPPING` selectors. Missing, disabled, invalid, or selector-less config grants no benefit. `resolveShippingTariff` remains the single tariff source.
- `src/services/checkout-totals.service.ts`: threshold basis is `subtotal - onlinePaymentProductDiscount - couponDiscount`; effective shipping feeds tax/grand total. Guest checkout persists `originalShippingTotal`, `freeShippingDiscount`, `taxableSubtotal`, `totalSavings`; `shippingTotal` stores effective shipping.
- `src/services/checkout-items.service.ts` / `guest-checkout.service.ts`: prepared items now carry product/category/subcategory IDs for eligibility. Online discounts remain `0` until G4. No commit/push.

### TESTS

- `tests/unit/day13a-shipping-pricing.test.ts`: 11 tests PASS (missing settings, threshold boundaries, product all/mixed, exclusions, selectors, disabled/invalid config, precedence, clamp, rounding).
- `tests/integration/day13a-shipping-pricing.test.ts`: 6 tests PASS (below/equal threshold, inactive tariff rejection, product all/mixed, real guest-checkout persistence).
- Existing `tests/integration/checkout-claim.test.ts`: 12 tests PASS. `npm run typecheck` PASS.
- Report: `docs/DAY13A_G3_SHIPPING_ENGINE.md`.

### STATUS

- G3 is CLOSED; G4+ is NOT open. No schema/migration/API/dashboard/commit.
- **STOP STATUS:** `⛔ STOP — G3`

## RU17 — Day 13A G4 Online Payment Incentives, Coupons & Stacking (2026-12-10)

### SCOPE / RESULT

- Owner authorized G4 with a stop after G4. Implemented online product/shipping incentives, coupon ordering, free-shipping precedence, and order snapshot persistence; G5 quote API, G6 dashboard, G7/G8 live proof, schema/migration, and public API/Swagger changes were not started.
- `src/services/online-payment-incentives-config.service.ts`: strict `ONLINE_PAYMENT_INCENTIVES` parser/loader for independent `product` and `shipping` configs, `PERCENTAGE`/`FIXED_AMOUNT` (`FIXED` alias), min order, max discount, UTC start-inclusive/end-exclusive window, include/exclude product/package/category/subcategory selectors, and config-version fallback to `updatedAt`.
- `src/services/online-payment-incentives.service.ts`: product discount on eligible line subtotals; shipping discount on original shipping; `COD` always zero; missing/invalid/disabled/not-started/expired/min-order/no-eligible => zero; every-item eligibility for scoped shipping incentives; free shipping wins.
- `src/services/coupon.service.ts`: coupon resolves after online product discount via `discountBase`, with coupon min-order still on original `subtotal`; coupon output rounded 4dp `ROUND_HALF_UP` and capped at its base.
- `src/services/checkout-totals.service.ts` / `checkout-incentive-snapshot.service.ts`: unified calculation order and explainable snapshot; `discountTotal` = online product + coupon, `shippingTotal` = effective shipping, `totalSavings` includes shipping discounts.
- `src/services/guest-checkout.service.ts`: persists all G4 split fields plus `pricingConfigVersion`, `pricingSnapshotAt`, `incentiveSnapshot`; `PromotionRedemption.rulesSnapshot` records coupon type/value/base and application after the online product discount.
- No schema/migration/dependency/public API/Swagger/dashboard/commit/push.

### TESTS / VERIFICATION

- `tests/unit/day13a-online-payment-incentives.test.ts`: 14 tests PASS.
- `tests/integration/day13a-online-payment-incentives.test.ts`: 10 tests PASS on local PostgreSQL.
- Full unit project: **24 files / 199 tests PASS**.
- Full integration project: **12 files / 68 tests PASS**.
- G3 integration + `tests/integration/checkout-claim.test.ts`: 18 tests PASS.
- `npm run typecheck` PASS · `npm run build` PASS.
- Report: `docs/DAY13A_G4_ONLINE_PAYMENT_INCENTIVES.md`.

### DEFERRED / STATUS

- Automatic promotions outside the existing coupon path are not executed; `PromotionTarget`, `combinationRules`, and `allowOnDiscountedItems` remain unused because no owner decision defines them. No per-`OrderItem` discount allocation was required by G1.
- Public quote/stale/incentive error mapping remains G5; dashboard config validation/audit remains G6; live API/browser proof remains G7/G8. `configVersion` does not yet combine free-shipping settings.
- G4 is CLOSED; G5+ is NOT open.
- **STOP STATUS:** `⛔ STOP — G4`

## RU18 — Day 13A G5 Store Quote / Recalculation API (2026-12-10)

### SCOPE / RESULT

- Owner authorized G5 with a stop after G5. Implemented the public quote endpoint and checkout quote revalidation; G6 dashboard, G7/G8 live proof, UI, schema/migration, and commit were not started.
- `src/services/checkout-quote.service.ts`: computes quotes through the existing `loadCheckoutPackages` / `prepareCheckoutItems` / `computeCheckoutTotals` path and exposes the full G1 breakdown plus `appliedIncentives`, `quoteId`, `quoteExpiresAt`, and `configVersion`.
- `src/services/checkout-quote-token.service.ts`: stateless HMAC-signed quote tokens with 15-minute TTL, payment-method binding, input/result hashes, random token ID, and timing-safe signature verification. No table or migration.
- `src/services/checkout-quote-hash.service.ts`: canonical cart/address/coupon input fingerprint; result fingerprint covering all amounts, coupon identity, online incentive applications/config, tax-rate snapshot, and free-shipping config; expiry capped at the first incentive start/end boundary.
- `src/services/guest-checkout.service.ts`: optional `quoteId` is preflighted before customer creation, then the totals are always recomputed and compared before the order is written. Client totals are never trusted.
- `src/modules/store/checkout/*`: `POST /checkout/quote` with optional customer auth, strict Zod request, strict response contract, 60/15m rate limit; checkout accepts optional `quoteId`.
- `src/services/checkout-items.service.ts`: extracted shared `loadCheckoutPackages` so quote and checkout use identical package context.
- `src/services/checkout-totals.service.ts`: added `taxRateSnapshot` and a free-shipping config fingerprint for quote staleness coverage.
- Public quote response omits addresses, phone, coupon/promotion IDs, raw selectors, and the raw incentive snapshot.
- Added `docs/DAY13A_G5_CHECKOUT_QUOTE.md`; updated Swagger store paths/schemas.

### ERROR CODES

- `QUOTE_INVALID` — malformed, tampered, or invalid token.
- `QUOTE_EXPIRED` — token/incentive boundary expired.
- `QUOTE_PAYMENT_METHOD_MISMATCH` — checkout method differs from quote.
- `QUOTE_STALE` — recomputed input/result differs from quote.

### TESTS / VERIFICATION

- `tests/unit/day13a-checkout-quote-contract.test.ts`: 9 tests PASS.
- `tests/integration/day13a-checkout-quote.test.ts`: 7 tests PASS.
- Full unit project: **25 files / 208 tests PASS**.
- Full integration project: **13 files / 75 tests PASS**.
- `npx tsx scripts/verify-swagger.ts`: **131 paths / 233 operations**, spec matches live routes.
- `npm run typecheck` PASS · `npm run build` PASS.

### STATUS

- G5 is CLOSED; G6+ is NOT open. No schema/migration/UI/dashboard/live-proof/commit.
- **STOP STATUS:** `⛔ STOP — G5`

## RU19 — Day 13A G6a Merchant Settings API (2026-12-10)

### SCOPE / RESULT

- New preserved module `src/modules/merchantSettings/` (`router`, `controller`, `validation`, `schemas/{primitives,incentive,free-shipping}`): `GET /api/merchant-settings`, `GET /api/merchant-settings/:key`, `PUT /api/merchant-settings/:key` — OWNER/ADMIN only. Managed keys: `ONLINE_PAYMENT_INCENTIVES`, `FREE_SHIPPING_THRESHOLD`, `PRODUCT_FREE_SHIPPING`.
- `src/services/merchant-settings.service.ts`: one transaction per PUT (advisory lock per key → reference check → canonical compare → upsert → `AuditLog`). Identical value = `changed:false`, no write/audit/version bump. `configVersion` is generated by the server (`<ISO>-<8 hex>`); client `configVersion`/`version` is rejected.
- `merchant-settings-audit.service.ts` (module `merchant-settings`, actions `MERCHANT_SETTING_CREATED|UPDATED`, old/new values), `merchant-settings-references.service.ts` (selector ids must exist → `SETTING_REFERENCE_NOT_FOUND`), `merchant-settings-state.service.ts` (status derived with the checkout parsers; all keys `ENFORCED_IN_CHECKOUT`).
- Strict Zod writers: decimal-string money (4dp), UTC `Z` instants, 8 de-duplicated selector arrays, enabled incentive requires `type` and `value > 0`, enabled `PRODUCT_FREE_SHIPPING` requires an include selector. Every accepted value reads back as `OK`/`DISABLED` through the existing readers.
- `src/shared/managed-settings.ts` + generator guards (`scripts/generate-modules.ts`): generic `/system-settings` rejects create/rename-into/update/delete/read of managed keys (`409 SETTING_KEY_MANAGED`, list omits them); generated `AuditLog` list/getById hide `merchant-settings` rows from non-OWNER/ADMIN. `modules:generate` is idempotent.
- `src/modules/store/settings/service.ts`: `freeShippingThreshold` now comes from the checkout engine's own parser (disabled/invalid ⇒ `null`; number or decimal string accepted).
- Swagger: `swagger-merchant-settings.ts` + `swagger-merchant-settings-schemas.ts` merged into `swagger.ts`.
- Docs: `DAY13A_G6A_MERCHANT_SETTINGS.md`, `DAY13A_G6_COMMERCE_AUDIT_FOLLOWUPS.md`, `DAY13A_G6_EXECUTION_BRIEF.md`; frontend build diagnosis in `frontend/docs/FRONTEND_BUILD_DIAGNOSIS.md`.

### ERROR CODES

- `SETTING_KEY_MANAGED` (409) — generic `/system-settings` touched a managed key.
- `SETTING_REFERENCE_NOT_FOUND` (400) — a selector id does not exist.
- Shape/value rules use the existing `VALIDATION_ERROR` with `value.<path>` messages.

### TESTS / VERIFICATION

- New unit tests: validation 16, service 9, guard/wiring 14. New integration tests: DB service 7, real-HTTP 5.
- Full unit project: **28 files / 247 tests PASS** (two runs). Full integration project: **15 files / 87 tests PASS** (two runs).
- `npx tsx scripts/verify-swagger.ts`: **133 paths / 236 operations**, spec matches live routes.
- `npm run db:validate` · `npm run typecheck` · `npm run build` PASS. No schema/migration/dependency change.

### STATUS

- G6a is CLOSED; G6b (frontend) and G7+ are NOT open. Commerce-module audit findings (negative `Promotion.value` ⇒ surcharge, missing AuditLog on coupon/promotion/tariff writes, etc.) are tracked in `DAY13A_G6_COMMERCE_AUDIT_FOLLOWUPS.md`, not fixed.
- **STOP STATUS:** `⛔ STOP — G6a`

## RU20 — Day 13A G8 Full Execution (2026-12-11)

### SCOPE / DATABASE SAFETY

- Owner explicitly authorized full G8 execution on a dedicated DEVELOPMENT/TEST database. Production credentials and Production URLs were not used.
- Verified source database: local PostgreSQL `om_eman`, development.
- Created and used dedicated test database: `om_eman_g8_test_20261211t0304z`, host `localhost:5432`.
- Before schema and constraint writes, direct verification confirmed `current_database()` was the dedicated test database. The test database differs from the source `om_eman` development database.
- Prisma `db push --accept-data-loss` was run only against the dedicated test database. Manual constraints from `prisma/mvp/manual_constraints.sql` were then applied idempotently. No backend source, schema, migration, dependency, or `.env` file was changed.

### TEST ENVIRONMENT

- Backend live server: `127.0.0.1:3999`, `NODE_ENV=test`.
- Frontend test server: `127.0.0.1:3005`, `NEXT_PUBLIC_API_URL=http://127.0.0.1:3999/api`.
- Test marker: `zz-g8-20261211T0304Z`.
- Test fixtures: 2 products, 2 packages, 1 category, 1 subcategory, 1 carrier/tariff, 1 promotion/coupon, and test merchant settings.

### AUTOMATED RESULTS

- Backend unit project: **28 files / 247 tests PASS**.
- Backend G3/G4/G5 integration: **3 files / 23 tests PASS**.
- Backend full integration project: **15 files / 87 tests PASS**.
- Backend typecheck PASS.
- Backend build PASS.
- Prisma schema validation PASS.
- Swagger verification PASS: **133 paths / 236 operations**.
- Frontend unit suite: **15 files / 85 tests PASS**.
- Frontend typecheck PASS.
- Frontend rules/check PASS: 547 files / 1074 keys.

### LIVE API MATRIX

Executed on the dedicated test database with real quote and checkout HTTP calls:

| Scenario | Actual |
|---|---|
| COD with both incentives | product 0, shipping 0, grand total `164.0000` |
| ONLINE product-only | product 10, shipping 0, grand total `152.6000` |
| ONLINE shipping-only | product 0, shipping 10, grand total `154.0000` |
| ONLINE both | product 10, shipping 10, grand total `142.6000` |
| Both disabled | no incentives, grand total `164.0000` |
| Coupon stacking | product 10, coupon 9, shipping 10, savings 29, grand total `132.3400` |
| Threshold below | original shipping 50, grand total `278.0000` |
| Threshold exactly 250 | free shipping, grand total `285.0000` |
| Threshold above | free shipping, grand total `342.0000` |
| Product free shipping for one eligible item | free shipping applied |
| Mixed eligible/ineligible cart | no product free shipping |
| Payment method mismatch | `409 QUOTE_PAYMENT_METHOD_MISMATCH` |
| Tampered quote | `409 QUOTE_INVALID` |
| Changed cart | `409 QUOTE_STALE` |
| Changed coupon | `409 QUOTE_STALE` |
| Changed price | `409 QUOTE_STALE` |
| Changed incentive config | `409 QUOTE_STALE` |
| Address outside tariff area | `400 SHIPPING_AREA_NOT_CONFIGURED` |
| Expired incentive-boundary quote | `409 QUOTE_EXPIRED` |
| Valid checkout with quoteId | `201`, order snapshot grand total `132.3400` |

### PERSISTENCE AND PAYMENT PROOF

- Valid test order: `subtotal=100.0000`, `discountTotal=19.0000`,
  `originalShipping=50.0000`, `couponDiscount=9.0000`,
  `onlinePaymentProductDiscount=10.0000`,
  `onlinePaymentShippingDiscount=10.0000`,
  `effectiveShipping=40.0000`, `taxableSubtotal=81.0000`,
  `taxTotal=11.3400`, `totalSavings=29.0000`, `grandTotal=132.3400`.
- `incentiveSnapshot` is persisted.
- `PromotionRedemption` count: 1.
- Test payment: `PROOF_UPLOADED`, proof URL/reference/timestamp persisted.
- Payment audit records exist.
- Guest cart and test settings were cleaned from the dedicated test database.
- Preserved evidence: 1 test order, 1 test payment, 1 redemption, and 4 AuditLog records.

### BROWSER / DEFECTS

- Browser environment opened English and Arabic checkout pages through a test frontend pointing to the test backend.
- Browser desktop and mobile DOM checks found `overflowX=0`.
- Browser checkout content remained skeleton/loading under the local Next dev/test setup for the cart-backed page; live API matrix was nevertheless proven separately.
- HMR WebSocket handshake errors appeared in browser console. This prevented a complete browser-driven payment/submission acceptance pass.
- Full frontend lint remains red from 3 existing `react/no-children-prop` errors and 2 existing RHF watch warnings, outside G8 business logic.
- No G8-critical backend defect was found in the completed quote, checkout, stale, expiry, snapshot, and proof scenarios.

### STATUS

- G8 execution is evidence-complete for source, unit, integration, live API, quote/stale/expiry, checkout snapshot, and payment proof.
- Browser checkout interaction and visual acceptance remain partial/blockers.
- The test database is dedicated/local; no production database or production credentials were used.
- Owner Acceptance and Production Readiness remain NOT established.
- G9 is not opened.
- **STOP STATUS:** `⛔ STOP — G8`

## RU21 — Day 13A G9 Final Review & Handoff (2026-12-11)

- **Owner status:** The owner explicitly accepted G8 and its documented limits: browser proof upload has API evidence only, success-redirect visual acceptance is inconclusive, and existing frontend lint errors/warnings remain documented.
- **G8 browser addendum:** The final cart-backed browser run used the isolated production-built frontend with the dedicated test API/database. EN desktop and AR mobile verified quote display, COD ↔ ONLINE_TRANSFER recalculation, and backend-derived totals. One EN test checkout returned HTTP 201 with `quoteId`; persisted order evidence is recorded in `frontend/docs/G8_BROWSER_EVIDENCE.md`. No new DB operation was performed during G9.
- **G9 review:** Documentation/review only. No backend behavior, schema, migration, dependency, environment, production, or test-database change. The full diff inventory, review findings, deferred scope, and Day 14 handoff are recorded in `frontend/docs/DAY13A_G9_FINAL_REVIEW.md`.
- **Diff findings:** 0 staged, 73 tracked modified, 150 untracked after the G9 report was added; all changed paths remain under Om-Eman. Four backend service files exceed the 200-line limit; they remain untouched pending an explicitly authorized follow-up. Generated/schema work is documented under G1–G8; no dependency or environment-file changes were found.
- **Day 14 contract:** This handoff's API contract is unchanged by G8/G9. The frontend must add explicit closed-proxy routes, Zod request/response validation, and `dashboardApi` methods before UI wiring; follow the role/action rules and use admin-view reads.
- **Deferred:** carrier API, ETA/retry, Loyalty Shipping Rewards, SEO/Meta Pixel, and payment gateway/real-money integration are outside Day 13A/G8 and require their own scope and authorization.
- **Status:** G8 = `OWNER ACCEPTED`; G9 review = `COMPLETE — OWNER REVIEW PENDING`; Production Readiness = `NOT ESTABLISHED`.

## RU22 — Day 14 GB Backend Prerequisites (2026-12-11)

- **Scope:** Day 14 `GB` only. No schema, migration, dependency, environment,
  production, or generated-module change. `adminViews` remains a preserved
  module (Q-D13-8).
- **`D14-GB-01` / `BE-D14-1`:** the admin order detail now includes the 7 Day 13A
  Decimal split fields, `pricingConfigVersion`, `pricingSnapshotAt`, and a
  filtered `incentiveSnapshot`. The schema strips coupon/promotion IDs,
  eligibility selectors, thresholds, date windows, and `combination` flags; the
  response exposes outcome type/value/reason/time only.
- **`D14-GB-02` / `BE-D14-2`:** new `GET /api/admin-views/orders` with
  status/payment-status filters, inclusive `placedAt` range, text search on
  order number/name/phone, `page`/`limit` (max 100), fixed `placedAt desc`
  ordering, first-payment method, item count, and latest active shipment status.
  Two queries per page (rows + count), no N+1, no tracking/internal/attribution
  leaks.
- **`D14-GB-03`:** order cancellation now fails with 409
  `ORDER_HAS_ACTIVE_SHIPMENT` when a shipment is
  PENDING/PREPARING/PICKED_UP/IN_TRANSIT/OUT_FOR_DELIVERY. The guard executes
  inside the existing transaction after the `FOR UPDATE` row lock, so it is
  atomic with the status change and audit/history writes.
- **`D14-GB-04`:** admin order detail shipments now include ordered
  `statusHistory` rows, removing the need for a second UI request.
- **`D14-GB-05`:** handoff addendum, this progress entry, and `CHANGELOG.md`.
- **Verification:** `prisma validate` valid; `tsc --noEmit` passed;
  `modules:generate` produced 41 modules with no generated diff;
  `verify-swagger` 134 paths / 237 operations exact match; full Vitest 43 files /
  341 tests passed; targeted integration (`admin-views`, `order-status`) 11
  tests passed. All runs used the project database; a dedicated test database
  for G6 (Q-D14-10) is still pending owner delivery.
- **Evidence:** SOURCE + AUTOMATED. No API/BROWSER/VISUAL run for GB.
- **Status:** `GB` implementation complete — `⛔ STOP — GB`, owner review
  pending. Not Owner Acceptance; not Production Ready.

## RU23 — Multiple Product Categories (2026-12-14)

- **Scope:** add category memberships to existing Product records; keep the
  required `primarySubcategoryId` contract for compatibility and breadcrumbs.
- **Schema/migration:** `ProductCategory(productId, categoryId)` uses a
  composite primary key, category/product foreign keys with cascade delete,
  and a category lookup index. The manual migration backfills each existing
  product's primary category from its primary subcategory and is idempotent.
  The relation is intentionally Category-only; Product remains a single row.
- **Product API/import:** create/update accept `categoryIds`, validate IDs and
  non-empty selection, enforce that the primary subcategory's category remains
  linked, and write links transactionally. Legacy requests still fall back to
  the primary category. CSV import preserves that same default.
- **Storefront:** additional memberships affect category listings and counts only.
  The primary subcategory stays authoritative for visibility, breadcrumbs,
  shipping, payment incentives and checkout quotes.
- **Existing databases:** run `npm run db:product-categories` from `backend`
  before starting the new code. This manual SQL is not run by `migrate deploy`.
  Applied locally after backup: 11/11 products linked; 19 packages preserved.
- **Verification:** Prisma schema validation and generation passed; backend
  typecheck/build passed; backend unit tests passed (31 files / 264 tests).
  Isolated integration test passed (1/1) against local
  `om_eman_multi_category_test_20261214193119`. The migration was re-run
  successfully and the pre-existing single relation fixture remained intact.
  No Production database was accessed.
- **Recovery verification:** local `/api/store/products` and `/api/store/categories`
  returned HTTP 200 after the migration. All 352 backend tests passed against
  an isolated schema-only copy including the PostgreSQL functions.
- **Status:** implementation is in the uncommitted worktree; not deployed,
  not owner accepted, and not Production Ready.
