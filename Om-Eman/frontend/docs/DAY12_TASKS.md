# اليوم 12 — إثبات Day 11 حيًّا، ثم إكمال الكتالوج (صور + أقسام) — تاسكات التخطيط

> كُتب: 2026-12-02 بواسطة Claude (مراجع/مخطّط مستقل بتكليف المالك). المسارات نسبية لـ `Om-Eman/frontend/` إلا لو ذُكر `backend/`.
> **حالة المستند: G0 PREFLIGHT COMPLETE + Q-D12-1..14 OWNER APPROVED (2026-12-02) — NO IMPLEMENTATION GATE OPENED — NO CODE AUTHORIZED.**
> تسجيل القرارات لا يفتح `GB`/`G1` ولا يعني implementation-ready، ولا يسمح بكود/باك/DB/env/deps/commit، ولا يعلّم Day 11 مقبولًا ولا Production Ready.
> **سلسلة القراءة:** `AGENTS.md` → `FRONTEND_TASKS_10_DAYS.md` (خريطة المحتوى الأصلية) → `PROGRESS.md §§85–93` → `DAY11_TASKS.md` → **هذا الملف**.
> **فئات الأدلة (ثابتة، لا تُخلط):** `SOURCE` · `AUTOMATED` · `API` · `BROWSER (DOM)` · `VISUAL (لقطات فُتحت فعلًا ووُصفت)` · `OWNER ACCEPTED` · `PRODUCTION READY`.
> **ترقيم:** Day 12 هنا = رابع يوم Dashboard فعلي (9 دخول/هيكل/قراءة، 10 منتج، 11 باكدجات). خريطة المحتوى الأصلية (`FRONTEND_TASKS_10_DAYS.md` اليوم 3 «الكتالوج الكامل» واليوم 6 «الإعدادات») هي المرجع لمحتوى الشاشات لا للترقيم. الطلبات/المدفوعات ما زالت تنتظر الباك (Day 13 باك ← Day 14 UI).

---

## 0) قواعد التعامل (موروثة من DAY11 §0 — لا تتكرر بالكامل)

1. Gate واحدة في المرة، يفتحها المالك **باسمها**: قايمة ملفات بلا كود ← تنفيذ ← فحوص (كل أمر لوحده) ← مراجعة diff/untracked ← `PROGRESS.md` ← تسليم ← `⛔ STOP`.
2. PASS يحتاج ملف دليل. لقطة لم تُفتح = `NOT TESTED`. **جديد:** (أ) أي صف write-dependent يبقى `BLOCKED` **لا يُرحَّل** من يوم لتاني — G2 تحت هو الوحيد المسموح له يقفل صفوف Day 10/11 المحجوبة، وبعده أي `BLOCKED` يحتاج تنازل مكتوب من المالك؛ (ب) لقطات «الحالات» لازم تكون حالات بيانات حقيقية مش تعديل DOM؛ (ج) md5 scan إلزامي.
3. بنية `AGENTS.md` ملزمة: ≤150 سطر (حد 200)، مسؤولية واحدة، بادئات `I`/`T`، Zod عند كل حدّ، RTK Query للـ client، `lib/server/*` للـ RSC، **ممنوع `baseApi` في الداشبورد**، ممنوع ECommerce↔Dashboard imports، لا dependency بدون قرار مالك.
4. تفضيل المالك الدائم: **المعمارية والملفات أولًا، وبعدين الشكل والحركة نقررهم سوا** (G6 owner-led). الحركة مرحّب بيها في كل حاجة لكن بالـ tokens والـ wrappers الموجودة وبـ `motion-reduce`.
5. ممنوع لمس: `.env*`، credentials، الباك/الـ DB بدون إذن Gate باك مستقل (`GB`)، `package.json` بدون قرار deps صريح، تاريخ git (لا reset/clean/stash/checkout؛ الـ commit قرار المالك).

---

## 1) مراجعة Day 11 (مستقلة — بأدلة)

### 1.1 الحكم

**`Day 11 = IMPLEMENTED IN SOURCE — AUTOMATED PASS (check + tsc أُعيد تشغيلهم هنا؛ lint/build موروثين من G8 §93.1) — BROWSER DOM PARTIAL (35 PASS / 22 BLOCKED / 2 FAIL ثم الـ2 اتصلحوا في G7.1) — VISUAL: فتحت 7 لقطات بنفسي ووجدت 3 ملاحظات — الهدف الأساسي (منتج يتبنى بالكامل من الداشبورد ويظهر ويتباع ويتبحث عنه) لم يُنفَّذ حيًّا ولا مرة — NOT PRODUCTION READY — Day 11 نفسه غير مرتبط بـ commit.`**

الكود نفسه نضيف ومنظم (راجعته): registry مغلق، ownership check للباكدج، revalidation fail-open، فلوس strings، تطبيع أرقام عربية، role gate على السيرفر، ICU plural بكل الفئات، أكبر ملف 150 سطر، `ar`=`en` (830 مفتاح). **المشكلة مش جودة الكتابة — المشكلة إن كل كود الكتابة الجديد لم يعمل مرة واحدة ضد الباك الحقيقي.**

| Gate | SOURCE | AUTOMATED | API | BROWSER (DOM) | VISUAL (أنا) | OWNER | الحكم |
|---|---|---|---|---|---|---|---|
| G0 | ❌ لا قسم في `PROGRESS` | — | — | — | — | — | **غير مسجّل** (Q-D11-2/6/7/8/9 بلا إجابة مكتوبة) |
| GB (باك) | ✅ BE-10 + backfill dry-run | ✅ (53 اختبار) | ❌ BLOCKED | n/a | n/a | قيد مراجعة | **DELIVERED؛ غير مُلتزم؛ backfill حي لم يُنفَّذ** |
| G1 | ✅ | ✅ | رفض فقط | ✅ | لم تُفتح | ✅ (بقرار المالك) | CLOSED |
| G2 | evidence | ✅ | read-only | 10 لقطات | لم تُفتح | ✅ (بقرار المالك) | **CLOSED WITH BLOCKED** (writes/roles) |
| G3 | ✅ | ✅ | رفض فقط؛ failing-insert **NOT RUN** | — | — | ✅ | CLOSED، error shapes مخمّنة |
| G4 | ✅ | ✅ + harness خارجي | NOT TESTED | NOT TESTED | — | ✅ | CLOSED |
| G5 | ✅ | ✅ | NOT TESTED | NOT TESTED | — | ✅ (ضمنيًا بفتح G6) | CLOSED، لا write ناجح |
| G6 | ✅ | ✅ | — | ✅ DOM | لم تُفتح؛ 3/15 صور مكررة | معلّق | CLOSED |
| G7 | evidence | — | رفض فقط | 35/22/2 | 5/25 صور مكررة | موافقة على التنفيذ | EXECUTED؛ 22 صف BLOCKED |
| G7.1 | ✅ (إصلاح فعلي) | ✅ | — | ✅ قبل/بعد | 28/28 فريدة، لم تُفتح | — | CLOSED (touch 36→44px؛ console 7→0) |
| G8 | docs | ✅ | — | — | — | — | CLOSED WITH FINDINGS |

### 1.2 تحقق DoD الخاص بـ Day 11 (`DAY11_TASKS §13`) بندًا بندًا

| بند الـ DoD | الحالة | ملاحظة |
|---|---|---|
| كل الـ Required Gates مقفولة بأدلة | ⚠️ | G0 مفقود؛ GB بلا API proof؛ G2/G7 فيهم BLOCKED |
| F1/F2/F4/F8 مقفولة (قبل/بعد) | ⚠️ | F1 ✅ DOM؛ F8 ✅ رفض؛ **F2 جزئي** (الـ toolbar اتصلح لكن عمود الإجراءات ما زال برّه الشاشة عند 768)؛ **F4 جزئي** (ظهر عيب جديد D11-F4) |
| **F7 (revalidation)** | ❌ | مصدر فقط، `NOT TESTED` runtime |
| **منتج مبني بالكامل من الداشبورد ظاهر + مشترى + ملاقى في البحث** | ❌ **غير مُثبت** | لا create حي ولا package حي ولا storefront reflection ولا search |
| rejection matrix خضرا | ✅ | G3 §87.5 + G7 §91.3 |
| lint/check/tsc/build خضرا | ✅ | أعدت `check` (460 ملف/830 مفتاح) و`tsc` = EXIT 0 |
| لا ملف >200 / لا any / لا ألوان خام / ar=en | ✅ | أكبر ملف 150 (3 ملفات عند الحد بالظبط) |
| لا تسرّب توكن / لا deps | ✅ | G7 scan + diff فارغ |
| Day 10 مُلتزم + قرار Day 11 commit | ❌ | Day 10 ✅ (`513fca2`). **Day 11 commit = OWNER RESPONSIBILITY، غير مُلتزم** (G0 baseline 2026-12-02): frontend 49 M + 1 D + 66 ?? = 116 مدخل (tracked: 50 ملف، +2000/−630) + backend 4 M + 3 ?? = 7 مدخل (4 ملفات، +124/−28)؛ الإجمالي 123 مدخلًا، staged 0 |
| لقطات اتفتحت ووُصفت | ❌ (بواسطة المنفّذ) | فتحت 7 بنفسي — §1.4 |
| docs متزامنة | ⚠️ | §1.3 D11-F9 |

### 1.3 الملاحظات (IDs جديدة `D11-F*` — كلها مُتحقَّق منها من المصدر/البيانات/اللقطات)

