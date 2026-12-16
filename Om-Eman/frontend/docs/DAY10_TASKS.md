# اليوم 10 — تثبيت Day 9 + كتابة المنتج الأساسية (Create/Edit) — تاسكات التخطيط

> آخر تحديث: 2026-11-28. **حالة المستند: G8 FINAL REVIEW & HANDOFF COMPLETE WITH FINDINGS — NOT OWNER ACCEPTED — NOT PRODUCTION READY.**
> **المراجع المستقل:** Claude (بتكليف المالك). **المنفّذ المقترح:** GLM. **المالك:** صاحب القرار في فتح كل Gate والشكل والحركة.
> **الخط المتبع:** `AGENTS.md` → `FRONTEND_TASKS_10_DAYS.md §0.3` → `REVIEW_DAY8.md` → `DAY9_TASKS.md` → `PROGRESS.md §§62–§72` → `PROGRESS.md §§74–§84` (الحالة الحالية) → **هذا الملف**.
> المسارات نسبية لـ `Om-Eman/frontend/` إلا لو ذُكر الباك. هذا ملف التخطيط الأصلي: **لا يفتح Gate بذاته، ولا يسمح بكود/باك/DB/env/deps/commit.** التنفيذ تم تحت Gates منفصلة موثّقة في `PROGRESS.md §§74–§83`؛ G8 كان مراجعة/توثيق فقط بلا إصلاحات كود.
> **ترقيم:** Day 9 الفعلي = أول يوم Dashboard. Day 10 هنا = **الدفعة الثانية من الداشبورد**. الإطلاق + `D15-SEO-SITEMAP` + `D15-PRODUCT-MULTI-SUBCATEGORY` يفضلوا يوم 15.

---

## 0) قواعد التعامل (موروثة من DAY9_TASKS §0 — لا تتكرر بالكامل)

1. قبل أي Gate: اقرأ `AGENTS.md`، `PROGRESS.md §72`، هذا الملف، وافحص `git status`. تحقق من إذن مالك **باسم Gate بعينه**. أي تعارض ⇒ STOP.
2. منفّذ واحد، Gate واحدة في المرة: قايمة ملفات بلا كود ⇒ تنفيذ ⇒ فحوص (كل أمر لوحده) ⇒ مراجعة diff/untracked ⇒ تحديث `PROGRESS.md` ⇒ تسليم ⇒ STOP.
3. **قاعدة الفصل (غير قابلة للتفاوض):** `SOURCE` ≠ `AUTOMATED` ≠ `API` ≠ `BROWSER (DOM)` ≠ `VISUAL (لقطات اتفحصت فعلًا)` ≠ `OWNER ACCEPTED` ≠ `PRODUCTION READY`. أي PASS لازم له ملف دليل. **لقطة موجودة ولم تُفحص = NOT TESTED.**
4. الأمان: التوكن httpOnly فقط، `baseApi` ممنوع للداشبورد، proxy بـ allowlist **مغلقة**، لا رسالة خام من الباك، لا قيم أسرار في أي تقرير.
5. لا KPIs ولا بيانات مفبركة. لا UI على endpoint ناقص في الباك. لا dependencies. الملفات ≤150 (حد 200).
6. **working tree متسخ.** خط الأساس G8 قبل مزامنة الوثائق: `git status --short` = 70 مدخل، `--untracked-files=all` = 116 مدخل؛ الأرقام النهائية بعد المزامنة في `PROGRESS.md §84`. ممنوع reset/checkout/clean/stash. قرار commit للمالك فقط (§9 Q-D10-3).

---

## 1) خلاصة تدقيق Day 9 (مستقل — بأدلة)

> التفصيل الكامل في `PROGRESS.md §72`. هنا النتيجة اللي بتحكم خطة اليوم 10.

### 1.1 الحكم

**`Day 9 accepted with known limitations` — لكن بشرط تصحيح 4 عيوب High قبل البناء فوقها.** الـ SOURCE والـ AUTOMATED سليمين (أعدت `lint` / `check` 354 ملف·631 مفتاح / `tsc` = EXIT 0 بنفسي). الخطر الحقيقي: **G7 سجّل PASS لحاجات لقطاته نفسها بتكذّبها**، وفي عيوب runtime مش مسجّلة بدقة.

### 1.2 العيوب المؤكدة (كلها بدليل مصدر + أدلة G7)

| ID | الشدة | العيب | الدليل |
|---|---|---|---|
| **D9-A1** | **High** | **أي تحميل مباشر لصفحة محمية بيرجّع المستخدم لـ `/dashboard`.** `EmployeeMenu` (جوه Topbar على كل صفحة) بينادي `useAdminLogin()`، والـ hook فيه `useEffect(() => { if (session.data) router.replace("/dashboard") })` المقصود بيه صفحة الدخول بس. بعد الـ hydration والـ session يوصل ⇒ bounce. وبعدها `usePathname()` يرجّع `/dashboard` فكل `router.push` من الـ Toolbar يروح `/dashboard?...` | `hooks/useAdminLogin.ts:57-59` + `EmployeeMenu.tsx:18`؛ G7 `auth2.json`: `noResults/outOfRange/search/sort/pagination` كلها `path=/ar/dashboard`، و`sort.path=/ar/dashboard?sortBy=nameEn` بالظبط؛ طلبات `/api/session` متكررة؛ لقطة `d9-products-360-ar.png` بتعرض **صفحة الـ overview** رغم إن الـ DOM سجّل `path=/ar/dashboard/products, rows:10` |
| **D9-A2** | **High** | **الـ Sidebar على الديسكتوب بعرض 100%.** `Sidebar` فيه `w-full` ثابت، وبيتغيّر لـ `w-20` بس عند الطي؛ مفيش عرض ثابت للحالة المفتوحة داخل `flex items-start`. المحتوى بيتضغط والصفحة بتعمل overflow أفقي | `Sidebar.tsx:40-42` + `DashboardShell.tsx:33-40`؛ G7 `productsPopulated.overflow = {scrollWidth:1822, innerWidth:1440}`؛ لقطتا `d9-shell-desktop-ar.png` و`d9-products-populated-ar.png` (فحصتهم بصريًا: الـ sidebar ممدود ~1400px والمحتوى مقصوص عند الحافة). **G7 سجّل `D9-SHELL-DESKTOP` و`D9-PRODUCTS-POPULATED` = PASS** |
| **D9-A3** | **High** | **مفتاح React مكرر.** `ProductsToolbar` و`ProductTable` أخوين بنفس `key={productsPath}`. React نفسه بيحذّر إن ده ممكن يكرر/يحذف عناصر | `ProductsSection.tsx:121-126`؛ console: `Encountered two children with the same key … products?page=1&limit=20…` (×8 في `auth2.json`) |
| **D9-A4** | **Medium→High** | **noindex + title صفحة الدخول مش مطبّقين.** `login/metadata.ts` موجود لكن `login/page.tsx` مفيهوش `export { generateMetadata }` فالـ metadata يتيتّم. **PROGRESS §66 ادّعى العكس** | `login/page.tsx` (22 سطر بلا re-export)؛ HTTP حي: `<title>` = عنوان الموقع الافتراضي، ولا `<meta name="robots">` في HTML الدخول. (`robots.txt` بيمنع الزحف بس، مش الفهرسة) |
| D9-B1 | Medium | خطأ console: `Route "/[locale]/dashboard": uncached data … outside of <Suspense>` (صفحة الـ overview بتنادي `requireEmployee()` من غير boundary خاصة بيها) + **3 نداءات `/auth/me` لكل تحميل** (layout + page + `/api/session` من العميل) | `(protected)/page.tsx:27`، `layout.tsx:12`، `useGetEmployeeSessionQuery` في `EmployeeMenu`؛ `auth2.json` |
| D9-B2 | Medium | `D9-GUARD-ALLOWLIST` اتسجل **FAIL غلط**. spec الـ G2 نفسه بيقول «مسار خارج الـ allowlist ⇒ 403/404». `/api/admin/employees` → 404 `ROUTE_NOT_ALLOWED` **هو النجاح**. (أعدت الاختبار: `GET /employees`=404، `POST /products`=405، بدون cookie الباقي 401.) | `DAY9_TASKS §6 G2 field 9`؛ curl حي |
| D9-B3 | Medium | **G8 ما أنجزش نطاق الـ docs sync بتاعه:** `AGENTS.md` لسه `[planned]` للـ `(Dashboard)` و`app/api` و`Sheet/Table` و"store no slices"، و`DAY9_TASKS.md` رأسه لسه "NO GATE OPENED"، و`FRONTEND_TASKS_10_DAYS.md`/`REVIEW_DAY8.md` ما اتحدّثوش | `git diff --stat`: `DAY9_TASKS.md` سطر واحد + `PROGRESS.md` بس |
| D9-B4 | Medium | **اعتماد المالك البصري لـ G4/G5** اتسجّل وقت `owner_count:0` (§66–§69 بيقولوا الدخول مستحيل)، وعيب D9-A2 ظاهر فقط على الـ sidebar المفتوح بعد دخول فعلي. مصدر الاعتماد مش قابل للتحقق ⇒ **يُعاد تأكيده بعد الإصلاح** | `PROGRESS §66-§69` مقابل `§70` (`OWNER=1`) |
| D9-B5 | Medium | `EmployeeMenu` بيسحب `useAdminLogin` كامل (session query + redirect + login mutation) عشان زرار خروج. تعارض مسؤوليات (SRP) وهو **سبب D9-A1** | `useAdminLogin.ts` 128 سطر |
| D9-B6 | Medium | `adminError` مفيهوش `FORBIDDEN` و`AUTH_REQUIRED` و`CONFLICT` و`NOT_FOUND`/`PRODUCT_NOT_FOUND` و`FOREIGN_KEY_ERROR` (كلها أكواد باك فعلية) — لازمة لأي كتابة | `lib/adminError.ts` مقابل `backend/src/middlewares/role.middleware.ts`, `shared/errors/prisma-error.mapper.ts` |
| D9-C1 | Low | كود ميت: `dashboardApi.getAdminProducts` + `useGetAdminProductsQuery` + `adminProductListUrl` + `IAdminProductListArgs` + مسار `/api/admin/products` غير مستخدمين من أي UI (القراءة RSC) — مخالف AGENTS §1.12 | grep: صفر مستهلك |
| D9-C2 | Low | الـ breadcrumb بيعرض «صفحة» لأي segment غير `dashboard` (لقطة: «لوحة التحكم / صفحة» على المنتجات) | `DashboardBreadcrumb.tsx:20` |
| D9-C3 | Low | قايمة الترتيب فيها 19 حقل منهم حقول بحث داخلية (`searchText`, `searchKeywords`, `searchName*Normalized`) | `ProductsToolbar.tsx:105-109` |
| D9-C4 | Low | `role="menu"` على `EmployeeMenu` بدون إدارة أسهم الكيبورد (نمط ARIA ناقص) | `EmployeeMenu.tsx:71-82` |
| D9-C5 | Low | رسالة خطأ الدخول بتتكرر 4 مرات (banner + تحت كل حقل + toast) | لقطة `d9-login-invalid-ar.png` |
| D9-C6 | Low | `ProductsSection` بيبني ~70 سطر labels داخل الـ RSC (145 سطر، قرب الحد الناعم) | `ProductsSection.tsx:59-113` |
| D9-C7 | Low | الحارس بيرجّع HTTP 200 + redirect مُبثّ (`meta refresh`) مش 307 — بدون تسريب محتوى (0 تطابق لأسماء منتجات في HTML) ومقبول مع Suspense، موثّق فقط | curl حي |

**مؤكَّد سليم:** لا توكن في client/URL/log · cookie `httpOnly/lax/path=/` · لا استيراد متبادل ECommerce↔Dashboard · لا `any`/cast/storage/`baseApi` في الداشبورد · لا ألوان خام · أكبر ملف 145 سطر · `ar`=`en` (631) · لا تغيير deps · proxy GET-only مغلق.

### 1.3 دين تقني وأثره على Day 10

| الدين | يوقف Day 10؟ |
|---|---|
| D9-A1/A2/A3/A4 | **نعم** — أي فورم/جدول فوقهم هيتختبر على صفحة بتتحوّل ومقصوصة. يُصلَح في **G1** |
| D9-B1/B5/B6 | **نعم جزئيًا** — B5 جزء من A1؛ B6 لازم قبل أي mutation (G3) |
| D9-B2/B3/B4 | لا — وثائق/إعادة تصنيف؛ بتتقفل في G0/G8 |
| D9-C* | لا — اختياري داخل G1 بقرار المالك |
| باك: no-revoke، no login rate-limit (BE-5)، STAFF read (BE-6)، لا KPIs (BE-7) | لا — موثّقين، خارج الفرونت |
| باك: **`search_products` بيعتمد على `Product.searchText`** | **نعم للفورم** — منتج بدون `searchText` **مش بيظهر في بحث المتجر** (§4) |

---

## 2) تعارضات الخريطة مقابل الواقع (موثّقة — مفيش إعادة كتابة صامتة)

| # | الخريطة | الواقع | التوصية (قرار المالك) |
|---|---|---|---|
| **C1** | `DAY9_TASKS §1.2`: يوم 10 = فورم منتج + باكدجات + صور + aliases + bundle **و** CRUD أقسام | محتاج `BE-4` (relations/aggregates) + تجربة Cloudinary حية + revoke المفتاح (على المالك) + Q4 (الباك مش بيتفتح بالتوازي) + عيوب Day 9 مفتوحة. حجم واقعي ≈ 4–5 أيام | **قسّم:** Day 10 = تثبيت + **منتج أساسي (Create/Edit بحقوله الأساسية فقط)**. باكدجات/صور/aliases/bundle/أقسام ⇒ **Day 11 (كتالوج مكتمل)**، ثم طلبات/مدفوعات تتأجل يوم. *توصية فقط؛ الجدول الأصلي ما اتعدّلش.* |
| **C2** | `FRONTEND_TASKS §اليوم 3` (Dashboard: الكتالوج الكامل) تاريخي | مغطّى بـ C1 | مرجع محتوى شاشات فقط |
| **C3** | يوم 11 طلبات/مدفوعات | `BE-2`/`BE-3` MISSING (تغيير حالة الطلب وتأكيد الدفع خام) | لا بناء UI عليها؛ المالك يقرر توقيت شغل الباك (Q-D10-9) |
| **C4** | `DAY9_TASKS G8` بيطلب sync لـ `AGENTS.md` | لم يُنفَّذ (D9-B3) | يتنفّذ في **G0** (وثائق فقط) |
| **C5** | `AGENTS §13`: الأدوار `OWNER`/`ADMIN` | الباك فيه `STAFF` كمان | يتحدّث في G8 |

---

## 3) هدف اليوم 10

### 3.1 الهدف (قابل للقياس)

> **في نهاية Day 10: موظف بدور OWNER أو ADMIN يقدر من الداشبورد (1) يفتح قائمة المنتجات من أي رابط مباشر بدون ما يتحوّل، (2) ينشئ منتجًا جديدًا بحقوله الأساسية، (3) يعدّل منتجًا موجودًا، (4) (اختياري) يؤرشفه/يفعّله — والمنتج بعد الحفظ بيظهر في بحث المتجر. وكل ده بجلسة httpOnly، بصلاحيات متحقق منها بالباك، وبأدلة متصفح فعلية.**