| ID | الشدة | الملاحظة | الدليل |
|---|---|---|---|
| **D11-F1** | **High (process)** | **كل مسار الكتابة غير مُثبت حيًّا — تكرار لنفس نمط Day 10.** صفر write ناجح عبر Day 10 + Day 11: create منتج، create/edit باكدج، quick actions، status، revalidation، search. 22 صف BLOCKED في G7 + failing-insert probes `NOT RUN` (فـ mapping أخطاء CHECK/trigger/duplicate-SKU تخمين). كل ما سيبنى في Day 12 (صور/أقسام) يكتب بنفس الأنبوب. | `PROGRESS §86.3, §87.5, §91.1–91.2`؛ `BACKEND_PROGRESS GB/API` |
| **D11-F2** | **High (loss)** | Day 11 كله غير مُلتزم (116 + 7 مدخل = 123؛ G0 baseline 2026-12-02). نفس خطر R-D11-LOSS، لكن commit مسؤولية مالك وليس G0 blocker (Q-D12-1). | `git status` (G0 baseline) |
| **D11-F3** | Medium (UX) | **لوحة الجاهزية تبتلع أول شاشة.** سبع كروت «جاهز» بالأخضر (حتى لو كله تمام) بتاخد كل الـ viewport عند 1440×900 و768 و360؛ جدول الباكدجات والفورم بيتدفنوا تحتها. الشاشة الأساسية للصفحة هي الباكدجات مش الجاهزية. | لقطات `g7-packages-ar-1440`, `g7-package-form-ar-1440`, `g71-after-targets-ar-768`, `…-360` (فُتحت) |
| **D11-F4** | Medium | **breadcrumb خاطئ لمسارات الباكدج:** «إضافة باقة» تظهر «منتج جديد»، و«تعديل باقة» تظهر «تعديل المنتج»؛ السبب: map ثابت بالـ segment (`new`/`edit`) بدون سياق (`lib/dashboardBreadcrumb.ts:15-20`). هيتكرر مع صور/أقسام/إعدادات. | لقطة `g7-package-form-compare-invalid-ar-1440` + المصدر |
| **D11-F5** | Medium | **Q-D11-7 لم يُقرَّر ولم يُنفَّذ:** sidebar ثابت 256px عند 768 (محتوى ~450px). الـ toolbar بقى مرصوص فوق بعض (مقبول) لكن **عمود الإجراءات في جدول المنتجات برّه الشاشة** ويحتاج scroll أفقي (D10-F2(b) لسه). | لقطة `g7-products-toolbar-ar-768` |
| **D11-F6** | Medium | **لا شبكة أمان للـ regression:** Q-D11-8 (vitest) ما اتجاوبش ولا اتنفّذ. readiness اتتحقق بـ harness مؤقت **خارج الريبو**. money normalization والـ registry وقواعد الحالة وbreadcrumb بلا اختبارات — وDay 12 هيوسّع الـ registry. | `PROGRESS §88.3`؛ `package.json` (لا test script) |
| **D11-F7** | Medium (باك) | BE-10 جاهز لكن غير مُلتزم، والـ backfill dry-run رجّع `matched:0`؛ **BE-13** (قراءات عامة بتسرّب DRAFT/inactive) و**BE-12** (positivity/CHECK mapping) و**BE-11** و**BE-1a** بلا قرار. أول ما المالك يبدأ يدخّل كتالوج حقيقي كـ DRAFT، `GET /api/products` العام يعرضه لأي حد (والـ images/categories نفس الحكاية — راجعت مسارات الباك). | `BACKEND_PROGRESS GB`؛ مراجعة الباك |
| **D11-F8** | Low | **جودة الأدلة:** G7 فيه مجموعة 5 لقطات متطابقة (`packages-ar-1440`, `theme-zafran`, `…reduced`, `breadcrumb-packages`, `readiness-all-green`) فمينفعش تُحسب حالات مختلفة؛ **حالة الجاهزية الفاشلة (badge أحمر + fix link + issue count) لم يشاهدها أحد** لأن كل بيانات الديمو خضرا؛ لا لقطة تعرض جدول الباكدجات كاملًا في أول viewport. | `PROGRESS §90.2, §91.4`؛ لقطات |
| **D11-F9** | Low (docs) | `DAY11_TASKS.md` سطر 4 لسه **«PLAN ONLY — NO GATE OPENED»** رغم الفوتر «EXECUTED»؛ رأس `PROGRESS.md` كان «آخر تحديث: §87» واتحدث إلى `§95`؛ G0 ليوم 11 غير مسجّل؛ ترقيم الأقسام متضارب (`## 88.` مقابل `## §92`)؛ رأس `FRONTEND_TASKS_10_DAYS.md` لا يذكر Days 10–11؛ سطرا PII (`§76`/`§82.2`) كانا موجودين واتحجبوا بموجب Q-D12-13 (2026-12-02)؛ باقي ديون الوثائق حالتها مسجلة في جدول G0 أدناه. | قراءة الملفات + قرار Q-D12-13 |
| **D11-F10** | Low (copy) | نص بند «الصورة» يقول «أضف صورة… لما إدارة الصور تبقى متاحة» والـ badge «جاهز» — النص بيصف القاعدة مش النتيجة؛ ولينك «فتح» للحالة بيودّي للقايمة مش لإجراء الحالة. هيتحل طبيعيًا مع G4 (الصور) لكن النص لازم يتعدل. | لقطات + `productReadiness.ts:66-76` |

**مؤكَّد سليم (لا إجراء):** الـ registry المغلق + `DELETE` مرفوض، ownership check (`packageId` ينتمي للمنتج) في `PackageFormSection`، revalidation يقرأ الـ slug القديم والجديد وfail-open، الفلوس strings بدون float، role mirror + server gate، 3 ملفات عند 150 بالظبط (`validation/adminPackageForm.ts`, `store/dashboardApi.ts`, `hooks/useProductForm.ts`) وملف عند 149 (`PackagePriceFields.tsx`) ⇒ **أي إضافة عليهم تتطلب split أولًا** (تاسك G1).

### 1.4 سجل الفحص البصري (مراجع — منفصل عن OWNER)

فتحت ووصفت: `g71-after-targets-ar-768`, `g71-after-targets-ar-360`, `g7-packages-ar-1440`, `g7-package-form-ar-1440`, `g7-products-toolbar-ar-768`, `g7-hide-dialog-ar-1440`, `g7-package-form-compare-invalid-ar-1440`. **سليم:** حوار الإخفاء (نص واضح، زرّين، backdrop)، صف الباكدجات (SKU/حجم/سعر/badges/إجراءات بتتقرا وRTL صح)، رسائل التحقق الحقلية (SKU/حجم/سعر أصلي أكبر من سعر البيع) مع banner واحد، pill العملة `ج.م`، الألوان من الـ tokens. **عيوب:** D11-F3, F4, F5. **لم أفحص:** باقي لقطات G6/G7/G7.1 (أكثر من 50)، الثيمات الأربعة كلها، حالة EN. هذا فحص مراجع لا اعتماد مالك.

### 1.5 اكتشاف مهم خارج Day 11 (يحكم تصميم Day 12)

**`FREE_SHIPPING_THRESHOLD` عرض فقط — الـ checkout لا يطبّقه.** الفرونت بيعرض «الشحن مجاني عند X» في السلة والهوم (`CartSummary.tsx:39-46`, `HomeTrust.tsx:19`) من `/store/settings`، لكن `grep` في الباك لا يجد أي استخدام له في `checkout-totals`/`shipping.service`. حاليًا `null` فمخفي. **لو أضفنا خانة له في لوحة الإعدادات والمالك كتب رقم، الموقع هيعد العميل بشحن مجاني وبعدين يحاسبه.** ⇒ القرار Q-D12-9 قبل أي UI للإعدادات.

---

## 2) هدف Day 12

> **في نهاية Day 12: (1) كل صفوف الكتابة المحجوبة من Day 10/11 اتقفلت بأدلة حية على الباك الحقيقي (create/edit منتج، باكدجات، quick actions، status، revalidation ≤10 ثواني، بحث، أدوار)؛ (2) قرار commit Day 11 محسوم من المالك (owner-only؛ ليس Gate blocker)؛ (3) الـ OWNER/ADMIN يقدر يرفع صور المنتج على Cloudinary (primary + ترتيب + alt + حذف) ويدير الأقسام والأقسام الفرعية بصورها بدون Swagger؛ (4) روابط «الإصلاح» في لوحة الجاهزية (الصورة/القسم) اشتغلت؛ (5) صفحة الباكدجات تظهر الجدول في أول شاشة؛ (6) يوجد حدّ أدنى من الاختبارات الآلية للمنطق النقي.**

القياس (تفصيلي في §12): كل صفوف G2 PASS؛ منتج `zz-d12-*` كامل (صورة + باكدج + قسم نشط) ظاهر في المتجر وفي البحث؛ رفع صورة يبان في المتجر ≤10 ثواني؛ AR/EN × 360/768/1024/1440؛ 0 console errors؛ 0 تسرّب توكن.

---

## 3) المنطق وراء الترتيب + خيارات اتقيّمت

**السياق:** Day 11 سلّم واجهة باكدجات كاملة بدون إثبات حي، والبيانات لسه ديمو (10 منتجات، 19 صورة `picsum`، 3 أقسام). الدورة التشغيلية: **كتالوج ← نشر ← طلبات ← تأكيد دفع ← شحن ← تقارير.** الصور هي أكبر بند إدخال بيانات في متجر أعشاب (كل منتج 2–5 صور)، والأقسام هي اللي بتتحكم في ظهور المنتجات كلها (قسم غير نشط يخفي كل اللي تحته).