**ليه ده الأول:** Day 9 سلّم قراءة بس. الفورم هو أقل خطوة ليها قيمة تشغيلية (المالك يقدر يضيف منتج من غير Swagger/CSV)، وبتثبّت **نمط الكتابة** (mutation + validation + أخطاء + invalidation) اللي كل الأيام الجاية (أقسام، طلبات، عروض) هتنسخه.

**بيبني على:** `adminFetch`/`requireEmployee`/`dashboardApi`/proxy بـ allowlist/`Table`/`Pagination`/`Sheet`/`ProductsSection`/`adminProduct` Zod/`Badge`/`Input`/`Button`/`EmptyState`/`ErrorState` + نمط RHF+Zod من login الموظف.

### 3.2 خارج النطاق صراحةً

باكدجات/أسعار · صور/Cloudinary · aliases · bundle components · CRUD أقسام · **حذف نهائي للمنتج (DELETE)** · bulk/export/CSV UI · فلتر حالة/قسم (BE-1) · أعمدة صورة/سعر (BE-4) · طلبات/مدفوعات/عملاء/تقارير · dark mode · أي تعديل باك/DB/env · logout/revoke · rate-limit login · KPIs · production seal · sitemap.

---

## 4) قيود وأسئلة مفتوحة تحكم التصميم

1. **`searchText`:** `search_products` (`backend/prisma/mvp/manual_constraints.sql:172,246,261`) بيقرأ `Product.searchText` (trigram). الـ CRUD العام بيقبله `optional`، **والـ CSV import بس هو اللي بيحسبه.** فورم بدون حل = **منتج غير قابل للبحث**. خيارات (Q-D10-2): (أ) **توصية:** الباك يشتقّها وقت create/update (طلب باك صغير `BE-10`) والفورم ما يبعتهاش؛ (ب) الفرونت يحسبها بنفس دالة الـ import (تكرار منطق + خطر تباين)؛ (ج) نسيبها null ونوثّق «غير قابل للبحث لحد BE-10». **G4 لا يبدأ قبل حسم Q-D10-2.**
2. **`primarySubcategoryId` إلزامي:** الفورم محتاج قايمة subcategories (قراءة عامة، paginated ≤100، و`q=<categoryId>` حل مؤقت). تتجلب في RSC وتتمرّر كـ props — **بدون proxy قراءة جديد**.
3. **المنتج بدون باكدج منشور = 404 في المتجر.** المنتج المنشأ في Day 10 هيبقى `DRAFT` افتراضيًا وبنص صريح في الواجهة إنه «لا يظهر في المتجر حتى إضافة باكدج منشور» (Day 11). **لا نخلّي المستخدم يفتكر إنه اتنشر.**
4. **DELETE خام وبيحذف نهائيًا.** غير معروض في Day 10؛ الأرشفة (`status=ARCHIVED` + `archivedAt`) هي البديل.
5. **الأدوار:** الكتابة OWNER/ADMIN بالباك؛ STAFF بيقرأ بس. ما فيش حسابات ADMIN/STAFF/معطّل حاليًا (`OWNER=1, ADMIN=0, STAFF=0`) ⇒ **أي اختبار أدوار محجوب لحد ما المالك يجهّزها** (Q-D10-4). لا seeding من جهتنا.
6. **CSRF:** cookie `SameSite=Lax` بتمنع الـ POST عبر الموقع، لكن الكتابة عبر proxy لازم تضيف **فحص `Origin`/`Sec-Fetch-Site` same-origin** كحماية إضافية (G3).

---

## 5) الـ Gates

> كل Gate تقف لوحدها. **Required** = لازم لتحقيق الهدف · **Optional** = لو الوقت سمح بعد قفل اللي قبله نضيف · **Deferred** = مش في Day 10. تقدير الوقت لمطوّر واحد.

### Gate 0 — Preflight / Decisions / Docs Debt (docs only) — **Required** · ~0.5–1h

1. **الهدف:** تثبيت قرارات المالك، تسجيل baseline، وإغلاق دين الوثائق الموروث.
2. **الإذن:** `G0 — DAY 10 PREFLIGHT`.
3. **النطاق/المهام:**

| Task | P | الوقت | يعتمد على | الناتج | القبول | التحقق |
|---|---|---|---|---|---|---|
| D10-G0-01 تسجيل قرارات Q-D10-1..9 بنصها | P0 | 15m | — | سجل قرارات في `PROGRESS` | كل قرار بنصه، لا استنتاج | قراءة |
| D10-G0-02 baseline (HEAD + `git status` hash + عدّ المدخلات) | P0 | 10m | — | سطر baseline مؤرخ | يطابق `git status` الفعلي | أوامر مؤرخة |
| D10-G0-03 sync `AGENTS.md`: `(Dashboard)`/`app/api`/`Sheet`/`Table`/`adminFetch`/`dashboardApi`/`STAFF` + جدول الـ stack | P0 | 20m | — | `[planned]→[exists]` | يطابق الشجرة الفعلية | `grep` + مقارنة شجرة |
| D10-G0-04 تصحيح رأس `DAY9_TASKS.md` + جدول الأيام في `FRONTEND_TASKS_10_DAYS.md` + ملاحظة إغلاق في `REVIEW_DAY8.md` | P1 | 15m | — | وثائق متسقة | لا تناقض «NO GATE OPENED» | `grep` |
| D10-G0-05 إعادة تصنيف G7 في `PROGRESS` كملحق (A1/A2 FAIL، ALLOWLIST PASS) — **بدون حذف السجل القديم** | P0 | 15m | — | ملحق تصحيح | التصحيح مؤرَّخ ومشار له | قراءة |
| D10-G0-06 تأكيد env (قراءة فقط): الباك `:3002`، OWNER مزروع، حالة revoke من المالك | P1 | 10m | — | سطر بيئة | بدون قيم حساسة | `netstat`/curl |

4. **خارج النطاق:** أي مصدر/باك/DB/env/commit.
5. **ملفات:** `AGENTS.md`, `docs/PROGRESS.md`, `docs/DAY9_TASKS.md`, `docs/FRONTEND_TASKS_10_DAYS.md`, `docs/REVIEW_DAY8.md`.
6. **فحوص:** `git diff --check`، `git diff -- package.json package-lock.json` فاضي.
7. **متصفح:** لا.
8. **DoD:** كل التصحيحات مؤرخة؛ صفر مصدر؛ Q-D10-1..4 محسومة على الأقل.
9. **Handoff قبل G1:** تقرير G0 + موافقة المالك + قرار commit (Q-D10-3).
10. **STOP:** `⛔ STOP — Gate 0`

### Gate 1 — Day 9 Stabilization (source) — **Required** · ~4–5h

1. **الهدف:** إصلاح D9-A1..A4 + B1 + B5 (+ B6 جزئيًا) بأصغر تعديل ممكن.
2. **الإذن:** `G1 — DAY 10 DAY-9 STABILIZATION`. **اتصلح العيب = بسبب جذري مثبت، مش تخمين**: أول مهمة تأكيد السبب بتجربة (`D10-G1-00`).
3. **المهام:**