| الخيار | القيمة | اعتماد على الباك | المخاطرة | القرار |
|---|---|---|---|---|
| **A. إثبات Day 11 + صور + أقسام** | **الأعلى** — يقفل دورة الكتالوج | متوسط (filters, set-primary, BE-13) | متوسط: Cloudinary لم يُتحقق | **المختار** |
| B. Orders/payments UI | عالية بعد الإطلاق | **عالي** — BE-1/2/3/4/9 ناقصين | `PATCH` خام يكسر الـ history والتقارير | يفضل Day 14 بعد باك Day 13 |
| C. Settings + shipping tariffs | عالية للبيع الفعلي | متوسط — BE-16 + قرار الشحن المجاني | UI يوعد بشيء الـ checkout لا ينفّذه (§1.5) | **Gate اختياري `GS`** (قابل للتأجيل Day 13A) |
| D. CSV import UI | متوسطة (تحميل جملة) | عالي — بلا dry-run، باكدج واحد/منتج، subcategory بالـ id | تلوث بيانات | مؤجّل — مرتبط بقرار Q-D12-10 |
| E. Aliases/bundle components | منخفضة الآن | يحتاج BE-11 + normalizer | منخفضة | مؤجّل Day 13+ |

**ليه إثبات Day 11 قبل أي ميزة جديدة؟** Gate بعد Gate، Day 10 وDay 11 سابوا صفوف write محجوبة. صور وأقسام هيكتبوا بنفس الأنبوب (registry + origin + envelope + revalidation). لو فيه عيب في error-mapping أو revalidation هيتكرر ٣ مرات. **القاعدة:** G4/G5 لا تبدأ قبل ما G2 يقفل PASS (أو تنازل مكتوب من المالك). G3 (plumbing بلا UI) ممكن يمشي بالتوازي لأنه كود + رفض + اختبارات.

---

## 4) النطاق

### 4.1 Required
1. **G0/GB/G1/G2:** تثبيت + commit Day 11 (owner-only، ليس Gate blocker) + قرارات + backend prerequisites + إصلاح D11-F3/F4/F5/F6/F10 + **إثبات حي**.
2. **G3:** Admin proxy v3 (صور/أقسام/uploads) + upload helper مشترك + vitest للمنطق النقي.
3. **G4:** صور المنتج (رفع Cloudinary مباشر، primary، ترتيب، alt، حذف).
4. **G5:** الأقسام والأقسام الفرعية (CRUD ماعدا الحذف) بصور.
5. **G6 (owner-led):** شكل وحركة. **G7:** أدلة متصفح. **G8:** مراجعة نهائية.

### 4.2 Optional
`GS` — إعدادات المتجر + شحن (يفتح بشرط BE-16 + قرار Q-D12-9؛ وإلا Day 13A بالتوازي مع باك الطلبات).

### 4.3 خارج النطاق (وليه)
Orders/payments/shipments/invoices UI (باك ناقص) · customers/coupons/promotions/reports/audit · CSV import UI · bundle components · aliases/synonyms · multi-subcategory (`D15`، باك أولًا) · **DELETE لأي كيان غير `product-images`** · CSP (Day 15 مع Cloudinary allowances) · dark-mode polish · نشر/ختم إنتاج · أي تعديل باك غير مأذون في `GB`.

---

## 5) تدقيق قدرات الباك (مُتحقق من مصدر الباك؛ لم أشغّل السيرفر)

| # | القدرة | التصنيف | الدليل / الفجوة |
|---|---|---|---|
| 1 | `POST /api/uploads/sign` | **SUPPORTED** | OWNER/ADMIN؛ body `{kind: product\|category\|banner}`؛ الفولدر يختاره السيرفر (`om-eman/products` …)؛ التوقيع يغطّي `folder + allowed_formats(jpg,jpeg,png,webp) + timestamp` فقط ⇒ **ممنوع أي حقل موقّع إضافي** (`public_id`/`transformation` يكسر التوقيع)؛ **لا حد حجم** في التوقيع ⇒ الحد client-side فقط؛ لا rate-limit على `/sign` (الـ limiter على `/sign-proof` بس)؛ بدون `CLOUDINARY_*` ⇒ 400 `UPLOADS_NOT_CONFIGURED`. |
| 2 | **صلاحية Cloudinary حاليًا** | **NEEDS INVESTIGATION (مالك)** | المتغيرات موجودة؛ القديمة اتسجّلت invalid 2026-11-16 والمالك بيقول إنها اتلغت. `backend/scripts/verify-cloudinary.ts` (يرفع ويمسح asset حقيقي) **لازم المالك يشغّله قبل G4**. |
| 3 | `product-images` CRUD | **PARTIAL** | `url` اختياري في Zod لكن `NOT NULL` في DB ⇒ **الفورم لازم يفرضه**؛ `url` لازم `https://res.cloudinary.com/<cloud>/image/upload/…` ⇒ **picsum مرفوض عند PATCH** (19 صورة ديمو بـ picsum تتكتب في DB بـ script بيتخطى الفاليديشن) ⇒ التعديل يبعت dirty fields فقط، ولا يعيد إرسال `url` قديم؛ **لا فلتر `productId`** (`q` contains)؛ **لا swap لـ `isPrimary`** (index جزئي فقط ⇒ ثاني primary = 409 `CONFLICT` برسالة عامة)؛ DELETE hard بلا تنظيف Cloudinary (asset يتيم — مقبول وموثّق)؛ القراءة **عامة** وتسرّب صور DRAFT. |
| 4 | `categories`/`subcategories` CRUD | **PARTIAL** | `slug` regex لاتيني فقط (`^[a-z0-9]+(?:-[a-z0-9]+)*$`) ⇒ لا slug عربي ⇒ مولّد slug من `nameEn`؛ `imageUrl` نفس قاعدة Cloudinary؛ الحقول الاختيارية `.min(1)` ⇒ **ابعت `null` مش `""`**؛ لا فلتر `isActive`/`categoryId`؛ القراءة عامة وتشمل inactive؛ **DELETE hard**: Restrict من subcategory/product يرجع `FOREIGN_KEY_ERROR` برسالة مضلّلة، و**Cascade صامت على `PromotionTarget`** ⇒ لا حذف من الواجهة (تعطيل فقط). |
| 5 | `system-settings` | **PARTIAL** | `value` = `z.unknown()` بلا shape؛ لا get-by-key ولا upsert؛ المفاتيح: `TAX_RATE {rate}` (**كسر عشري 0.14 مش 14**، والـ checkout يقصّه على [0,1])، `FREE_SHIPPING_THRESHOLD {amount}` (عرض فقط §1.5)، `STORE_CONTACT`، `STORE_SOCIAL` (بلا فحص URL)؛ STAFF يقرأ الكل. |
| 6 | `shipping-carriers`/`shipping-tariffs` | **PARTIAL** | `baseCost` سالب مسموح؛ `etaMin > etaMax` غير مفحوص؛ **لا unique** على (carrier,governorate,city)؛ الحل بياخد **الأرخص** مش الأدق، **مطابقة نص حرفية** (case/space)؛ حذف carrier = Cascade لتعريفاته؛ لا فلاتر. |
| 7 | **المنتج DELETE/Cloudinary orphan** | موثّق | لا destroy API ⇒ حذف صورة = حذف صف فقط. |
| 8 | فلاتر `productId`/`categoryId`/`isActive`/`carrierId` | **NOT SUPPORTED** | المولّد يخرج `q,page,limit,sortBy,sortOrder` فقط (`generate-modules.ts:393-401, 469-488`)؛ السقف 100 صف ⇒ نفس حل Day 11 (`q` + equality + `isTruncated`) كـ fallback. |
| 9 | Bundle trigger off-by-one + `productType→BUNDLE` | **NEEDS INVESTIGATION** (BE-11) | لا يمنع شغل Day 12 (لا bundle UI). |
| 10 | قراءات عامة تسرّب DRAFT/inactive | **RISK** (BE-13) | ينطبق على products/packages/images/categories/subcategories/banners؛ **المتجر لا يستخدمها** (`/store/*` فقط — تحققت بالـ grep) ⇒ تقييدها آمن للمتجر. |

### 5.1 شغل الباك المطلوب (Gate `GB` منفصل)

| ID | البند | يخدم | أولوية |
|---|---|---|---|
| **BE-14** | فلاتر equality مدفوعة بالمولّد (config لكل model): `product-packages.productId`، `product-images.productId`، `subcategories.categoryId`، `categories/subcategories/shipping-*.isActive`، `shipping-tariffs.carrierId` | G3 reads، G5، GS | Recommended (fallback موجود) |
| **BE-15** | `POST /api/product-images/:id/set-primary` — transaction (unset القديم + set الجديد) + audit، OWNER/ADMIN، preserved module | G4 | **Required** لـ G4 (fallback: PATCHين متتاليين مع rollback — غير ذري، مرفوض كحل نهائي) |
| **BE-13** | قراءات الكتالوج العامة تحتاج auth (إزالة من `publicReadModels` للـ Product/ProductPackage/ProductImage/Category/Subcategory عبر المولّد) | سرية المسودات | **قرار مالك (Q-D12-5) قبل إدخال كتالوج حقيقي** |
| **BE-17** | DELETE محجوب بـ FK ⇒ `409 REFERENCED_BY_OTHER_RECORDS` بدل `FOREIGN_KEY_ERROR` المضلّل؛ SQLSTATE 23514 ⇒ `400 CHECK_VIOLATION` | رسائل G3/G4/G5 | Recommended |
| **BE-12+** | Zod: `sellingPrice ≥ 0`, `sizeValue > 0`, `compareAt > selling`; tariffs: `baseCost ≥ 0`, `etaMin ≤ etaMax` + رفض duplicate بفحص service (بلا schema change) | G3 + GS | Recommended / Required لـ GS |
| **BE-16** | whitelist لمفاتيح settings + schema لكل مفتاح + `PUT /system-settings/by-key/:key` (upsert) | GS | Required لـ GS فقط |
| **BE-18** | تطبيق `FREE_SHIPPING_THRESHOLD` في `checkout-totals` (أو إزالته من العرض) | GS | **حسب Q-D12-9** |
| Backfill | تشغيل `backfill-product-search.ts --apply` حيًّا (بعد موافقة المالك على الـ dry-run) | بحث المنتجات القديمة | قرار مالك |
| BE-11 | إصلاح trigger الـ bundle | bundle UI لاحقًا | مؤجّل |

---

## 6) الـ Gates

> Required = G0, GB, G1, G2, G3, G4, G5, G6, G7, G8. Optional = `GS`. كل Gate يفتحها المالك باسمها وتنتهي بـ `⛔ STOP`. الساعات لمطوّر واحد بدون وقت انتظار المالك.
> **شكل التسليم:** **12A = G0 + GB + G1 + G2** («أثبّت وأثبّت») ≈ 16 ساعة. **12B = G3 + G4 + G5 + G6 + G7 + G8** («أكمّل الكتالوج») ≈ 31 ساعة. **نقطة توقف إلزامية بين الاتنين:** قرار commit Day 11 محسوم من المالك (owner-only؛ ليس Gate blocker) + G2 كله PASS (أو تنازل مكتوب). **Cut line:** لو الوقت ضاق: 12B-1 = G3 + G4 (الصور)، 12B-2 = G5 (الأقسام). `GS` يتأجل Day 13A.

### G0 — `G0 — DAY 12 PREFLIGHT` (docs only) · ~1.5h
| Task | P | ما يتعمل | القبول |
|---|---|---|---|
| D12-G0-01 | P0 | تسجيل قرارات Q-D12-1..14 بنصها كـ **OWNER APPROVED** (2026-12-02) + حالة Q-D11-2/6/7/8/9 المتأخرة | كل قرار بنصه وحالته؛ لا استنتاج |
| D12-G0-02 | P0 | تسجيل حالة commit Day 11 كمسؤولية مالك فقط؛ لا يُعد غيابه blocker لـ G0 | commit/hash إن وُجد؛ لا stage/commit/push من المنفّذ |
| D12-G0-03 | P0 | baseline (HEAD، عدّ `git status`)؛ تسجيل baseline الفعلي بتاريخ 2026-12-02 | الأرقام أدناه مطابقة للأوامر |
| D12-G0-04 | P1 | ديون الوثائق D11-F9: تسجيل حالة كل بند وإجراءه، دون تعديل تاريخي غير مصرح | جدول الحالة أدناه يعكس المفتوح والمغلق |
| D12-G0-05 | P1 | جدول مراجعة بصرية مرقّم للمالك لـ G4/G5/G6/G7.1 (§13) | المالك يعلّم كل صف |
| D12-G0-06 | P0 | **المالك يشغّل `backend/scripts/verify-cloudinary.ts`** ويسجّل النتيجة (PASS/FAIL فقط، بدون قيم) | شرط لـ G4 لا لـ G1/G2؛ `OWNER ACTION PENDING` |
DoD: Q-D12-1..14 مسجّلة كـ OWNER APPROVED؛ baseline الفعلي مسجّل؛ ديون الوثائق وحالتها مسجّلة؛ لا كود/API/Cloudinary. `⛔ STOP — G0`

#### G0 Git baseline — 2026-12-02 (inspection baseline; read-only)
- Repo: `E:/NODE_JS/Udemy/Training` · Branch: `main` · HEAD: `513fca2541dc674ab2a3f80adc038ffdac1f0d33`.
- آخر commit: `513fca2 2026-11-28 20:38:28 +0200 End Day10`.
- Frontend: `49 M + 1 D + 66 ?? = 116` مدخل · tracked diff: `50 files, +2000/−630`.
- Backend: `4 M + 3 ?? = 7` مدخل · tracked diff: `4 files, +124/−28`.
- الإجمالي: `123` مدخلًا · `staged: 0` · لا commits بعد `End Day10`.
- Deleted: `frontend/lib/server/adminAllowlist.ts`.
- Backend untracked: `backfill-product-search.ts` · `product-search-fields.ts` · `product-search-fields.test.ts`.
- `git diff --check`: EXIT 0.

#### G0 documentation-debt status — 2026-12-02
| البند | الحالة | ملاحظة |
|---|---|---|
| `DAY11_TASKS.md` رأس `PLAN ONLY` | **OPEN** | لم يُعدّل في هذه الجلسة |
| `PROGRESS.md` رأس `§87` | **RESOLVED** | تحديث الرأس إلى `§95` في تسجيل القرارات |
| `frontend/AGENTS.md` يشير إلى `§§90–93` | **OPEN** | يحتاج docs-only sync لاحقًا |
| `FRONTEND_TASKS_10_DAYS.md` رأس Days 10–12 | **OPEN** | يحتاج تحديثًا وثائقيًا لاحقًا |
| `DAY12_TASKS.md` حالة `NO GATE OPENED` | **RESOLVED** | صارت `G0 PREFLIGHT COMPLETE + OWNER APPROVED` |
| `DAY12_TASKS.md` baseline قديم | **RESOLVED** | صار مطابقًا لـ G0 baseline أعلاه |
| ترقيم أقسام `PROGRESS` | **OPEN** | لم يُوحَّد تاريخيًا |
| PII في `PROGRESS §76/§82.2` | **RESOLVED** | حُجب بموجب Q-D12-13 |
| Q-D11-2/6/7/8/9 | **OPEN** | لا إجابات مخترعة |
| commit Day 11 | **OWNER RESPONSIBILITY** | ليس G0 blocker؛ لا commit من المنفّذ |
| Cloudinary verification | **OWNER ACTION PENDING** | شرط لـ G4 |
| المراجعة البصرية للمالك | **OWNER ACTION PENDING** | لا `OWNER ACCEPTED` |

### GB — `GB — DAY 12 BACKEND PREREQUISITES` (باك، إذن مستقل، بالتوازي مع G1) · ~6h
BE-14 (filters بالمولّد)، BE-15 (set-primary)، BE-17، BE-12+ (الجزء الخاص بالباكدجات الآن، التعريفات لو GS)، + BE-13 لو Q-D12-5 = نعم، + (BE-16/BE-18 فقط لو GS مفعّل). `backfill --apply` بعد موافقة صريحة. DoD الباك حسب `backend/AGENTS.md §13` (`prisma validate`, `tsc`, `build`, `npm test`, `verify-swagger.ts`)؛ بلا schema/migration؛ المولّد هو مكان التعديل (لا تعديل يدوي لـ generated modules). دليل: API فقط (فلتر، set-primary على منتج `zz-d12-`، 401 على قراءة عامة بعد BE-13). `⛔ STOP — GB`

### G1 — `G1 — DAY 12 DAY-11 STABILIZATION` (source) · ~5h
| Task | P | ما يتعمل | ملفات (إرشادية) | التحقق |
|---|---|---|---|---|
| D12-G1-00 | P0 | **أعد إنتاج D11-F3/F4/F5 في المتصفح قبل أي لمس** + اللقطات تُفتح | أدلة فقط | before-evidence مفتوح |
| D12-G1-01 | P0 | **F3:** لوحة الجاهزية تتحول لشريط من سطر واحد (✓ «جاهز للعرض في المتجر» / ✗ «N ملاحظات») وتنفتح بـ `<details>`/toggle؛ **تفتح تلقائيًا فقط لو فيه blocking fail**؛ جدول الباكدجات والفورم يظهروا في أول viewport | `ProductReadinessPanel.tsx`, `workspaceMotionClass.ts`, `messages` | لقطات حقيقية: حالة جاهز + حالة فاشلة (من G2) |
| D12-G1-02 | P0 | **F4:** breadcrumb **قائم على نمط المسار** مش الـ segment: `products/new` ⇒ «منتج جديد»، `products/:id/packages/new` ⇒ «باقة جديدة»، `…/packages/:pid/edit` ⇒ «تعديل الباقة»، + جاهز لـ images/categories/settings؛ مقطع id مخفي | `lib/dashboardBreadcrumb.ts` (+ `dashboardRoutePatterns.ts`), `DashboardBreadcrumb.tsx` | اختبار vitest + لقطات AR/EN |
| D12-G1-03 | P0 | **F5 (Q-D12-6):** sidebar ثابت من `lg` (Sheet تحته)؛ وعمود الإجراءات في جداول المنتجات/الباكدجات **قابل للوصول بدون scroll أفقي** (عمود sticky `end-0` أو تحويل لكروت ≤768) | `Sidebar.tsx`, `DashboardShell.tsx`, `ProductsTable.tsx`, `PackagesTable.tsx` | قياس العرض عند 360/768/1024/1440 + لقطات |
| D12-G1-04 | P0 | **F6 (Q-D12-2):** إضافة `vitest` (dev dep) + `npm run test`؛ أول الاختبارات: registry resolution، body schemas (فلوس/أرقام عربية/compareAt)، `productReadiness` (حالات الـ harness العشر + الحالات الفاشلة)، breadcrumb، `productStatusActions`، `normalizeDigits`، `packageFormErrors` | `vitest.config.ts`, `tests/**` | `npm run test` EXIT 0؛ يضاف لـ DoD |
| D12-G1-05 | P1 | **F10:** نصوص بنود الجاهزية تصف **النتيجة** («فيه صورة» / «مفيش صورة بعد») + لينك بند الحالة يفتح الإجراء | `productReadiness.ts`, `messages` | DOM + اختبار |
| D12-G1-06 | P0 | **split استباقي** للملفات عند 150: `store/dashboardApi.ts` ⇒ endpoints المنتجات في `store/dashboardProductEndpoints.ts`؛ `hooks/useProductForm.ts` ⇒ استخراج `useProductFormErrors.ts`؛ `validation/adminPackageForm.ts` ⇒ تقسيم schema/refinements | الملفات المذكورة | لا ملف >140 سطر بعد التقسيم |
Out of scope: أي ميزة جديدة. DoD: before/after مفتوح، `lint/check/tsc/build/test` خضرا، لا ECommerce↔Dashboard imports. `⛔ STOP — G1`