| Task | P | الوقت | يعتمد على | الناتج المتوقع | القبول | التحقق |
|---|---|---|---|---|---|---|
| D10-G1-00 إعادة إنتاج A1/A2/A3 في المتصفح قبل أي تعديل (دخول → تحميل مباشر `/ar/dashboard/products?q=x` → قياس `path`/`scrollWidth`/console) | P0 | 45m | حساب OWNER | ملف دليل «قبل» | السبب الجذري مثبت لكل عيب | CDP + لقطات **تتفحص** |
| D10-G1-01 فصل الخروج: `hooks/useAdminLogout.ts` جديد (mutation + resetApiState + toast + redirect) + `EmployeeMenu` يستخدمه + `useAdminLogin` يركّبه ويفضل الـ redirect-on-session للدخول فقط | P0 | 60m | G1-00 | لا `router.replace` ولا session query في الشل | تحميل مباشر لـ `/products?...` يفضل في مكانه؛ `/api/session` ما بيتنادش من الشل | CDP: `path` ثابت بعد 5ث؛ Network |
| D10-G1-02 عرض الـ sidebar: `w-full md:w-64` للمفتوح، `w-20` للمطوي (مع احترام twMerge) | P0 | 30m | G1-00 | sidebar بعرض ثابت على md+؛ الـ Sheet الموبايل كما هو | `scrollWidth ≤ innerWidth` عند 1440/1024/768؛ RTL + LTR | قياس + لقطة تتفحص |
| D10-G1-03 مفاتيح فريدة: `${productsPath}:toolbar` / `:table` | P0 | 10m | — | صفر تحذير duplicate key | console نضيف على المنتجات | CDP console |
| D10-G1-04 `login/page.tsx`: `export { generateMetadata } from "./metadata"` | P0 | 5m | — | `<title>` خاص + `<meta robots noindex>` | HTML الدخول فيه الاثنين | `curl` + grep |
| D10-G1-05 `requireEmployee` بـ `React.cache` + حدّ Suspense لصفحة الـ overview (نفس نمط صفحة المنتجات) | P1 | 45m | G1-00 | صفر خطأ «uncached data outside Suspense»؛ نداء `/auth/me` واحد للـ RSC | console نضيف + عدّ نداءات الباك | CDP |
| D10-G1-06 `lib/adminError.ts` + `messages`: `FORBIDDEN, AUTH_REQUIRED, CONFLICT, NOT_FOUND, PRODUCT_NOT_FOUND, FOREIGN_KEY_ERROR, VALUE_TOO_LONG` | P0 | 30m | — | مفاتيح `dashboard.errors.*` متطابقة ar/en | parity | `npm run check` |
| D10-G1-07 breadcrumb: label لكل segment من `dashboardNavLinks` | P2 | 30m | — | «لوحة التحكم / المنتجات» | قرار Q-D10-8 | لقطة |
| D10-G1-08 تقليص قايمة الترتيب لحقول مفهومة (nameAr/nameEn/slug/productType/status/isFeatured/publishedAt/createdAt/updatedAt) | P2 | 30m | — | قايمة أقصر؛ الـ enum في `validation` بدون تغيير | قرار Q-D10-8 | لقطة |
| D10-G1-09 حذف الكود الميت (`getAdminProducts` RTK + `adminProductListUrl` + `IAdminProductListArgs`) — **أو** تبريره كأساس G3 | P2 | 20m | قرار G0 | لا مستهلك يتيم | `grep` | `tsc` |

4. **خارج النطاق:** أي ميزة جديدة، تغيير شكل/ألوان/حركة، باك.
5. **ملفات:** `hooks/useAdminLogin.ts` (تعديل) · `hooks/useAdminLogout.ts` (جديد) · `components/Dashboard/Shell/{EmployeeMenu,Sidebar,DashboardShell,DashboardBreadcrumb}.tsx` · `components/Dashboard/Products/{ProductsSection,ProductsToolbar}.tsx` · `app/[locale]/(Dashboard)/dashboard/login/page.tsx` · `(protected)/page.tsx` · `lib/server/requireEmployee.ts` · `lib/adminError.ts` · `messages/{ar,en}.json`.
6. **تحذير معماري:** `LoginCard` لسه يحتاج `logout` في حالة «مسجّل دخول» ⇒ `useAdminLogin` يفضل يرجّعه (تركيب لا نسخ).
7. **فحوص:** `lint` · `check` · `tsc` · `build` (كل واحد لوحده) · parity · `git diff --stat` ≤ 14 ملف · `package.json` فاضي.
8. **متصفح:** مصفوفة G2 (القادمة) هي اللي بتثبت؛ هنا CDP «بعد» لنفس قياسات G1-00.
9. **DoD:** العيوب الأربعة مصلّحة بدليل قبل/بعد، صفر console error جديد، المتجر لم يتأثر (`grep` imports + build).
10. **Handoff قبل G2:** تقرير بجدول Task/ملف/دليل + diff reviewed + ملفات الأدلة بمسارها.
11. **STOP:** `⛔ STOP — Gate 1`

### Gate 2 — Day 9 Browser Re-verification (evidence only) — **Required** · ~2–3h (+ إجراءات المالك)

1. **الهدف:** تحويل FAIL/NOT TESTED الخاصة بـ Day 9 لدليل صادق بعد G1.
2. **الإذن:** `G2 — DAY 10 DAY-9 RE-VERIFICATION` + بيئة محلية مأذونة (`localhost:3001` — **مش** `127.0.0.1` بسبب HMR WebSocket).
3. **المهام:**

| Task | P | الوقت | يعتمد على | القبول |
|---|---|---|---|---|
| D10-G2-01 query routes: بحث ع/إن، ترتيب، صفحات، out-of-range، no-results — كل واحد: المسار النهائي + الصفوف + الـ Network | P0 | 40m | G1 | URL يفضل `/products?...`، الصفوف مطابقة |
| D10-G2-02 shell: sidebar مفتوح/مطوي · RTL/LTR · 1440/1024/768/360 · `scrollWidth ≤ innerWidth` · لقطات **تتفحص** | P0 | 40m | G1 | لا overflow؛ المحتوى ظاهر |
| D10-G2-03 mobile Sheet: فتح/Tab/Escape/focus restore · `dialogCount=1` | P0 | 25m | G1 | PASS بدليل |
| D10-G2-04 401 وسط الجلسة: cookie مُعبَث بيها ⇒ `TOKEN_INVALID` ⇒ رجوع للدخول مع رسالة مترجمة (من غير أي إجراء باك) | P1 | 20m | — | redirect + رسالة |
| D10-G2-05 console/Network: صفر error/duplicate-key/uncached | P0 | 20m | G1 | سجل نضيف |
| D10-G2-06 reduced-motion · 4 ثيمات (قيم `--primary` تتقاس صح) | P1 | 25m | — | PASS/FAIL بدليل |
| D10-G2-07 أدوار/معطّل/انتهاء طبيعي: **محجوب لحد ما المالك يجهّز الحسابات** — يتسجّل BLOCKED مش FAIL | P1 | 5m | Q-D10-4 | BLOCKED موثّق |
| D10-G2-08 مراجعة **بصرية** للقطات من المراجع + طلب اعتماد المالك | P0 | 20m | — | `OWNER VISUAL` منفصل |

4. **خارج النطاق:** إصلاح عيوب جوه الـ Gate (أي FAIL ⇒ بند مفتوح بإذن لاحق)، mutations.
5. **ملفات:** `PROGRESS.md` فقط (+ ملفات أدلة خارج المستودع).
6. **قواعد الأدلة:** ممنوع إيميل/توكن/كلمة سر؛ cookies كأعلام فقط؛ **كل لقطة تُفتح وتُوصف** وإلا NOT TESTED.
7. **DoD:** كل صف PASS/FAIL/BLOCKED/NOT TESTED بدليل؛ صفر PASS بدون ملف.
8. **Handoff قبل G3:** KS-19/20/21 محدّثة بحالتها الحقيقية + قرار المالك بإعادة اعتماد G4/G5 البصري.
9. **STOP:** `⛔ STOP — Gate 2`

### Gate 3 — Admin Write Plumbing (no UI) — **Required** · ~3–4h