> **G1 STATUS (2026-12-03):** SOURCE + AUTOMATED + BROWSER DOM PASS — 7 test files / 34 tests؛ after evidence في `d12-g1-evidence` (11 PNG فريدة)؛ **حالة readiness الفاشلة مؤجلة إلى G2** لعدم وجود منتج غير ACTIVE حقيقي بلا live write؛ `VISUAL = NOT TESTED` لأن الموديل لا يستطيع قراءة الصور. لا commit ولا live writes. `AWAITING OWNER ACCEPTANCE`.

### G2 — `G2 — DAY 12 DAY-11 LIVE PROOF` (أدلة فقط — **المالك حاضر**، إذن كتابة صريح) · ~3.5h + وقت المالك
> هذه الـ Gate هي **السبب الأول** لـ Day 12: تقفل D11-F1. بدونها G4/G5 ممنوعين.
1. **جلسة كتابة حية مُرخَّصة** على منتج `zz-d12-<UTC>` (بدون DELETE؛ التنظيف = Archive): create DRAFT ⇒ **لوحة الجاهزية تعرض الحالة الفاشلة لأول مرة** (لقطة تُفتح) ⇒ باكدج 1 (سعر + compareAt) ⇒ باكدج 2 (حجم آخر) ⇒ **failing-insert probes** (SKU مكرر ⇒ 409 + `field=sku`؛ compareAt ≤ selling؛ barcode مكرر) لتسجيل الأشكال الحقيقية للأخطاء ⇒ quick stock toggle ⇒ إخفاء/إظهار (confirm) ⇒ Activate المنتج ⇒ جاهزية خضرا.
2. **انعكاس المتجر (D10-F7):** المنتج يظهر في listing + detail بالسعر المدخل ≤10 ثواني؛ تعديل السعر ≤10 ثواني؛ تغيير slug (القديم يختفي)؛ باكدج مخفي يختفي؛ OUT_OF_STOCK يبان؛ **البحث يلاقي المنتج** (BE-10 + backfill للقديم). لو فيه lag ⇒ قرار: إصلاح الـ tag/`expire` أو تقليل `cacheLife('minutes')` لـ `store-products`.
3. **F6 runtime:** Activate ⇒ Archive ⇒ Restore ⇒ Activate: `publishedAt` الأول محفوظ.
4. **الأدوار:** المالك ينشئ ADMIN وSTAFF test (Swagger)؛ STAFF: لا أدوات كتابة، URL مباشر `/products/new` يحوّل، كتابة ⇒ 403 مترجم؛ ADMIN = نفس صلاحيات OWNER على المنتج/الباكدج؛ + (اختياري) موظف معطّل/توكن منتهي/logout.
5. مراجعة بصرية للمالك على الجدول المرقّم (§13) بعد G1.
DoD: **كل صف PASS/FAIL/BLOCKED بملف**؛ صفر BLOCKED إلا بتنازل مالك مكتوب؛ create success مُثبت. `⛔ STOP — G2`

### G3 — `G3 — DAY 12 ADMIN PROXY V3 + UPLOAD PLUMBING` (بلا UI) · ~6h
| Task | ما يتعمل |
|---|---|
| D12-G3-01 | registry: `routes/imageRoutes.ts` (GET list/by-id، POST، PATCH، **DELETE لـ `product-images/:id` فقط** عبر flag لكل resource — Q-D12-3)، `routes/catalogRoutes.ts` (categories + subcategories: GET/POST/PATCH، **DELETE مرفوض**)، `routes/uploadRoutes.ts` (`POST /uploads/sign` body `{kind}` strict ⇒ `product\|category`) |
| D12-G3-02 | validation: `adminProductImage` (create: `url` إلزامي + نمط Cloudinary، `alt*` max، `sortOrder` int≥0، `isPrimary`؛ update: dirty only ولا `productId`)، `adminCategoryForm`/`adminSubcategoryForm` (slug regex، `null` لا `""`، `.strict()`، max lengths)، `adminUploadSign` (response schema) |
| D12-G3-03 | **`lib/cloudinaryUpload.ts`** (استخراج مشترك من `lib/proofUpload.ts`: تحقق ملف ext+mime+حجم ≤ الحد (Q-D12-8)، بناء FormData بنفس الحقول الموقّعة فقط، **XHR لتقدّم الرفع**، Zod على رد Cloudinary)؛ `proofUpload.ts` يفوّض له (تغيير صغير + اختبار + فحص متصفح لمسار إثبات الدفع) — الـ dashboard والـ store يتشاركوا عبر `lib/` مش import متبادل |
| D12-G3-04 | `response` للـ sign: `Cache-Control: no-store`؛ التوقيع لا يُسجَّل؛ 429/`UPLOADS_NOT_CONFIGURED` ⇒ أكواد مترجمة (`adminError`: `UPLOAD_NOT_CONFIGURED`, `RATE_LIMITED`, `REFERENCED_BY_OTHER_RECORDS`, `IMAGE_PRIMARY_CONFLICT`) |
| D12-G3-05 | revalidation map `lib/server/storefrontTags.ts`: image write ⇒ `store-products` + `store-product-<slug>`؛ category/subcategory write ⇒ `store-categories` + `store-products`؛ (GS: settings ⇒ `store-settings`) — fail-open كما هو |
| D12-G3-06 | RTK: `store/dashboardImageEndpoints.ts`, `store/dashboardCatalogEndpoints.ts` (`injectEndpoints`، tags `AdminImages`, `AdminCategories`)؛ types في `interface/dashboardImage.ts` (موجود read-only — يُوسَّع), `interface/dashboardCatalog.ts` |
| D12-G3-07 | RSC reads: `lib/server/adminImageQueries.ts` (`getAdminProductImages(productId)` بفلتر BE-14 أو fallback `q`+equality+`isTruncated`)، `adminCatalogQueries.ts` (`getAdminCategoryTree()`) |
| D12-G3-08 | اختبارات vitest للـ registry الجديد + schemas + `cloudinaryUpload` (ملفات ممنوعة، حجم، امتداد/mime، Zod الرد) |
Verification: lint/check/tsc/build/test؛ **API rejection matrix** (§9.3) بما فيها `DELETE` على كل resource ما عدا الصور، `kind` غير مسموح، `productId` في PATCH صورة، `url` غير Cloudinary، `slug` عربي؛ لا write صالح هنا. `⛔ STOP — G3`

### G4 — `G4 — DAY 12 PRODUCT IMAGES` (UI + كتابة) · ~9h — **يتطلب: G2 PASS + Cloudinary verified + BE-15**
| Task | ما يتعمل |
|---|---|
| D12-G4-01 | route `products/[id]/images/page.tsx` (رقيقة) + `ProductSubNav` يزيد «الصور» (التفاصيل · الباكدجات · الصور)؛ `ProductWorkspaceFrame` يعيد استخدام الإطار |
| D12-G4-02 | `components/Dashboard/Products/Images/*`: `ImagesSection` (RSC) ⇒ `ImagesGrid` ⇒ `ImageCard` (معاينة بـ `StoreImage`، primary badge، alt، ترتيب)؛ حالات: skeleton مطابق، error، **empty** («المنتج ده من غير صور — العميل مش هيشوفه كويس»…)، success |
| D12-G4-03 | `ImageUploader`: dropzone (سحب/اختيار/كيبورد)، طابور متعدد (تزامن ≤2)، **حلقة تقدّم متحركة لكل ملف** (XHR progress)، معاينة محلية (`URL.createObjectURL` + revoke)، حالات `queued→signing→uploading→saving→done/error` + retry؛ **فشل الحفظ بعد نجاح الرفع ⇒ إعادة محاولة الـ POST بنفس `secure_url` بدون إعادة رفع** |
| D12-G4-04 | `hooks/useImageUpload.ts` (طابور + sign + upload + create) و`useImageActions.ts` (primary/alt/reorder/delete)؛ أول صورة بتبقى primary تلقائيًا؛ `isPrimary` عبر BE-15؛ ترتيب بأسهم (swap `sortOrder` بـ PATCHين ⇒ تنبيه إنه غير ذري، أو حقل رقمي) |
| D12-G4-05 | `ImageEditDialog` (alt عربي/إنجليزي، `dir` صح)، `ImageDeleteDialog` (confirm؛ يوضح إن ملف Cloudinary يفضل ويُنظَّف يدويًا)، حارس الدور (STAFF لا يرى أدوات) |
| D12-G4-06 | **صور الديمو (picsum):** badge «صورة تجريبية» (غير Cloudinary)، **لا يُرسل `url` في PATCH أبدًا**، إجراء «استبدال» = رفع جديد + حذف القديم |
| D12-G4-07 | readiness: بند الصورة fixHref ⇒ صفحة الصور؛ يتحول من advisory لـ **blocking؟ (Q-D12-8)** — التوصية: يفضل advisory (المتجر يتحمل منتج بدون صورة) |
| D12-G4-08 | live test (إذن صريح): رفع صورتين لمنتج `zz-d12-`، primary swap، تعديل alt، ترتيب، حذف؛ انعكاس المتجر ≤10 ثواني (listing card + gallery) |
Out of scope: crop/edit في المتصفح، ضغط تلقائي، رفع من URL، banners. `⛔ STOP — G4`