1. **الهدف:** طبقة كتابة آمنة للمنتجات عبر الـ proxy، من غير أي صفحة.
2. **الإذن:** G2 مقبول + **Q-D10-2 محسومة** + `G3 — DAY 10 ADMIN WRITE PLUMBING`.
3. **المهام:**

| Task | P | الوقت | يعتمد على | الناتج | القبول | التحقق |
|---|---|---|---|---|---|---|
| D10-G3-01 تعميم `adminFetch` لـ `method`+`body` (أو `adminRequest` منفصل لو الحجم >150) — ما يغيّرش سلوك القراءة | P0 | 60m | G1 | `adminFetch` GET كما هو + كتابة | تواقيع القراءة ثابتة | `tsc` |
| D10-G3-02 allowlist: إضافة `POST /products`، `PATCH /products/:id`، `GET /products/:id` — **كل route بـ schema جسم صارم** (حقول الفورم فقط، enums، بدون `search*` إلا بقرار Q2) | P0 | 60m | G3-01 | `resolveAdminProxyTarget` يدعم method+body | مسار/فعل/حقل غير مسموح ⇒ 404/400؛ **DELETE يظل مرفوض** | اختبار curl بدون وبـ cookie |
| D10-G3-03 فحص `Origin`/`Sec-Fetch-Site` للـ POST/PATCH | P0 | 30m | — | رفض cross-site بـ 403 | طلب بـ Origin غريب ⇒ مرفوض | curl |
| D10-G3-04 `[...path]/route.ts`: تصدير `POST`/`PATCH` (رقيق) | P0 | 20m | G3-02 | handlers ≤ الحد | 401 ⇒ مسح cookie | curl |
| D10-G3-05 `dashboardApi`: `createProduct`/`updateProduct`/`getProductById` بـ tags (`AdminProducts`) + Zod ردود | P0 | 45m | G3-02 | endpoints typed | لا `any` | `tsc` |
| D10-G3-06 `validation/adminProductForm.ts`: `productFormSchema` + `TProductForm` (مصدر واحد للفورم + الـ proxy) | P0 | 30m | — | schema واحد | يطابق `createProductSchema` بالباك حرفيًا | قراءة + `check` |
| D10-G3-07 `interface/dashboard.ts`: `ICreateProductPayload`/`IUpdateProductPayload` | P1 | 15m | — | عقود | `I` prefix | `tsc` |

4. **خارج النطاق:** أي UI، DELETE، packages/images، تعديل `baseApi`، تعديل باك.
5. **ملفات (متوقعة):** `lib/server/adminFetch.ts` (تعديل/تقسيم) · `lib/server/adminAllowlist.ts` · `app/api/admin/[...path]/route.ts` · `store/dashboardApi.ts` · `lib/adminClientFetch.ts` · `validation/adminProductForm.ts` (+ barrel) · `interface/dashboard.ts` · `lib/server/adminOrigin.ts` (جديد صغير).
6. **أمان:** لا توكن في body/log · لا تمرير cookie/host · رسائل خام ممنوعة · الـ proxy يرد `{success:false,message:"",code}`.
7. **فحوص:** `lint/check/tsc/build` · `git diff -- package.json` فاضي · مراجعة مصدر: لا `localStorage`، لا `baseApi`، الـ allowlist مغلقة · **API Verification** (curl محلي، بدون كتابة فعلية على الباك إلا بإذن صريح — حالات الرفض فقط: بدون cookie ⇒ 401، DELETE ⇒ 405/404، Origin غريب ⇒ 403، حقل خارج الـ schema ⇒ 400).
8. **متصفح:** لا UI.
9. **DoD:** حالات الرفض كلها مثبتة بدليل curl؛ قراءة المنتجات لم تتأثر.
10. **Handoff قبل G4:** جدول allowlist النهائي + نتيجة اختبارات الرفض.
11. **STOP:** `⛔ STOP — Gate 3`

### Gate 4 — Product Create/Edit Form (core fields) — **Required** · ~6–8h

1. **الهدف:** OWNER/ADMIN ينشئ ويعدّل منتج بحقوله الأساسية.
2. **الإذن:** G3 مقبول + `G4 — DAY 10 PRODUCT FORM`.
3. **حقول الفورم:** `nameAr*`, `nameEn`, `slug*` (lowercase-hyphen؛ يدوي، **مفيش transliteration ذكي**), `descriptionAr/En`, `primarySubcategoryId*` (select من RSC), `productType`, `status` (افتراضي `DRAFT`), `brand`, `isFeatured`. **ما فيهاش**: `publishedAt/archivedAt` (تُشتق من الحالة وقت الحفظ بقاعدة صريحة)، ولا `search*` (حسب Q-D10-2).
4. **المهام:**

| Task | P | الوقت | يعتمد على | الناتج | القبول | التحقق |
|---|---|---|---|---|---|---|
| D10-G4-01 صفحة `products/new` + `products/[id]/edit` (≤30 سطر + `metadata` noindex + Suspense) | P0 | 45m | G3 | route skeleton | Guard يعمل؛ `generateMetadata` متصدّر فعلًا | `curl` + build route table |
| D10-G4-02 جلب subcategories + المنتج (للتعديل) في RSC عبر `adminFetch`، حالات: error / `PRODUCT_NOT_FOUND` / لا subcategories | P0 | 60m | — | `lib/server/adminQueries.ts` (+دوال) | كل حالة ليها UI | CDP |
| D10-G4-03 `components/Dashboard/Products/Form/{ProductForm,ProductFields,ProductFormFooter}.tsx` (RHF+`zodResolver`) — كل ملف ≤150 | P0 | 120m | G3-06 | فورم بحالات loading/error/success | لا نص hardcoded؛ أخطاء الحقول من `messages` | `check` + CDP |
| D10-G4-04 `hooks/useProductForm.ts`: submit ⇒ mutation ⇒ toast ⇒ `router.refresh()` ⇒ redirect للقايمة؛ ترجمة `CONFLICT` (slug مكرر) على حقل slug | P0 | 60m | G3-05 | hook واحد | لا state عام؛ لا شبكة داخل component | `tsc` |
| D10-G4-05 `slug` تحقق عميل + رسالة المنتج بدون باكدج (§4.3) | P0 | 20m | — | نص مترجم ظاهر في الفورم | موجود في ar/en | لقطة |
| D10-G4-06 رابط «تعديل» في `ProductRow` + زر «منتج جديد» (للأدوار المسموح لها فقط — مرآة UI) | P0 | 30m | — | روابط حقيقية | STAFF ما يشوفهاش | `canAccess` |
| D10-G4-07 skeleton للفورم مطابق (`components/Skelton/ProductFormSkeleton.tsx`) | P1 | 30m | — | `loading` state | نفس الأبعاد | CDP |
| D10-G4-08 اختبار كتابة حي (**بإذن صريح منفصل**): إنشاء منتج `DRAFT` تجريبي ثم تعديله — بدون حذف | P0 | 30m | إذن مالك | منتج تجريبي واحد | يظهر في القايمة | CDP + API |
| D10-G4-09 `UI states` كاملة + RTL/LTR + 360px | P0 | 30m | — | — | لا overflow | CDP |

5. **خارج النطاق:** packages/صور/aliases/bundle، DELETE، draft autosave، wizard متعدد الخطوات، rich-text editor.
6. **ملفات متوقعة:** مذكورة أعلاه + `messages/{ar,en}.json` (`dashboard.products.form.*`) + `interface/index.ts` barrel.
7. **قراءة قبل الكتابة:** إعادة استخدام `Input`, `Button`, `Shake`, `Badge`, نمط `LoginFields` (`useFormState`). **ممنوع** مكتبة rich-text/select جديدة. `select` native مؤقتًا (زي `ProductsToolbar`).
8. **فحوص:** `lint/check/tsc/build` · parity · أحجام الملفات · `grep` عدم استيراد ECommerce.
9. **متصفح (G7 يجمعها):** إنشاء/تعديل/خطأ slug مكرر/خطأ باك (من غير إيقافه: `VALIDATION_ERROR` بقيمة طويلة)/401.
10. **DoD:** إنشاء + تعديل شغّالين بدليل؛ كل الـ states؛ لا mock؛ المنتج المنشأ يظهر في القايمة (وفي بحث المتجر لو Q2=أ/ب).
11. **Handoff قبل G5/G7:** diff كامل + قايمة الملفات الفعلية مقابل الخطة.
12. **STOP:** `⛔ STOP — Gate 4`

### Gate 5 — Product Status Actions (Archive / Restore / Activate) — **Optional (P1)** · ~3–4h

1. **الهدف:** تغيير الحالة بأمان بدون DELETE.
2. **المهام:** `components/ui/Dialog.tsx` (دايلوج تأكيد مكتوب بإيد بـ `cva`، يعيد استخدام `useDrawerFocus`/`useBodyScrollLock` — **مبرر:** مفيش primitive تأكيد؛ بدون مكتبة) (D10-G5-01, 90m) · `ProductStatusAction.tsx` + `useProductStatus.ts` (PATCH `status` + `archivedAt`/`publishedAt` بقاعدة موثّقة) (D10-G5-02, 90m) · `messages` (D10-G5-03, 20m).
3. **قبول:** أرشفة/استعادة بتأكيد، toast، القايمة بتتحدّث، DELETE غير موجود في أي مكان.
4. **Deferred لو G4 اتأخر.** `⛔ STOP — Gate 5`

### Gate 6 — Style & Motion (light) — **Optional (P2)** · ~2h

حركة خفيفة للفورم (`animate-fade-up` للحقول المتأخرة، `Shake` عند الخطأ، toast) + hover/press — **tokens والـ wrappers الموجودة فقط**، `motion-safe`/`motion-reduce` إلزامي، صفر keyframe جديد إلا بمبرر. مراجعة مع المالك. `⛔ STOP — Gate 6`

### Gate 7 — Browser Evidence (Day 10 features) — **Required** · ~2.5–3h

- مصفوفة: create/edit/slug مكرر/validation/401/guard · `ar`/`en` · 360/768/1440 · 4 ثيمات · normal/reduced · Tab/focus/Escape · console/Network (صفر توكن في URL/JS/response) · كل لقطة **تتفحص وتتوصف**.
- STAFF/ADMIN: BLOCKED لو الحسابات غير جاهزة (لا PASS بدون تنفيذ).
- **DoD:** كل صف بدليل، `OWNER VISUAL` منفصل. `⛔ STOP — Gate 7`

### Gate 8 — Final Review & Handoff + Docs Sync — **Required** · ~1.5–2h

- مراجعة مستقلة بنفس منهج هذا التدقيق: فصل SOURCE/AUTOMATED/API/BROWSER/VISUAL/OWNER، فحص الأكواد الميتة والتكرار والحجم، **إعادة تشغيل `lint/check/tsc/build`**، `git status`/`diff --stat`/untracked، وتحديث `AGENTS.md` + `PROGRESS` + هذا الملف.
- **ممنوع** إصلاح عيوب جوه الـ Gate، أو فتح Day 11، أو production seal. `⛔ STOP — Gate 8`

---

## 6) جدول المهام المختصر

| الفئة | Gates | الوقت التقريبي |
|---|---|---|
| **Required** | G0, G1, G2, G3, G4, G7, G8 | **≈ 20–26h** (≈ 2.5–3 أيام عمل) |
| **Optional** | G5 (أرشفة), G6 (حركة) | ≈ 5–6h |
| **Deferred (Day 11+ / Day 15)** | باكدجات · صور/Cloudinary · aliases · bundle · أقسام CRUD · DELETE · فلاتر BE-1 · أعمدة BE-4 · طلبات/مدفوعات · `D15-PRODUCT-MULTI-SUBCATEGORY` | — |

**توصية صريحة:** Day 10 = جلستين: **10A = G0→G2** (تثبيت + دليل — لازم قبل أي ميزة) و**10B = G3→G4 ثم G7→G8**. G5/G6 بس لو 10B خلّصت نضيفة.

---

## 7) الترتيب والاعتماديات والمسار الحرج

```
G0 ─► G1 ─► G2 ─► G3 ─► G4 ─► (G5) ─► (G6) ─► G7 ─► G8
              │     ▲
              │     └── Q-D10-2 (searchText) لازم تتحسم قبل G3/G4
              └── حسابات ADMIN/STAFF (المالك) — بتفتح اختبار الأدوار بس، مش blocker
```

- **المسار الحرج:** G1 (A1/A2) → G2 → قرار Q-D10-2 → G3 → G4 → G7.
- **المتوازي الممكن (داخل Gate واحدة فقط، بنفس المنفّذ):** G1-03/G1-04/G1-06 مستقلين؛ G3-06/G3-07 (schemas/interfaces) قبل G3-01..05؛ G4-07 (skeleton) جنب G4-03.
- **خارجي (المالك/الباك):** Q-D10-2 · حسابات الأدوار · revoke Cloudinary · BE-10 (لو اتفقنا) · اتخاذ قرار commit.
- **نواتج نهاية كل Gate:** G0 وثائق متسقة · G1 شل ثابت بدليل «قبل/بعد» · G2 مصفوفة Day 9 صادقة · G3 جدول allowlist + اختبارات رفض · G4 فورم شغّال · G7 أدلة · G8 تسليم.

---

## 8) خطة الملفات (مستوى الملف)

| الملف | الإجراء | المسؤولية | لماذا | إعادة استخدام / تحذير |
|---|---|---|---|---|
| `hooks/useAdminLogout.ts` | جديد | خروج الموظف فقط | فصل A1/B5 | ركّبه `useAdminLogin` |
| `hooks/useAdminLogin.ts` | تعديل | دخول + redirect-on-session (صفحة الدخول فقط) | شيل التكلفة عن الشل | لا تكسر `LoginCard` |
| `components/Dashboard/Shell/{EmployeeMenu,Sidebar,DashboardShell,DashboardBreadcrumb}.tsx` | تعديل | شل ثابت | A1/A2/C2 | الـ Sheet يعتمد `w-full` — لا تكسره |
| `components/Dashboard/Products/{ProductsSection,ProductsToolbar,ProductRow}.tsx` | تعديل | قائمة + روابط تعديل | A3/C3/G4-06 | RSC يفضل |
| `app/[locale]/(Dashboard)/dashboard/login/page.tsx` | تعديل (سطر) | تصدير metadata | A4 | نمط `account/*/page.tsx` |
| `lib/server/requireEmployee.ts` | تعديل | `cache()` | B1 | `server-only` |
| `lib/adminError.ts` + `messages/*` | تعديل | أكواد الكتابة | B6 | نمط `accountError` |
| `lib/server/adminFetch.ts` | تعديل/تقسيم | نقل GET + كتابة | G3 | **حد 150 سطر** — لو تعدّى ⇒ `adminRequest.ts` |
| `lib/server/adminAllowlist.ts` | تعديل | method+body allowlist | G3 | **مغلقة افتراضيًا** |
| `lib/server/adminOrigin.ts` | جديد | فحص same-origin | CSRF | دالة صغيرة |
| `app/api/admin/[...path]/route.ts` | تعديل | تصدير POST/PATCH رقيق | G3 | منطق في `lib/server` |
| `store/dashboardApi.ts` + `lib/adminClientFetch.ts` | تعديل | mutations typed | G3 | **ممنوع `baseApi`**؛ ≤150 |
| `validation/adminProductForm.ts` (+`index.ts`) | جديد | schema الفورم/الـ proxy | G3/G4 | مطابق للباك |
| `interface/dashboard.ts` (+barrel) | تعديل | payload types | G3 | `I`/`T` |
| `app/[locale]/(Dashboard)/dashboard/(protected)/products/{new,[id]/edit}/page.tsx` + `metadata.ts` | جديد | صفحات رقيقة | G4 | **تصدير `generateMetadata` فعلي** (درس A4) |
| `components/Dashboard/Products/Form/*` | جديد | فورم + حقول + footer | G4 | RHF+Zod؛ لا ملف >150 |
| `hooks/useProductForm.ts` | جديد | submit + feedback | G4 | لا شبكة في component |
| `components/Skelton/ProductFormSkeleton.tsx` | جديد | skeleton | G4 | نمط `ProductsTableSkeleton` |
| `lib/server/adminQueries.ts` | تعديل | `getAdminProduct`, `getAdminSubcategories` | G4 | `adminFetch` |
| `components/ui/Dialog.tsx` | جديد (G5 اختياري) | تأكيد | G5 | بدون مكتبة |
| `messages/{ar,en}.json` | تعديل | `dashboard.products.form.*`, errors | كل Gate | parity |
| `AGENTS.md`, `PROGRESS.md`, `DAY9_TASKS.md`, `FRONTEND_TASKS_10_DAYS.md`, `REVIEW_DAY8.md` | تعديل (وثائق) | sync | G0/G8 | — |