### G5 — `G5 — DAY 12 CATEGORIES & SUBCATEGORIES` (UI + كتابة) · ~7h — **يتطلب: G2 PASS + G3** (ويستعمل `ImageUploader` من G4 — لو G4 لم يُقفل يُستخرج الـ uploader في G3)
| Task | ما يتعمل |
|---|---|
| D12-G5-01 | nav «الأقسام» (`/dashboard/categories`، OWNER/ADMIN، `isAvailable:true`) + page رقيقة + `CategoriesSection` (RSC) ⇒ `CategoryTree` (كارت قسم + subcategories بتفتح/تقفل بسلاسة) |
| D12-G5-02 | عرض: صورة، nameAr/En، slug، sortOrder، badge فعّال/معطّل، عدد الأقسام الفرعية (محسوب من نفس القراءة)؛ states كاملة |
| D12-G5-03 | `Model/Category/*`: `CategoryDialog` shell + `CategoryForm` + `CategoryFields` + `useCategoryForm`؛ نفس لـ subcategory (Q-D12-7: dialog للنماذج الصغيرة، routes تفضل للمنتج)؛ **slug مولّد من nameEn** وقابل للتعديل + **تحذير تغيير slug** (رابط عام)؛ صورة عبر `ImageUploader kind=category` |
| D12-G5-04 | **تعطيل قسم/قسم فرعي** بحوار تأكيد صريح: «كل المنتجات تحته هتختفي من المتجر» (العدد غير متاح بدون BE-4 فنكتفي بعدد الفرعي)؛ **لا حذف** (زر غير موجود + شرح)؛ ترتيب بأسهم/حقل رقمي |
| D12-G5-05 | فورم المنتج: select القسم الفرعي مجمّع بالقسم، **المعطّل disabled** بسبب مكتوب؛ readiness بند القسم fixHref ⇒ `/dashboard/categories` |
| D12-G5-06 | revalidation `store-categories` + `store-products`؛ تحقق إن الهوم/الكتالوج يعكس التغيير ≤10 ثواني |
| D12-G5-07 | live test (إذن صريح): قسم + فرعي `zz-d12-` بصورة، تعطيل/تفعيل، انعكاس المتجر، ثم تعطيل نهائي للتنظيف |
`⛔ STOP — G5`

### GS — `GS — DAY 12 STORE SETTINGS & SHIPPING` (اختياري — يتأجل Day 13A لو BE-16/Q-D12-9 غير جاهزين) · ~9h
- `/dashboard/settings` (OWNER/ADMIN): أقسام **عام** (الضريبة كنسبة % ⇄ كسر عشري **بتحويل دقيق** + مثال حي «100 ج.م ← 114 ج.م» + تأكيد «تسري على الطلبات الجديدة»)، **تواصل** (واتساب/تليفون/إيميل/مواعيد/عنوان — يُعاد استخدام تطبيع `lib/whatsapp.ts`/`siteContact.ts`)، **سوشال** (4 روابط https فقط)، **شحن**.
- الشحن: carriers (اسم، code `[A-Z0-9_-]`، فعّال) + tariffs (محافظة/مدينة نص حر مقصوص ≥2 حرف + اقتراحات من القيم الموجودة، `baseCost ≥ 0`، ETA min ≤ max، فعّال) + **كشف التكرار client-side** + لوحة «اللي العميل بيشوفه» من `/store/shipping/areas` + تنبيه «من غير تعريفة ⇒ checkout يرفض `SHIPPING_AREA_NOT_CONFIGURED`، والأرخص هو اللي بيتطبّق». **لا reference data للمحافظات هنا** (قاعدة §7.2 في `FRONTEND_TASKS_10_DAYS.md`: الجغرافيا الإدارية ≠ قابلية التوصيل).
- `FREE_SHIPPING_THRESHOLD`: **لا يظهر في الواجهة** إلا بعد BE-18 (Q-D12-9).
- upsert للإعدادات: لو BE-16 موجود ⇒ by-key؛ وإلا `GET ?q=KEY` + equality + POST/PATCH مع معالجة 409 بإعادة القراءة.
- revalidation `store-settings`؛ live test بإذن صريح على قيم اختبار تُسترجع بعد الاختبار.
`⛔ STOP — GS`

### G6 — `G6 — DAY 12 STYLE & MOTION` (owner-led) · ~2.5h
مرشّحين للحركة (تتقرر مع المالك لحظيًا، بالـ tokens والـ wrappers الموجودة و`motion-safe/motion-reduce`): طي/فتح شريط الجاهزية بسلاسة، حلقة تقدّم الرفع + نبضة الـ dropzone، دخول كروت الصور بـ stagger، تبادل أماكن عند الترتيب (CSS transitions — `LazyMotion` بلا layout animations)، فتح/غلق الـ subcategories، `Shake` للـ slug/duplicate، `CountUp` لعدّادات الجاهزية (لو يليق). لا keyframes جديدة بلا سبب؛ لا حركة تخفي محتوى فوق الـ fold. `⛔ STOP — G6`

### G7 — `G7 — DAY 12 BROWSER EVIDENCE` · ~4.5h
Matrix §12. قواعد: **حالات بيانات حقيقية**، كل لقطة تُفتح وتُوصف، md5 scan، الأدلة خارج الريبو، بلا إيميل/توكن/id في الوثائق. `⛔ STOP — G7`

### G8 — `G8 — DAY 12 FINAL REVIEW & HANDOFF` (مراجعة/وثائق فقط) · ~2h
مراجعة مستقلة بنفس منهج هذا المستند: إعادة `lint/check/tsc/build/test`، `git status/diff --stat`، مسح الأحجام و dead-code، التحقق من كل ادعاء Day 12 بالملفات والبيانات واللقطات **المفتوحة**، إعادة عدّ JSON، فحص أسرار/PII، مزامنة `AGENTS.md` (registry، images/categories، vitest) و`PROGRESS.md` وهذا الملف. **ممنوع داخل G8:** إصلاحات، فتح Day 13، وسم OWNER ACCEPTED/PRODUCTION READY بدل المالك، commit. `⛔ STOP — G8`

---

## 7) الاعتماديات والمسار الحرج

```
G0 ─► G1 ─► G2 (live proof, المالك حاضر) ─► G4 ─► G5 ─► (GS) ─► G6 ─► G7 ─► G8
مالك: commit Day 11 مستقل (Q-D12-1) — ليس Gate blocker ولا ينفّذه المنفّذ
  └─► GB (باك) ───────────────┐                    ▲
        BE-14/15/17/13 ───────┴───► G3 (بلا UI، بالتوازي مع G1/G2) ──┘
المالك: commit Day 11 (owner-only) · `backend/scripts/verify-cloudinary.ts` · حسابات ADMIN/STAFF · إذن كتابة · مراجعة بصرية
```
المسار الحرج: G0 ← G1 ← **G2** ← G4 ← G5 ← G7. GB وG3 خارج مسار الواجهة لكن على مسار القبول. Day 13 (باك: BE-1/2/3/4/9 + `D15` الباك مبكرًا لو أمكن) لا يبدأ من الفرونت قبل G8.

---

## 8) الملفات المتوقعة (إرشادية — المنفّذ يسلّم القايمة النهائية قبل الكود)

| المنطقة | الملفات | الوظيفة |
|---|---|---|
| G1 | `ProductReadinessPanel.tsx`, `lib/dashboardBreadcrumb.ts` (+`dashboardRoutePatterns.ts`), `Sidebar.tsx`, `DashboardShell.tsx`, `ProductsTable.tsx`, `PackagesTable.tsx`, `productReadiness.ts`, `store/dashboardProductEndpoints.ts`, `vitest.config.ts`, `tests/**`, `messages/*` | إصلاحات D11-F3..F10 + vitest + split |
| G3 | `lib/server/admin/routes/{imageRoutes,catalogRoutes,uploadRoutes}.ts`, `lib/server/admin/routeTable.ts`, `lib/server/storefrontTags.ts`, `lib/cloudinaryUpload.ts`, `lib/proofUpload.ts` (يفوّض), `validation/{adminProductImage,adminCategoryForm,adminSubcategoryForm,adminUploadSign}.ts`, `store/dashboard{Image,Catalog}Endpoints.ts`, `interface/dashboard{Image,Catalog}.ts`, `lib/server/admin{Image,Catalog}Queries.ts` | registry + upload + RTK |
| G4 | `app/…/products/[id]/images/page.tsx`, `components/Dashboard/Products/Images/{ImagesSection,ImagesGrid,ImageCard,ImageUploader,ImageUploadItem,ImageEditDialog,ImageDeleteDialog}.tsx`, `hooks/{useImageUpload,useImageActions}.ts`, `components/Skelton/ImagesGridSkeleton.tsx` | الصور |
| G5 | `app/…/categories/page.tsx`, `components/Dashboard/Categories/*`, `components/Dashboard/Model/Category/*` (حسب اصطلاح `Model/`)، `hooks/{useCategoryForm,useSubcategoryForm}.ts`, `lib/slugify.ts`, `data/dashboardNavLinks.ts` | الأقسام |
| الكل | `messages/{ar,en}.json` (نفس المفاتيح)، `docs/PROGRESS.md` | i18n + سجل |
لا يُلمس: `store/baseApi.ts`, `components/ECommerce/**` (ما عدا تفويض `proofUpload` المذكور وبفحص متصفح)، `.env*`, `package.json` (ما عدا vitest بقرار Q-D12-2)، الباك (ما عدا `GB`).