**لا يُلمس:** `store/baseApi.ts` · `components/ECommerce/**` (إلا بنقل مبرر) · `next.config.ts` · `package.json` · الباك · `.env*`.

---

## 9) قرارات مطلوبة من المالك

| # | القرار | التوصية |
|---|---|---|
| **Q-D10-1** | اعتماد تقسيم النطاق (C1): Day 10 = تثبيت + منتج أساسي؛ الباقي Day 11 | **موافقة** |
| **Q-D10-2** | `searchText`: (أ) الباك يشتقّ (BE-10) / (ب) الفرونت يحسب / (ج) null موثّق | **(أ)** — مطلوب قبل G3 |
| **Q-D10-3** | الـ commit: خط الأساس G8 كان 70 مدخلًا غير مرفوع (116 مع كل الملفات غير المتتبعة). التوصية الأصلية: **commit WIP قبل G1 لحماية الشغل** أو `End Day9` بعد G2 | المالك ينفّذ؛ لا نحن |
| **Q-D10-4** | حسابات اختبار ADMIN/STAFF/معطّل: مين يجهّزها وإزاي (من غير ما نلمس seed/DB) | المالك |
| **Q-D10-5** | تأكيد: لا DELETE نهائي في Day 10؛ أرشفة فقط | **تأكيد** |
| **Q-D10-6** | حالة revoke لمفتاح Cloudinary (يتطلبها Day 11) | تأكيد المالك |
| **Q-D10-7** | إعادة اعتماد G4/G5 البصري بعد إصلاح A2 | **نعم** |
| **Q-D10-8** | G1-07/G1-08 (breadcrumb + تقليص الترتيب): داخل G1 ولا لاحقًا | داخل G1 (صغيرين) |
| **Q-D10-9** | توقيت شغل الباك `BE-1/BE-4/BE-2/BE-3` (Q4 كان للـ Day 9) | قبل Day 11 |

---

## 10) استراتيجية الجودة والتحقق

**آلي (منفصل عن اليدوي):** من `Om-Eman/frontend`، كل أمر لوحده: `npm run lint` · `npm run check` (parity + أحجام + ألوان خام + any/console) · `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` · `npm run build` (**لو الـ dev server شغّال: اعمل restart بعده؛ build بيمسح `.next`**) · `git status --short --untracked-files=all` · `git diff --check` · `git diff --stat` · `git diff -- package.json package-lock.json` (أي diff ⇒ STOP). ممنوع قبول `build` كدليل متصفح.

**API:** curl محلي بحالات الرفض (401/403/404/405/400) بدون كتابة؛ الكتابة الفعلية بإذن صريح وعلى منتج تجريبي واحد.

**متصفح (`localhost:3001`, Chrome CDP):** DOM + Console + Network + Viewport (360/768/1024/1440) + RTL/LTR + 4 ثيمات + reduced-motion + Tab/Escape/focus-restore. **كل لقطة تُفتح وتُوصف قبل ما تُسجَّل PASS.** أي بند مش متنفذ = `NOT TESTED`، أي بند بيحتاج حساب غايب = `BLOCKED`.

**Accessibility:** labels مربوطة، `aria-invalid`/`aria-describedby` للأخطاء، focus على أول حقل خطأ بعد submit، `role=dialog` للتأكيد، ترتيب Tab، تباين من التوكنات.

**Git:** مراجعة tracked + untracked بعد آخر تعديل؛ ملفات الأدلة المؤقتة تفضل **خارج** المستودع (`%TEMP%`)؛ لا ملف دخيل.

---

## 11) المخاطر

| ID | الخطر | الإجراء |
|---|---|---|
| R-D10-LOSS | working tree متسخ (70/116 عند خط أساس G8) — فقدان شغل Day 9/10 | Q-D10-3؛ لا reset/clean أبدًا |
| R-D10-SEARCH | منتج غير قابل للبحث (`searchText`) | Q-D10-2 قبل G3 |
| R-D10-ROOT | إصلاح A1/A2 بتخمين | G1-00 إلزامي: إعادة إنتاج قبل التعديل |
| R-D10-WRITE | أول mutation عبر proxy ⇒ توسّع سطح الهجوم | allowlist مغلقة + body schema + Origin check + DELETE مرفوض |
| R-D10-ROLES | لا حسابات ADMIN/STAFF | BLOCKED صريح؛ لا اختبار «بالاستنتاج» |
| R-D10-SCOPE | الانجراف لباكدجات/صور | حدود §3.2؛ أي طلب إضافي = Gate جديدة |
| R-D10-FALSE-PASS | تكرار خطأ G7 (PASS مقابل لقطات مخالفة) | قاعدة «اللقطة تُفحص» §0.3 |
| R-D10-DEVSERVER | `build` يمسح `.next` أثناء dev server شغّال | restart بعد كل build |
| R-D10-SEC-LEGACY | no-revoke · no login rate-limit · STAFF read | موثّق؛ BE-5/BE-6 على الباك |
| R-D10-BACKEND-DELETE | DELETE بيحذف نهائيًا بلا حماية | غير معروض |

---

## 12) قالب تقرير كل Gate

1. Gate / الإذن / البيئة / التاريخ.
2. جدول `Task ID | الحالة | الملف الفعلي | المسؤولية | الدليل`.
3. **SOURCE / AUTOMATED / API / BROWSER (DOM) / VISUAL / OWNER** — كل واحد لوحده.
4. أوامر + exit codes + مقتطفات بلا أسرار.
5. الانحرافات و untracked/dependencies/باك/DB.
6. توصية المراجع ثم اعتماد المالك (منفصلين).
7. آخر سطر `⛔ STOP — Gate N`.

---

## 13) مهمة مؤجلة إلى Day 15 — إسناد المنتج لأقسام فرعية متعددة

### 13.1 قرار الفحص (READ ONLY)

- طلب المالك: منتج واحد قد يظهر تحت أكثر من قسم فرعي بدون إنشاء Product مكرر؛ مثال: خلطة بهارات تنتمي لـ«بهارات اللحوم» و«بهارات الدجاج» معًا.
- فُحص الباك فعليًا بدون أي تعديل: `backend/prisma/schema.prisma` هو النشط، و`backend/prisma/legacy/full-schema.prisma` أرشيف فقط. لا توجد migrations فعلية.
- **الحكم: `DOES NOT FULLY SUPPORT`.** الباك النشط يسمح بقسم فرعي واحد فقط لكل منتج عبر `Product.primarySubcategoryId` (`schema.prisma:512`) وعلاقة واحدة `primarySubcategory` (`schema.prisma:536`). لا يوجد join model ولا حقل مصفوفة.
- العلاقة متعددة الأقسام موجودة فقط في الأرشيف غير المستخدم: `ProductSubcategory` بـ `@@unique([productId, subcategoryId])` (`legacy/full-schema.prisma:1099-1110`) و`additionalSubcategories` / `additionalProducts` (`:1052`, `:1079`). لا يُعتبر هذا دعمًا فعليًا.
- Create/Update DTOs والـ validation تقبل `primarySubcategoryId` مفردًا فقط (`backend/src/modules/product/validation.ts:4-40`)؛ `IProductResponse` والخدمة يعيدان نفس الحقل المفرد فقط (`product/types.ts:8-28`, `product/service.ts:12-32`, `:35-41`, `:98-105`). لا يوجد أي endpoint يقبل `subcategoryIds`.
- استيراد CSV كذلك يقرأ عمود قسم فرعي واحدًا فقط (`productImport/csv.ts:4-8`, `productImport/validation.ts:17-32`).
- كل استعلامات المتجر تمر عبر الأساسي فقط: عدد المنتجات (`store/categories/service.ts:67-79`)، الكتالوج وفلتر الـ slug (`store/products/list.ts:48-50`, `:115-118`)، المنتجات ذات الصلة (`:178-195`)، وبيانات التفاصيل/الـ breadcrumb (`store/products/service.ts:21-27`, `:146-151`).
- **القرار:** لا محاكاة اختيار متعدد في الفرونت، لا تعديل باك/DB/schema/migration في هذا الطلب، ولا فتح Gate جديد. يُسجَّل كعمل مؤجل عند توفر عقد باك حقيقي.

### 13.2 `D15-PRODUCT-MULTI-SUBCATEGORY` — DEFERRED TO DAY 15

- **الحالة:** `DEFERRED — BACKEND BLOCKED — NO FRONTEND IMPLEMENTATION AUTHORIZED`.
- **المتطلب المعلن:** منتج واحد يظهر تحت عدة أقسام فرعية دون تكرار سجل Product، مع الحفاظ على `primarySubcategoryId` ودلالته الحالية.
- **أعمال الباك المطلوبة قبل أي فرونت:**
  1. **Data model/relation:** إضافة join model صريح في `backend/prisma/schema.prisma` (مثل `ProductSubcategory`) بمعرّف، `productId`, `subcategoryId`, `@@unique([productId, subcategoryId])`، `@@index([subcategoryId])`، وسياسة `onDelete` موثقة. تُضاف العلاقات من طرفي `Product` و`Subcategory` مع الإبقاء على `primarySubcategoryId` إلزاميًا.
  2. **Migration/backfill:** إنشاء Prisma migration حقيقي، تعبئة الجدول الجديد من `Product.primarySubcategoryId` الحالية حتى لا يختفي أي منتج، ثم إعادة توليد Prisma Client. لا `db push` ولا تشغيل على إنتاج بدون نسخة احتياطية.
  3. **API contracts/validation:** إضافة حقل مصفوفة صريح للـ create/update (اسمه النهائي يُثبَّت في عقد الباك) مع منع التكرار والتحقق من وجود كل معرّف، وتحديث `module-metadata`/Swagger. الاستجابة تُعرّض كل الإسنادات مع الحفاظ على الحقول المفردة الحالية التوافقية.
  4. **Services:** تحويل create/update إلى كتابة متعلقة داخل transaction، مع سياسة واضحة للـ connect/disconnect وحذف الإسنادات، ومنع تكرار Product. تحديث `searchText` ليشمل أسماء كل الأقسام الفرعية المسندة لا الأساسي فقط.
  5. **CSV import:** توسيع الرأس/الأسماء البديلة والـ row schema والتحقق والإنشاء لدعم عدة معرّفات أو حقل مقبول واحد، مع معالجة التكرار وتقرير أخطاء صريح.
  6. **Storefront queries:** تعديل عدد المنتجات، الكتالوج، فلتر الـ slug، المنتجات ذات الصلة، التفاصيل/الـ breadcrumb، والبحث ليعتبروا أي إسناد نشط، مع `COUNT(DISTINCT p."id")` لمنع العد المزدوج وتحديد أي قسم يُعرض في البطاقة عند وجود أكثر من إسناد.
  7. **Backward compatibility:** العملاء الحاليون الذين يرسلون `primarySubcategoryId` فقط يستمرون؛ المنتجات القديمة تُعبَّأ تلقائيًا؛ لا تغيير في معنى `primarySubcategoryId` ولا في قواعد النشر/الصلاحية الحالية.
  8. **Tests:** validation للمصفوفة، uniqueness، transactional writes، importer، backfill، واختبارات storefront لمنتج مسند لقسمين (count/list/detail/search/related) بدون صفوف Product مكررة.
- **أعمال الفرونت بعد اكتمال الباك وإذن Gate جديد:** multi-select في فورم Create/Edit المشترك، تحميل الأقسام من API الحالي، ترطيب كل الإسنادات عند التعديل، إرسال الحقل بالاسم/الشكل الذي يثبّته الباك فقط، حفظ `primarySubcategoryId` كما هو، رسائل AR/EN، validation، loading/error، وتحقق من الـ payload/الترطيب بدون product writes حقيقية.
- **خارج النطاق دائمًا:** تكرار Product records، أي محاكاة فرونتية قبل عقد باك حقيقي، أي backend/schema/migration/seed/env/deps/package/Cloudinary/DELETE عمل ضمن هذا القرار.

**الإذن الحالي:** G0–G7.1 نُفذت تحت أوامر مالك منفصلة وموثّقة في `PROGRESS.md §§74–83`. G8 كان إذن مراجعة/توثيق فقط؛ لا إصلاحات كود، لا Bookings/Gates جديدة، لا قبول مالك، لا إطلاق إنتاج. Day 11 وD15 وكل أعمال الباك/الصور/النشر ما زالت مؤجلة.

⛔ STOP — GATE 8 COMPLETE — DAY 10 REVIEW & HANDOFF FINISHED — WITH OPEN SOURCE FINDINGS — NOT OWNER ACCEPTED — NOT PRODUCTION READY

### 13.3 تحديث لاحق — تنفيذ الإسناد المتعدد (2026-12-14)

الحالة `DEFERRED` أعلاه تصف قرار الفحص التاريخي فقط، وقد حلّ محلها طلب المالك الحالي بتنفيذ الميزة. أصبح المنتج يدعم عدة `Category` عبر `ProductCategory` دون نسخ Product، مع الإبقاء على `primarySubcategoryId` وإلزام ربط تصنيفه الأساسي. أُنجز Backend CRUD وMigration وStorefront وDashboard multi-select وAR/EN، وأضيفت اختبارات مركزة.

تفاصيل التنفيذ والملفات ونتائج التحقق والحدود موثقة في [`MULTIPLE_PRODUCT_CATEGORIES.md`](./MULTIPLE_PRODUCT_CATEGORIES.md). الاختبار المتكامل نجح على قاعدة اختبار محلية معزولة؛ لم يُختبر المتصفح أو مسار البحث الحي، ولم تُستخدم قاعدة الإنتاج. هذا التحديث لا يغيّر سجلات Gates أو قبول G8/Day 14، ولا يعني جاهزية Production.