---

## 9) عقود الـ API

### 9.1 الـ proxy بعد G3 (الباقي `404 ROUTE_NOT_ALLOWED`)
| الطريقة + المسار | Query | Body (strict) | الهدف |
|---|---|---|---|
| GET `/product-images` | `q,limit≤100,sortBy,sortOrder`(+`productId` بعد BE-14) | — | `/product-images` |
| GET `/product-images/:id` | — | — | `/product-images/:id` |
| POST `/product-images` | — | `{productId,url*,altAr?,altEn?,sortOrder,isPrimary}` | `/product-images` |
| PATCH `/product-images/:id` | — | dirty subset بلا `productId`/`url` قديم | `/product-images/:id` |
| **DELETE** `/product-images/:id` | — | — | **الوحيد المسموح** (Q-D12-3) |
| POST `/product-images/:id/set-primary` | — | — | بعد BE-15 |
| GET/POST/PATCH `/categories`, `/subcategories` | `q,limit,page` | form schemas | بلا DELETE |
| POST `/uploads/sign` | — | `{kind: "product"\|"category"}` | `/uploads/sign` (no-store) |
| (GS) GET/POST/PATCH `/system-settings`, `/shipping-carriers`, `/shipping-tariffs` | `q,limit` | form schemas | بلا DELETE |

### 9.2 رفع الصورة (browser ← Cloudinary مباشرة، الملف لا يمر بالسيرفر)
`POST /api/admin/uploads/sign {kind}` → `{cloudName, apiKey, timestamp, signature, folder, allowedFormats, uploadUrl}` → المتصفح `POST uploadUrl` بـ FormData **بالحقول الموقّعة فقط** (`file, api_key, timestamp, signature, folder, allowed_formats`) → رد فيه `secure_url` → `POST /api/admin/product-images {url: secure_url …}`. التحقق: `uploadUrl === https://api.cloudinary.com/v1_1/<cloudName>/image/upload`؛ الامتداد+الـ mime ضمن `allowedFormats`؛ الحجم ≤ الحد؛ `secure_url` يبدأ بـ `https://res.cloudinary.com/`.

### 9.3 مصفوفة الرفض (G3 — بلا كتابة صالحة)
بلا cookie ⇒ 401 · Origin غريب/مفقود ⇒ 403 · حقل غير معروف ⇒ 400 · `url` غير Cloudinary ⇒ 400 · `productId` في PATCH صورة ⇒ 400 · slug عربي ⇒ 400 · `kind:"banner"` ⇒ 400 · `DELETE` على `/categories`/`/subcategories`/`/products`/`/product-packages` ⇒ 405 · `DELETE /product-images/..` ⇒ 400 · جسم >64KB ⇒ 413 · STAFF cookie على كتابة ⇒ 403 مترجم (بعد G2).

---

## 10) الأمان والتحقق

1. التوكن httpOnly فقط؛ التوقيع `no-store` ولا يُسجَّل؛ `apiKey` عام بطبيعته، `api_secret` لا يصل للمتصفح أبدًا.
2. الـ registry مغلق افتراضيًا؛ **DELETE مسموح لمورد واحد فقط** بـ flag صريح + اختبار؛ لا `search*` ولا timestamps من المتصفح.
3. الرفع: whitelist امتداد/mime/حجم client-side **ولا يُعتمد عليه** — الباك/Cloudinary هو الحد الفعلي (لا حد حجم في التوقيع ⇒ مخاطرة مقبولة موثّقة؛ Q-D12-8).
4. الصور القديمة الغير-Cloudinary تُعرض ولا تُرسل في PATCH.
5. قراءات الكتالوج العامة تسرّب المسودات حتى BE-13 — **تنبيه صريح للمالك قبل إدخال أي DRAFT حقيقي**.
6. CSP مؤجّل لـ Day 15 مع قايمة allowances (`connect-src https://api.cloudinary.com`, `img-src https://res.cloudinary.com`, `frame-ancestors`)؛ headers الحالية (`nosniff`, referrer, `X-Frame-Options`) باقية.
7. الأدلة بلا إيميل/توكن/cookie/employee id؛ خارج الريبو.

---

## 11) عربي/إنجليزي، RTL/LTR، متجاوب

- كل النصوص في `messages/{ar,en}.json` بنفس المفاتيح؛ ICU بأقواس مفردة؛ plurals عربية كاملة (6 فئات) لأي عدّاد (صور، ملاحظات، أقسام فرعية).
- Logical utilities فقط؛ **slug/SKU/URL/أرقام `dir="ltr"`** داخل RTL؛ تطبيع الأرقام العربية في أي حقل رقمي (ترتيب، حجم).
- الأهداف 360/768/1024/1440؛ **عند 768 و360 جدول/شبكة الصفحة الأساسية تظهر بدون scroll طويل** (D11-F3)، والإجراءات الأساسية في الصف بدون scroll أفقي (D11-F5).
- حقول الرفع: label ظاهر، `aria-live` للتقدّم، تشغيل كيبورد كامل، 44px، لا لون وحده للحالة، `prefers-reduced-motion` محترم.

---

## 12) استراتيجية الاختبار والأدلة

**آلي (كل أمر لوحده من `frontend/`):** `npm run lint` · `npm run check` · `tsc --noEmit` · **`npm run test` (جديد)** · `npm run build` (أعد تشغيل dev بعده) · `git status --short --untracked-files=all` · `git diff --check` · `git diff -- package.json package-lock.json` (غير فارغ ⇒ STOP إلا vitest المعتمد). `build` ليس دليل متصفح.

**المتصفح (G7، Chrome CDP على `localhost:3001`):**
| المجموعة | الحالات |
|---|---|
| A إصلاحات Day 11 | F3 شريط الجاهزية مطوي/مفتوح حسب الحالة؛ F4 breadcrumb لكل مسار؛ F5 الإجراءات بدون scroll أفقي عند 768 |
| B Day 11 الحي (من G2) | create/edit/status/باكدجات/quick actions/duplicate SKU/CHECK/revalidation/بحث/أدوار — **كلها PASS مش BLOCKED** |
| C الصور | رفع واحدة/متعددة، فشل رفع (ملف ممنوع/كبير/قطع شبكة) ثم retry، فشل حفظ بعد رفع، أول صورة primary، تبديل primary، alt، ترتيب، حذف + confirm، صورة ديمو (picsum) لا تُرسل، empty/error، STAFF بلا أدوات |
| D الأقسام | إنشاء قسم/فرعي بصورة، slug تلقائي + تحذير تعديل، تكرار slug (409 + field)، تعطيل بحوار، لا حذف، المنتج بقسم معطّل ⇒ readiness فاشل بلينك يعمل |
| E انعكاس المتجر | صورة جديدة/primary/قسم جديد تظهر ≤10 ثواني (AR+EN) |
| F الأدوار/الجلسة | OWNER/ADMIN/STAFF، cookie غير صالح، logout |
| G التخطيط | AR/EN × 360/768/1024/1440، الثيمات الأربعة (على الأقل واحد من كل نوع شاشة جديدة)، reduced motion، كيبورد (Tab/Escape/focus return) |
| H السجلات | console errors=0، network failures غير متوقعة=0، token scan (URL/DOM/bundles/API/Cloudinary requests) |
| GS (لو اتنفّذ) | ضريبة 0/14 ⇒ إجمالي المتجر صحيح، tariff جديدة تظهر في checkout، duplicate، `etaMin>etaMax` مرفوض، settings لا تبوّظ الـ checkout |

**قواعد الأدلة البصرية:** حالات حقيقية (منتج DRAFT/INACTIVE/ARCHIVED فعلي، قسم معطّل فعلي)؛ كل لقطة تُفتح وتُوصف؛ فحص تكرار md5؛ عند 360 و768-مع-sidebar إلزاميين لكل شاشة جديدة؛ فحص المراجع مسجّل **منفصلًا** عن OWNER ACCEPTED.

---

## 13) القبول البصري وقبول المالك

**جدول المالك (يعلّم كل بند؛ غير معلَّم = غير مقبول):**
1. شاشات Day 11 بعد G1: شريط الجاهزية، جدول الباكدجات، فورم الباكدج (AR+EN)، حوار الإخفاء، breadcrumb، الثيمات.
2. الباكدجات في حالة حقيقية فاشلة (من G2) وحالة جاهزة.
3. صفحة الصور: الرفع والتقدّم والـ primary والترتيب وحالة empty (نص ومكان الأزرار على الموبايل).
4. الأقسام: شجرة القسم/الفرعي، حوار التعطيل، تحذير الـ slug.
5. انعكاس المتجر: صورة/سعر/قسم يظهروا صح (AR+EN) بعد الحفظ.
6. مستوى الشكل والحركة (G6) — نقرره معًا.
قبول Day 12 منفصل عن PRODUCTION READY (يفضل **NOT READY**: BE-5/6/8، CSP، نشر، D15، شحن/إعدادات/طلبات).

**DoD (Day 12):** كل Required Gates مقفولة بأدلة · **صفر BLOCKED موروث من Day 10/11 (أو تنازل مكتوب)** · D11-F1..F6/F10 مقفولة (قبل/بعد) · Day 11 commit status محسوم من المالك (owner-only؛ ليس Gate blocker) · منتج `zz-d12-` كامل (قسم نشط + صورة + باكدجات) ظاهر ومشترى وملاقى في البحث · rejection matrix خضرا · `lint/check/tsc/build/test` خضرا · لا ملف >200 (هدف ≤150، بعد split G1-06) · لا `any`/ألوان خام/نص hard-coded · `ar`=`en` · لا تسرّب توكن · لا dependency drift عدا vitest المعتمد · لقطات مفتوحة وموصوفة · الوثائق متزامنة في G8.

---

## 14) المخاطر والقرارات

### 14.1 المخاطر
| ID | الخطر | التخفيف |
|---|---|---|
| R-D12-UNPROVEN | البناء فوق أنبوب كتابة غير مُثبت (D11-F1) | G2 hard prerequisite لـ G4/G5 |
| R-D12-LOSS | Day 11 غير مُلتزم | مسؤولية مالك فقط (Q-D12-1)؛ ليس G0 blocker؛ يُسجّل baseline ويُراجع قبل G1 |
| R-D12-CLOUDINARY | المفاتيح قد تكون غير صالحة/مُلغاة | `backend/scripts/verify-cloudinary.ts` قبل G4؛ لو فشل ⇒ G4 BLOCKED بالسبب (G5 يستمر بلا رفع صور) |
| R-D12-PRIMARY | primary swap غير ذري (409) | BE-15 قبل G4 |
| R-D12-PICSUM | PATCH لصورة ديمو يفشل (picsum مرفوض) | dirty-fields + استبدال بالرفع |
| R-D12-ORPHAN | حذف صورة يترك asset يتيم في Cloudinary | موثّق + تنظيف يدوي؛ مراجعة لاحقة |
| R-D12-DRAFT-LEAK | القراءات العامة تسرّب المسودات | BE-13 قبل إدخال البيانات الحقيقية |
| R-D12-CASCADE | حذف category/carrier يحذف تابعين صامتًا | لا DELETE من الواجهة؛ تعطيل فقط |
| R-D12-PROOF-REGRESSION | استخراج `cloudinaryUpload` قد يكسر رفع إثبات الدفع | اختبارات + فحص متصفح لمسار الدفع |
| R-D12-FREESHIP | وعد شحن مجاني بلا تطبيق (§1.5) | Q-D12-9؛ لا UI قبل BE-18 |
| R-D12-SCOPE | ضغط لإضافة CSV/aliases/bundles/orders | §4.3؛ أي إضافة = Gate جديد |
| R-D12-ESTIMATE | ~47 ساعة required | شكل الجلستين + cut line |
| R-D12-D15 | multi-subcategory لاحقًا يغيّر DTO/forms | عزل افتراض «قسم فرعي واحد» في select واحد وبند readiness واحد |

### 14.2 قرارات المالك المعتمدة — Q-D12-1..14 (2026-12-02)
> كل البنود التالية `OWNER APPROVED`. التسجيل وثائقي فقط؛ لا يفتح أي Gate تنفيذي. **Q-D12-4 مقسّم ولا يسمح بـ live writes أو backfill APPLY.**

| # | قرار المالك | الحالة |
|---|---|---|
| Q-D12-1 | commit Day 11 مسؤولية المالك فقط؛ ممنوع stage/commit/push من المنفّذ؛ غياب commit ليس Gate blocker. | **OWNER APPROVED** |
| Q-D12-2 | إضافة `vitest` و`npm run test` مع اختبارات آلية ذات معنى. | **OWNER APPROVED** |
| Q-D12-3 | حذف صورة المنتج يحذف سجل DB فقط؛ لا destroy تلقائي لـ Cloudinary؛ يُوثّق احتمال orphan. | **OWNER APPROVED** |
| Q-D12-4 | تقسيم الموافقات: G2 والحسابات الحية منفصلان؛ backfill dry-run مسموح داخل نطاقه؛ APPLY يحتاج موافقة مالك صريحة بعد مراجعة output. القرار **لا يفتح live writes**. | **OWNER APPROVED — SPLIT** |
| Q-D12-5 | تنفيذ `BE-13` والتحقق منه قبل كتالوج حقيقي؛ منع تسريب DRAFT/inactive من public endpoints. | **OWNER APPROVED** |
| Q-D12-6 | sidebar ثابت؛ إجراءات الجداول accessible عند العروض المدعومة بدون scroll أفقي لعمود الإجراءات. | **OWNER APPROVED** |
| Q-D12-7 | Dialogs لإنشاء/تعديل categories/subcategories إلا لو constraint تقني موثق يفرض routes. | **OWNER APPROVED** |
| Q-D12-8 | 5 MB max للصورة، 10 صور/منتج، والفرض عند validation/upload boundaries لا UI hints فقط؛ readiness **advisory** إلا لو قاعدة باك/أعمال تفرض blocking. | **OWNER APPROVED** |
| Q-D12-9 | إخفاء وعد `FREE_SHIPPING_THRESHOLD` من customer-facing UI حتى يُطبَّق ويُفرَض فعليًا في الباك. | **OWNER APPROVED** |
| Q-D12-10 | إدخال الكتالوج الحقيقي تدريجيًا مع review/validation قبل التوسع؛ لا bulk production writes بدون موافقة منفصلة. | **OWNER APPROVED** |
| Q-D12-11 | تأجيل `GS` (settings/shipping) إلى Day 13A. | **OWNER APPROVED** |
| Q-D12-12 | تأجيل CSP حتى تستقر upload/API flows؛ لا إضعاف security controls الحالية. | **OWNER APPROVED** |
| Q-D12-13 | إزالة/حجب Owner email وemployee ID من `PROGRESS §76/§82.2` مع حفظ المعنى؛ عدم إعادة نشر identifiers. | **OWNER APPROVED** |
| Q-D12-14 | عدم بدء Day 13 بالتوازي مع Day 12؛ إكمال ومراجعة Day 12 أولًا. | **OWNER APPROVED** |

---

## 15) التقدير (ساعات مطوّر واحد، بدون انتظار المالك)

| Gate | ساعات | الجلسة |
|---|---:|---|
| G0 | 1.5 | 12A |
| GB (باك) | 6 | 12A (بالتوازي) |
| G1 | 5 | 12A |
| G2 | 3.5 (+ وقت المالك) | 12A |
| **12A** | **16** | |
| G3 | 6 | 12B |
| G4 | 9 | 12B |
| G5 | 7 | 12B |
| G6 | 2.5 | 12B |
| G7 | 4.5 | 12B |
| G8 | 2 | 12B |
| **12B** | **31** | |
| **الإجمالي Required** | **≈ 47 ساعة** | ≈ 5–6 أيام عمل |
| GS (اختياري) | 9 | Day 12 أو 13A |

---

## 16) مؤجّل وأسبابه

| البند | الهدف | السبب |
|---|---|---|
| إعدادات المتجر + الشحن (`GS`) | Day 12 اختياري ← Day 13A | يحتاج BE-16 وقرار الشحن المجاني؛ الحجم صغير فيتعمل بالـ Swagger مؤقتًا |
| CSV import UI | Day 13+ | بلا dry-run، باكدج واحد/منتج، subcategory بالـ id، بلا صور — ينتظر Q-D12-10 + ملف حقيقي |
| Aliases / Bundle components UI | Day 13+ | BE-11 + normalizer عربي |
| **Orders / payments / shipments / invoices UI** | باك Day 13 ← UI Day 14 | BE-1/2/3/4/9؛ الكتابة بـ `PATCH` خام تكسر الـ history والتقارير |
| Customers / coupons / promotions / reports / audit | Day 15+ | تعتمد BE-1/7/8 |
| `D15-PRODUCT-MULTI-SUBCATEGORY` | Day 15 (الباك أولًا، وفكّر تسحبه لـ Day 13) | join model + migration + backfill + DTO + storefront queries |
| `D15-SEO-SITEMAP`، CSP، Lighthouse، dark-mode polish، ختم الإنتاج | Day 15 | مش مرتبطة بـ Day 12 |
| BE-5 (rate limit login)، BE-6، BE-8، logout/revoke | قبل الإطلاق | جاهزية إنتاج |
| حذف المنتج/الصور من Cloudinary (destroy) | غير مخطط | لا API؛ تنظيف يدوي موثّق |
| DELETE لأي كيان غير `product-images` | غير مخطط | الأرشفة/التعطيل هي السياسة (`backend/AGENTS.md §5.13`) |

📌 **G0 PREFLIGHT COMPLETE + Q-D12-1..14 OWNER APPROVED — NO IMPLEMENTATION GATE OPENED — NO CODE AUTHORIZED — AWAITING OWNER REVIEW.**
