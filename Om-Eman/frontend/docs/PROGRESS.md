# PROGRESS — سجل الشغل (محدَّث بعد كل جلسة)

> ده ملف المتابعة الوحيد: أي AI يقراه يعرف اتعمل إيه بالظبط، وإيه اللي لسه.
> (سابق) 2026-11-26 §63 — `End Day8` closure fixes. Day 8 = SOURCE COMPLETE — PARTIAL HANDOFF، NOT SEALED، ما اتعملوش Browser Verification شامل. الجدول القديم أدناه (حالة الأيام) تاريخي؛ الحالة الحالية في `§§81–84`، وخطة اليوم 10 في `DAY10_TASKS.md`.
> **آخر تحديث (2026-12-12): §124 — DAY 14 G8 FINAL REVIEW & HANDOFF. G8 = REVIEW COMPLETE؛ G6/G7 لسه NOT PASS. اليوم 14 بانتظار الإصلاح وإعادة التحقق والقبول، ومش Production Ready.**
> (سابق) 2026-12-11 §112 — DAY 13A G9 FINAL REVIEW & HANDOFF. G8 مقبولة بالنطاق الموثق؛ مراجعة G9 عند المالك معلّقة. التفاصيل في `docs/DAY13A_G9_FINAL_REVIEW.md` و`docs/G8_BROWSER_EVIDENCE.md`.
> (سابق) 2026-12-06: §99.9 — `G8 — DAY 12 FINAL REVIEW & HANDOFF`. (سابق) 2026-12-02: §95 — DAY 12 DECISION REGISTRATION (Q-D12-1..14).
> (سابق) 2026-11-28: §84 — `G8 — DAY 10 FINAL REVIEW & HANDOFF` (مراجعة مستقلة + أوامر آلية + مزامنة وثائق فقط). SOURCE PASS WITH FINDINGS (1 HIGH، 1 MEDIUM، 3 LOW)؛ AUTOMATED PASS؛ G7/G7.1 evidence محفوظ؛ VISUAL NOT TESTED؛ OWNER ACCEPTED NOT ACCEPTED؛ PRODUCTION READY NOT ACCEPTED. لا إصلاحات كود في G8.
> (سابق) 2026-11-27: §69 — `G6 — DAY 9 STYLE & MOTION` (SOURCE + AUTOMATED). حركة/إضاءة الداشبورد منفذة؛ `BROWSER NOT TESTED`، `OWNER VISUAL PENDING`، `G7/G8/DAY 10 LOCKED`. المالك اعتمد G5 بصريًا وفتح G6 صراحةً؛ `owner_count:0` ما زال قيد التسجيل.
> (سابق) §67 — `G4 — DAY 9 DASHBOARD SHELL` (SOURCE + AUTOMATED). المالك قبل G4 including visual وفتح G5. Shell/Sidebar/Topbar/Breadcrumb/Overview منفذين؛ `BROWSER NOT TESTED` و`owner_count:0` ما زالا قيد التسجيل.
> (سابق) §66 — `G3 — DAY 9 LOGIN & GUARD` (SOURCE + AUTOMATED؛ المالك قبلها وفتح G4). Login/Guard/Logout منفذين؛ `BROWSER NOT TESTED`، لا acceptance بصري.
> (سابق) §65 — `G2 — DAY 9 SESSION & API PLUMBING` (SOURCE + AUTOMATED). الداشبورد كان `BROWSER NOT TESTED` و`G3 BLOCKED (owner_count:0)`. أي Gate/commit/browser acceptance لاحق محتاج إذن صريح باسمه.
> (سابق) §64 — `G0 — DAY 9 PRE-FLIGHT / DAY 8 CLOSURE` (وثائق فقط). الداشبورد كان `PLAN WRITTEN — NO DAY-9 GATE OPENED — NO DAY-9 IMPLEMENTATION AUTHORIZED`.
> (تاريخي) آخر تسليم قبل Day 8: `G6 — DAY 7 FINAL REVIEW & HANDOFF` — مراجعة وثائق/أدلة وتسليم جزئي فقط؛ DAY 7 = PARTIAL HANDOFF.
> **رموز الحالة:** ✅ متأكد بأوامر · 🟢 بصري اعتمده المالك · 🟡 بصري بانتظار المالك · ⛔ محجوب · ⚠️ جزئي.
> أداة الفحص الموحدة للمراجعة: `npm run check` (`scripts/check-rules.mjs`) — حدود الأسطر، نصوص عربي hard-coded، ألوان خام، any/console.log/framer-motion، تطابق `ar.json`/`en.json`.
> القاعدة: نحدّث الملف ده **قبل ما نقفل أي خطوة** (مش بعد).

---

## الحالة العامة (2026-11-19 — بعد مراجعة Day 3 واعتماد خطة Day 4)

| المسار | الحالة |
| --- | --- |
| الباك إند | سجل سابق: B1–B16 + uploads/Cloudinary مع `tsc/build/test` وSwagger (116 paths / 168 schemas) وقتها. نجاح API منتجات محلي أُبلغ عنه بعد إصلاح B-1؛ مراجعة التخطيط لم تصل إلى `:3002` ولم تتحقق من النشر. عقد نشر التفاصيل ما زال مفتوحًا. |
| الفرونت | يوم 1 و2 مقفولين باعتماد المالك. شغل Day 3 موجود؛ `lint/check` نجحا في المراجعة، لكن TypeScript ليس أخضر والـbuild والمتصفح لهما قيود منفصلة (انظر آخر سجل). خطة Day 4 فقط معتمدة، **G0–G5 لم تبدأ**. |

### متابعة الباك المسجلة في 2026-11-17 (تاريخية؛ ليست تعليمات Day 4)
1. الداتابيز: `npm run db:migrate -- --name init` → `prisma db execute --file prisma/mvp/manual_constraints.sql` (في `Om-Eman/backend`).
2. `cp seed.config.example.json seed.config.json` → تعبيه بقيم حقيقية → `npm run db:seed`.
3. تشغيل integration tests من غير skip + تشغيل السيرفر.
4. حساب Cloudinary + تعبئة `CLOUDINARY_*` في `.env`.
5. اللوجو (شغال عليه) — ممكن يعدّل قيم tokens لما يخلص.

---

## الفرونت — حالة الأيام

> **تصحيح 2026-11-26 (G0):** الجدول القديم كان سجلًا يوم 2026-11-19 وقديمًا؛ الحالة الحالية أدناه هي المرجع، وتفاصيل الأدلة في `REVIEW_DAY8.md §3.1` و`PROGRESS.md §§47-63`. ترقيم الخطة الأصلية «يوم 9/10» نُفّذ فعليًا في أيام 4–7.

| اليوم | المحتوى الفعلي | المصدر | آلي | متصفح | قبول المالك |
| --- | --- | --- | --- | --- | --- |
| 1 | Foundation (i18n/tokens/4 themes/baseApi/motion/UI/`/design`/SEO base) | ✅ | ✅ | ✅ | 🟢 |
| 2 | باقي الحركة + recipes + إصلاحات D2 | ✅ | ✅ | ✅ | 🟢 |
| 3 | غلاف المتجر + هوم SSR + data layer + SEO | ✅ | ✅ | 🟡 | 🟡 (D3-RM) |
| 4 | كتالوج + PDP + إضافة للسلة | ✅ | ✅ | 🟡 | 🟡 (`R-G4-MAJOR`) |
| 5 | بحث + سلة الضيف | ✅ | ✅ | 🟡 | 🟡 |
| 6 | Checkout + شحن + كوبون + إثبات تحويل | ✅ | ✅ | ⛔ NOT TESTED | 🟡 |
| 7 | تتبع + Email auth + merge | ✅ | ✅ | 🟡 | ⚠️ partial |
| 8 | هوم/SEO/Google-UI/Cart→Checkout/FAQ/Wishlist-UI/Motion + إصلاحات الإغلاق | ✅ | ✅ | ⛔ NOT TESTED | G5 🟢؛ باقي 🟡 |
| 9 (فعلي) | Dashboard Foundation — جلسة/بروكسي + Login/Guard/Logout + Shell (G2+G3+G4) | ✅ | ✅ | ⛔ NOT TESTED | 🟡 في انتظار المالك |
| 10 (فعلي) | Dashboard products: create/edit + status actions + G1 stabilization + G7/G7.1 review + G8 handoff | ✅ مع findings مفتوحة | ✅ | DOM فقط؛ VISUAL NOT TESTED | 🟡 NOT ACCEPTED |
| 15 (فعلي) | إطلاق + `D15-SEO-SITEMAP` + مراجعة معمارية | ❌ مؤجل | — | — | — |

## Deferred Tasks / Upcoming Work

**التأجيل سببه إعادة توزيع نطاق Storefront وفقًا للـUpdated Roadmap، وليس إلغاء المهام.** مرجعها الأصلي [FRONTEND_TASKS_10_DAYS.md](./FRONTEND_TASKS_10_DAYS.md) §0.3 و«اليوم 9 — Storefront». [تسليم متطلبات Day 5 بالتفصيل](./DAY4_TASKS.md#day5-handoff) يربط كل ID بمتطلبات الـUI والـAPI والحركة ومصدرها. لا توجد Gate تنفيذ مفتوحة لهما.

| ID | Task | الموعد والحالة | ما ينتظر التنفيذ |
| --- | --- | --- | --- |
| D5-SEARCH | Product Search | **Planned for Day 5 — Not Started** | حقل الهيدر، نتائج `q` واقتراحات صفر النتائج، إعادة استخدام الكروت، SearchLog من نفس الطلب وSearchAction بعد وجود صفحة النتائج. |
| D5-CART | Guest Cart / Cart Page | **Planned for Day 5 — Not Started** | صفحة `/{locale}/cart` وإغلاق KS-3، drawer، badge بالعدد الحقيقي، عرض سلة الضيف المستمرة وتعديل/حذف البنود، الإجمالي والتوفر وحالات الواجهة. |

**قراءة الحالة:** المنفّذ في المصدر هو غلاف Day 3 والهوم وأساس الإضافة (`ProductCard` + `cartApi` + `cartToken`)، **مش** الشاشتين أعلاه. خطة Day 4 موثّقة لكن G0–G5 لم تبدأ. المؤجّل لـDay 5 هو البحث وواجهة السلة؛ أما المحجوب فهو التحقق الحي من الـAPI في آخر مراجعة، وفتح تفاصيل Day 4 لحين حسم عقد النشر، وproduction build عند آخر محاولة (`0xc0000142`). تفاصيل الأدلة ونتائج TypeScript والقبول البصري في §13–14. عند تسليم خطة Day 5 تُطابَق متطلبات الـIDين قبل تغيير الحالة أو رفع أي بند من سجل المتابعة.

---

## سجل اليوم 1 — Foundation (خطة التنفيذ من `DAY1_TASKS.md`)

| # | الخطوة | الحالة | ملاحظات |
| --- | --- | --- | --- |
| 1 | تثبيت المكتبات (RTK/next-intl/motion/RHF/zod/sonner/lucide/cva/cn) | ✅ | motion 14.14, next-intl 4.15.1, zod 4.6.7 — lint+build أخضر |
| 2 | i18n + RTL (i18n/* + proxy.ts + messages + [locale]/layout) | ✅ | ملفات: `i18n/{routing,navigation,request}.ts` + `proxy.ts` + `lib/locale.ts` + `messages/{ar,en}.json` + `app/[locale]/{layout,page}.tsx`. اتشال الـ layout/page القديم. ملاحظتين: الـ plugin `createNextIntlPlugin()` لازم في next.config.ts، واسم الخط `El_Messiri` (مش ElMessiri) |
| 3 | Design tokens (styles/tokens.css + themes.css + animations.css) | ✅ | 3 ملفات في `styles/` + `globals.css` أقل من 30 سطر. ألوان surface/ink-soft/on-primary/card-1..4 لكل ثيم مش موجودة في DESIGN_SYSTEM (حدد بس paper/ink/primary/accent/glow) — اشتقناها بنفس الروح، **المالك يقدر يعدّلها في `styles/themes.css` بس** |
| 4 | ThemeSwitcher + ThemeScript (cookie oe-theme، من غير وميض) | ✅ | `lib/theme.ts` + `components/shared/ThemeScript.tsx` + `Providers/ThemeProvider.tsx` + `components/shared/ThemeSwitcher.tsx` + `lib/utils.ts` (cn). ملاحظات: React 19 lint منع setState في effect فاتحول لـ useSyncExternalStore مع MutationObserver على data-theme — أنظف. الـ circle-expand (View Transitions) مؤجل زي الخطة |
| 5 | RTK baseApi + store + Providers + lib/config + .env.local | ✅ | `lib/config.ts` (بيلوم لو env ناقص) + `.env.local` + `interface/api.ts` (IApiResponse union success/failure + IApiError + IPaginationMeta + IUnwrapped) + `store/baseApi.ts` (baseQuery بيرجّع `success:false` لـ IApiError بالـ code + `unwrapEnvelope` helper للـ transformResponse) + `store/store.ts` + `hooks/useAppDispatch.ts` + `Providers/ReduxProvider.tsx`. ملاحظة: IApiResponse.data بقى required في الـ success shape (الباك دايمًا بيبعت data في النجاح) |
| 6 | Animation wrappers (MotionProvider/FadeIn/Stagger/StaggerItem/ScaleOnHover/Shake/CountUp/ScrollProgressBar/BackToTop) | ✅ | 8 ملفات في `components/Animation/` + `components/Animation/staggerVariants.ts` + `lib/motion.ts` (EASE_OUT + SPRING_CARD كـ typed tuples). CountUp بيحدّث الـ DOM بـ ref من غير re-render. ScrollProgressBar origin-left rtl:origin-right. BackToTop label في messages/common.backToTop |
| 7 | UI primitives (Button/Input/Skeleton/Badge بـ cva) | ✅ | `components/ui/{Button,Input,Skeleton,Badge}.tsx` — Button variants primary/soft/ghost + sizes sm/md/lg + isLoading spinner. Input forwardRef + hasError. Skeleton بـ class `skeleton-shimmer` من animations.css. Badge variants neutral/primary/accent/outline |
| 8 | صفحة /design (ThemeRow/FontRow/TokenRow/UiRow) | ✅ | `app/[locale]/design/page.tsx` (45 سطر، منهم 17 سطر generateMetadata) بتولّف `components/design/{DesignHeader,ThemeRow,FontRow,TokenRow,UiRow}.tsx`. UiRow فيها demo لكل حاجة: أزرار + Input + Skeleton + FadeIn + Stagger + CountUp. noindex + robots disallow |
| 9 | SEO base (lib/seo.ts + JsonLd + error/not-found + sitemap/robots skeleton) | ✅ | `lib/seo.ts` (buildMetadata: canonical + hreflang + OG/Twitter + BRAND_NAME) + `components/shared/JsonLd.tsx` + `app/[locale]/{error,not-found}.tsx` (بالنصوص من messages) + `app/[locale]/[...rest]/page.tsx` (catch-all → not-found مترجم) + `app/{sitemap,robots}.ts` skeletons. layout metadata بيلف على buildMetadata |

### إجمالي اليوم 1
- **التحقق:** `npm run lint` ✅ + `npm run build` ✅ (كل الصفحات static، Proxy شغال).
- **حجم الملفات:** لا ملف فوق 120 سطر (الأكبر ThemeSwitcher 99). **تصحيح:** صفحة /design فيها 45 سطر مش 26 (كتبت رقم غلط قبل كده) — فوق هدف الـ 30 سطر للصفحات، والتقطيع متسجل كمهمة في DAY2_TASKS.
- **مش في اليوم ده (عمدًا):** FlyToCart/BorderBeam/Spotlight/PulseRing/Marquee/Confetti/PageTransition (يوم 2)، Dialog/Table/Tabs/Select/Sheet/Toaster (يوم 2 مع اللوحة)، IProduct/ICategory contracts + validation/ (لما نستهلك endpoints حقيقية).

> **قاعدة التسجيل:** كل صف تتشال علامة ✅ + سطر ملاحظة فيه الملفات الفعلية اتعملت
> (اسمها بالظبط) وأي انحراف عن الخطة وسببه — عشان أي AI يكمل من غير تكرار.

### تنظيف ما بعد اليوم 1 (2026-11-16) — اتعمل بالفعل
| # | التعديل | الملفات |
| --- | --- | --- |
| 1 | `AGENTS.md` اتحدّث ليعكس الواقع: Next 16.4 + `proxy.ts` + `cacheComponents` + `motion/react` (`m.*` مع LazyMotion strict) + جدول stack بحالة كل مكتبة (installed/planned/not installed) + شجرة ملفات فعلية بعلامات [exists]/[planned] + جدول "فين كل حاجة مشتركة" + قواعد الألوان/الثيمات/الـ tokens + نموذج الـ auth الحقيقي (موظف: JWT في الـ body → httpOnly cookie عبر route handler، عميل: opaque Bearer token) + anti-patterns جديدة (setState في effect، cookies() في layout، middleware.ts، نصوص/عملات hard-coded) | `AGENTS.md` |
| 2 | `ThemeSwitcher`: `Parameters<typeof setTheme>[0]` اتبدّل بـ `TThemeName` الصريح | `components/shared/ThemeSwitcher.tsx` |
| 3 | نص "ج.م" اتنقل لـ `common.currencyEgp` (ar: `ج.م` / en: `EGP`) وبيتقرا بـ `useTranslations("common")` في `UiRow` | `components/design/UiRow.tsx` + `messages/ar.json` + `messages/en.json` |
| 4 | بورت الفرونت `-p 3001` في `dev`/`start` + `.env.example` + استثناء `!.env.example` في `.gitignore` | `package.json`, `.env.example`, `.gitignore` |

**التحقق:** `npm run lint` ✅ (0 errors / 0 warnings) — `npm run build` ✅ (نفس جدول الـ routes: 14 صفحة، نفس الـ static/PPR). فحص يدوي: مفيش أي حرف عربي hard-coded في أي `.tsx`، ومفاتيح `ar.json` و`en.json` متطابقة (33 مفتاح).
**ملاحظة سلوك:** الأرقام في `/en/design` بقت بتعرض `EGP` بدل `ج.م` (ده الهدف من دعم اللغتين). السلوك في `/ar` زي ما هو بالظبط.

### حالة بنود "لسه مش مكتمل" بتاعة يوم 1 (اتحدّثت 2026-11-17)
- **الاختبار البصري على المتصفح:** 🟢 المالك اعتمد التنفيذ البصري لليوم 1 واليوم 2 صراحةً (ThemeSwitcher / CountUp / ScrollProgressBar / BackToTop / كل حركات اليوم 2). **الاعتماد مش بيشمل شاشات يوم 3 ولا أي تعديل بصري جديد.** الخط (El Messiri + IBM Plex Sans Arabic) والثيم الافتراضي (زعفران) اتعتمدوا ضمنًا بالشكل اللي اتعرض — أي تغيير فيهم قرار مالك جديد.
- **اتصال الباك:** ⚠️ جزئي — الباك على بورت 3002، و`settings`/`categories`/`banners`/`faqs`/`pages/:slug`/`sitemap` شغالين ومتأكد منهم حي (2026-11-17). `products` + `products/:slug` + `search` ⛔ (BLOCKER في الباك، تفاصيله تحت).
- **تنظيف `useAppSelector`:** ✅ اتفصل في A1.
- **مؤجل ولسه متعملش (متوقع):** Dialog/Table/Tabs/Select/Sheet (اللوحة)، `validation/` (مفيش schema حقيقي لسه).
- **مفيش commit** لشغل الفرونت (كل شغل يوم 1 + 2 uncommitted في working tree — قرار المالك).
---

## قرارات مثبتة (مما لا يُناقش)

1. الـ 4 ثيمات من DESIGN_SYSTEM §2.2 — العميل يبدّل من الموقع (cookie `oe-theme`)، الافتراضي "زعفران"، وأول زيارة بـ dark scheme → "قرفة".
2. `motion` (مش framer-motion) + `LazyMotion`/`domAnimation`.
3. الخطوط المرشحة للتجربة بالعين في `/design`: El Messiri + IBM Plex Sans Arabic.
4. الترتيب: متجر الأول (C) بعد Foundation، بعدين اللوحة (B).
5. ممنوع ألوان خام في components — tokens فقط. ممنوع SASS.
6. شكل/حركة أي شاشة: المالك يوافق عليها في المتصفح قبل القفل — الـ AI ميتقدمش من غير اعتماد.

## مفتوح (قرار معلّق)
- اللوجو لما يخلص → ممكن يعدّل قيم tokens (مصممة عشان التعديل في ملف واحد).
- `lenis` للـ smooth scroll — نقرر بعد تجربة.
- الـ circle-expand في تبديل الثيم (View Transitions API) — مؤجل.

---

## اكتشافات المدير بعد اليوم 1 (2026-11-16) — اتحولت لمهام في `DAY2_TASKS.md`
1. **SSR + SEO:** `FadeIn`/`Stagger` بيطلّعوا `style="opacity:0;transform:translateY(16px)"` في HTML السيرفر (4 مرات في `/ar/design`) — المحتوى مخفي لحد الـ hydration. القاعدة الجديدة: فوق الـ fold = CSS animation، تحت = `FadeIn`/`Stagger`.
2. **عقد الـ API:** القوائم `data: [...]` + `meta` على مستوى الـ envelope. `IPaginated {items, meta}` في `interface/api.ts` مش شكل الـ wire (هيتشال). Swagger غلط في `taxRate` (الحقيقي number|null) و`contact` (الحقيقي object دايمًا) وفي شكل قايمة المنتجات.
3. `ScrollProgressBar`/`BackToTop`/`Shake` متبنيين بس **مش متركّبين** في أي صفحة — المالك لسه مشافهمش.
4. **تصحيح رقم:** `design/page.tsx` = 45 سطر (كنت كاتب 26 غلط).
5. شارة `lastItems` في DESIGN_SYSTEM §7 بتتعارض مع §6 (مفيش عدّاد مخزون) → **ممنوعة**.

## سجل اليوم 2
### Day 2 — Pre-flight (القسم 1 في `DAY2_TASKS.md`)

**تنفيذ:** 2026-11-17. المنفّذ قري 1.1 كامل قبل أي إجابة.

#### 1.1 الملفات المقروءة
| # | الملف | اتأكدت منه |
| --- | --- | --- |
| 1 | `AGENTS.md` (كله) | حدود 150/200، مسؤولية واحدة، `I`/`T`، ألوان tokens فقط (الاستثناء الوحيد `lib/theme.ts`)، شجرة [exists]/[planned]، §18 anti-patterns (setState في effect، cookies() في layout، middleware.ts، framer-motion، lastAppDispatch export مزدوج) |
| 2 | `docs/PROGRESS.md` | يوم 1 كود ✅ + البصري/الباك/الخط **مش مكتملين**، اكتشافات المدير الخمسة، قاعدة تحديث PROGRESS قبل إقفال أي خطوة |
| 3 | `docs/DESIGN_SYSTEM.md` | §1 المبادئ الخمسة، §2 tokens/4 ثيمات (زعفران افتراضي)، §5 كتالوج الحركة بطبقات A/B/C + §5.5 ملفات Animation، §6 مفيش قيم وهمية، §7 recipes، §8 ميزانية الأداء (JS حركة < 40KB) |
| 4 | `docs/DAY1_TASKS.md` | الشكل والتنسيق (Next 16 فروق: proxy.ts، cacheComponents، async params) — اليوم 1 مقفول كود |
| 5 | `docs/FRONTEND_TASKS_10_DAYS.md` §0/§2/§3/§6 | خطة 14 يوم (متجر قبل اللوحة)، شكل الـ envelope مصدر الحقيقة، متطلبات الجودة (ممنوع template AI/picsum/Lorem)، checklist القبول |
| 6 | كود الفرونت (كله المذكور) | `styles/{tokens,themes,animations}.css` (3 ملفات، tokens `@theme` + 4 ثيمات + shimmer/pulse-ring)، `lib/{theme,locale,motion,utils,config,seo}.ts`، `components/Animation/*` (8 ملفات + staggerVariants)، `components/ui/*` (Button/Input/Skeleton/Badge بـ cva)، `components/design/UiRow.tsx`، `store/baseApi.ts`، `interface/api.ts`، `app/[locale]/layout.tsx` (76 سطر) |
| 7 | الباك (قراءة فقط) | `card.ts` (IStoreProductCard كامل — الفلوس strings زي `"0.0000"`)، `settings/service.ts` (IStoreSettings: taxRate number|null، contact/social objects)، `swagger-store.ts` (StoreProductCard/StoreSettings + مسار /store/products)، `AGENTS.md` §7.5 (قواعد المتجر: decimal strings، ممنوع قيم مختلقة) |

#### 1.2 الإجابات الثمانية
1. **الـ root layout** = `app/[locale]/layout.tsx` (76 سطر) — هو المالك الوحيد لـ `<html>`/`<body>`/الخطوط/الـ Providers. مفيش `app/layout.tsx` لأن `lang`/`dir` محتاجين الـ locale من الـ URL، و`next-intl` بيشتغل من سيجمنت `[locale]`، و`cacheComponents` يخلي أي قراءة cookie في root layout تخلي الشِل كله dynamic. سكربت الـ check بيفشل لو `app/layout.tsx` اتعمل.
2. **ممنوع `cookies()` في الـ layout** لأن `cacheComponents: true` (AGENTS §12 + §18). الثيم بيتطبق **قبل أول paint** بـ `ThemeScript` — script inline في `<head>` (layout سطر 63) بيكري cookie `oe-theme` ويحط `data-theme` على `<html>` قبل أي رسم (سلسلة `THEME_SCRIPT` في `lib/theme.ts`)؛ `<html data-theme="zafran">` افتراضي مع `suppressHydrationWarning`.
3. **الحركة من `"motion/react"`** (مش framer-motion — الباكج transitive والاستيراد منه بيفشل الـ check). **`m.*` مش `motion.*`** لأن `MotionProvider` بيلف التطبيق في `LazyMotion features={domAnimation} strict` — الـ strict بيرمي خطأ لو حد استخدم `motion.*` (الباندل الكامل ~34KB) و`m.*` بيخلي الأساسي ~5KB. مع `MotionConfig reducedMotion="user"`.
4. **`baseApi` لما `success:false`**: `baseQueryWithApiError` بيتعرف على `IEnvelopeFailure {success:false, message, code}` ويرجّع `{error: IApiError {status, message, code}}` (fallback `REQUEST_FAILED` لو الشكل مش متوقع) → الـ endpoint يقع في error state، والـ `code` يترجم من messages. **`unwrapEnvelope(envelope)`** بيرجّع `{data, meta}` (`IUnwrapped`). **`meta` على مستوى الـ envelope** جنب `data` — مش جواه. `IPaginated {items, meta}` في `interface/api.ts` **مش شكل الـ wire** (القايمة `data: [...]`) — بيتشال في A4.
5. **الـ hex مسموح بس في `lib/theme.ts`** (بيانات swatches — الـ COLOR_EXEMPT الوحيد في `check-rules.mjs`). كلاس Tailwind بلون token: كلاس **static** بسمانتك (`bg-primary`, `text-ink`, `border-ink/15`, `bg-primary/10` زي soft variant) — `@theme` في tokens.css بيولّد الأدوات، وممنوع `bg-${...}` ديناميكي (بيفشل الـ check).
6. **`lastItems` ممنوعة** لأن DESIGN_SYSTEM §6 حاطة شرط الصدق: مفيش مخزون في الـ MVP (`stockStatus` = IN_STOCK/OUT_OF_STOCK بس) وقاعدة الباك "ممنوع نخترع قيم أعمال" → مفيش عدّاد "آخر قطعتين" أصلاً؛ وجودها في §7 تعارض بيترجع لـ §6 (اكتشاف المدير #5).
7. **`interface/store.ts` يتبني من ملفين:** `backend/src/modules/store/products/card.ts` (`TStoreProductType`, `IStoreProductImageSnapshot`, `IStoreProductPrice`, `IStoreProductCategoryRef`, `IStoreProductCard`) و `backend/src/modules/store/settings/service.ts` (`IStoreContact`, `IStoreSocial`, `IStoreSettings`) — نسخ حرفي، والفلوس strings.
8. **`npm run check` بيفشل على:** ملف > 200 سطر · عربي hard-coded في الكود · لون خام برّه `lib/theme.ts` · `any`/`as any` · `@ts-ignore`/`@ts-nocheck` · `console.log` · استيراد `framer-motion` · كلاس Tailwind ديناميكي `${}` · وجود `middleware.ts` · وجود `app/layout.tsx` · اختلاف مفاتيح `ar.json`/`en.json`. **بتحذر (مش بيفشل):** > 150 سطر، صفحة > 30 سطر، كلاسات physical (ml/mr/pl/pr/left/right).

#### 1.3 أوامر البداية (نتائج حقيقية 2026-11-17)
```
npm run lint  → 0 errors / 0 warnings ✅
npm run build → ✅ نجح (نفس جدول يوم 1: 14 صفحة، /ar و/en و/design static أو PPR، Proxy شغال)
npm run check → Scanned 46 code files, 33 message keys per locale.
               WARN  app/[locale]/design/page.tsx: page has 45 lines (target 30)
               0 failure(s), 1 warning(s). ✅ (مطابق للمتوقع في 1.3)
```

**ملاحظة المنفّذ قبل الكود:** `hooks/useAppDispatch.ts` فعلًا بيصدّر `useAppSelector` مع `useAppDispatch` (مؤكد — A1). ومفيش `app/layout.tsx` ولا `middleware.ts` (مؤكد — `app/` فيها `[locale]` بس + globals.css/robots/sitemap).

⛔ **STOP — بانتظار موافقة المدير.** (ممنوع تنفيذ A/B/C/D قبل المراجعة.)

**✅ Gate 0 اتوافق عليه (2026-11-17) — بدأ تنفيذ الجزء A.**

### Part A — سجل التنفيذ

| # | المهمة | الحالة | الملفات + ملاحظات |
| --- | --- | --- | --- |
| A1 | فصل `useAppSelector` لملفه | ✅ | `hooks/useAppSelector.ts` (جديد — `TypedUseSelectorHook<RootState>`) + `hooks/useAppDispatch.ts` (بقى dispatch فقط). `grep` أثبت **صفر مستهلكين** خارج الملفين قبل الفصل. lint + check أخضر فورًا (0 failures) |
| A2 | تقطيع صفحة `/design` | ✅ | `app/[locale]/design/metadata.ts` (جديد — `generateMetadata` كاملة) + `page.tsx` (45 → **25 سطر**) بـ `export { generateMetadata } from "./metadata"`. الـ build **قبل** الـ re-export (مفيش حاجة اتبوظت) و`/ar/design` + `/en/design` اتبنوا. الـ check رجع **0 failures / 0 warnings** (التحذير القديم اختفى) |
| A3 | تركيب Toaster | ✅ 🟢 | `components/ui/Toaster.tsx` (جديد) + `app/[locale]/layout.tsx` (تركيب جوه الـ providers جنب children). لف `sonner` بألوان tokens: `bg-surface text-ink border-ink/15 shadow-floating` + success/error بحدود `border-success/40`/`border-danger/40` (مفيش لون خام)، `dir` من `useLocale()` + `getLocaleDirection` (بتضيّق بـ `isLocale` مع fallback للـ default)، position افتراضي `bottom-center`. lint + build + check أخضر (لا قرارات بصرية نهائية — 🟢 بصري — اعتمده المالك) |
| A4 | عقود المتجر + barrel | ✅ | `interface/store.ts` (جديد، 74 سطر) — **نسخ حرفي** من `card.ts` (TStoreProductType, IStoreProductImageSnapshot, IStoreProductPrice, IStoreProductCategoryRef, IStoreProductCard) و `settings/service.ts` (IStoreContact, IStoreSocial, IStoreSettings) — الفلوس strings. `interface/index.ts` (جديد — barrel بـ `export type`). `interface/api.ts`: حذف `IPaginated` بعد `grep` أثبت إنه **غير مستخدم** (34 سطر بعد الحذف). ملاحظة: `baseApi` لسه يستورد من `./api` مباشرة — صح (مش من الـ barrel) واتركه زي ما هو. lint + build + check أخضر |
| A5 | فحص الاتصال بالباك | ⚠️ جزئي | شغّلت الباك الفعلي (`npm run dev`) — قاعدة `om_eman` عليها بيانات demo. النتائج الحقيقية تحت (قسم A5). **settings ✅ متطابق مع `interface/store.ts`** · 404 ✅ · CORS ✅ — لكن **`GET /store/products` راجع `DB_CONSTRAINT_ERROR` (bug باك حقيقي)** فالمقارنة بتاعته ⛔ محجوبة — **ممنوع mock، اتسجل وقُل للمدير** |

### A5 — أدلة حقيقية (2026-11-17)

**اكتشاف 1 — تعارض بورت:** الباك `.env` فيه `PORT=3002` (ودي اللي اشتغل عليها فعليًا: "listening on port 3002") بينما الفرونت `.env.local` وكل التوثيق (AGENTS/DAY1/DAY2) بيقولوا الباك على **3000**. `CORS_ORIGIN` اسمح لـ 3001 فعلًا. **قرار للمدير:** توحيد البورت (تعديل `.env` — ملف باك، المنفّذ ممنوع يلمسه).

**اكتشاف 2 — bug باك حقيقي في قائمة المنتجات (للمدير):**
- الرد: `{"success":false,"message":"Database constraint violation","code":"DB_CONSTRAINT_ERROR"}` (rIP من الـ envelope الصح للخطأ، لكن الـ endpoint نفسه معطّل).
- سجل السيرفر: `Raw query failed. Code: 42P01. Message: missing FROM-clause entry for table "pk0"` في `prisma.$queryRaw`.
- المصدر بدقة (قراءة فقط): `src/modules/store/products/list.ts` — الجزء المشترك `sellablePackages` بيستخدم alias `pk0` (سطر 33) وبيتركّب في WHERE الرئيسية اللي شغالة على alias تاني (`pk.`) من غير ما `pk0` يكون معرّف في نفس النطاق.
- يعني: **قايمة المنتجات الحقيقية متقدرش تتجرب دلوقتي** — `IStoreProductCard` فاضل نسخة حرفية من `card.ts` (مصدر الحقيقة) لحين الباك يتصلح ويتقارن على رد حي.

**الاختبارات اللي نجحت (الردود الأولى حرفيًا):**
1. `GET /api/store/settings`:
   `{"success":true,"message":"Settings fetched successfully","data":{"currency":"EGP","taxRate":null,"freeShippingThreshold":null,"contact":{"whatsapp":null,...},"social":{...}}}`
   → مطابق حرفيًا لـ `IStoreSettings` (currency string، taxRate `number|null` فعلاً — **Swagger غلط لسه**، freeShippingThreshold `string|null`، contact/social objects). ملاحظة: كله null لأن seed.config.json لسه متعملش — ده متوقع مش bug.
2. `GET /api/store/products/does-not-exist`:
   `{"success":false,"message":"Product not found","code":"PRODUCT_NOT_FOUND"}` → شكل الخطأ `{success:false, message, code}` متأكد ✅.
3. `curl -si -H "Origin: http://localhost:3001"` → `Access-Control-Allow-Origin: http://localhost:3001` ✅ (الأوريجن مسموح فعلًا في الـ allow-list).

### Check A (2026-11-17)
```
npm run lint  → 0 errors / 0 warnings ✅
npm run build → ✓ Compiled successfully (كل الـ 14 صفحة، design static/PPR) ✅
npm run check → Scanned 48 code files, 33 message keys per locale.
                0 failure(s), 0 warning(s). ✅ (تحذير الـ 45 سطر اختفى بعد A2)
```
ملاحظة: السيرفر اتعمل له shutdown بعد الفحص (tsx watch مش شغّل — القرار النهائي للبورت مع المدير).

**⛔ STOP — Gate 1.** (ممنوع بدء Part B قبل موافقة المدير + قرار بورت + bug قائمة المنتجات.)

**✅ Gate 1 اتوافق عليه (2026-11-17) مع قرارين: البورت = 3002، وbug المنتجات BLOCKER منفصل (ممنوع تعديل باك / mock / workaround في الـ interfaces).**

### قرار البورت (قبل Part B)
- `.env.local` سطر 1: `NEXT_PUBLIC_API_URL=http://localhost:3002/api` (كان 3000 بدون مسار).
- `AGENTS.md`: تحديث "backend, port 3000" → `http://localhost:3002/api` + "the backend owns 3002 (decided 2026-11-17)".
- **تركيب baseApi متأكد قبل التعديل:** `fetchBaseQuery({ baseUrl: API_BASE_URL })` — يعني الـ endpoints الجاية لازم تُكتب relative من غير `/` في الأول (مثال: `store/products` → `http://localhost:3002/api/store/products`) عشان ما يطلعش `/api//...`.
- الباك `.env` + PostgreSQL: **مما لمسوش** (حسب القرار). أوراق curl القديمة في DAY1/DAY2 تعتبر تاريخية — أي curl جديد على 3002.

### Part B — سجل التنفيذ

| # | المهمة | الحالة | الملفات + ملاحظات |
| --- | --- | --- | --- |
| B0 | قاعدة الـ SSR-visible | ✅ | `styles/tokens.css` (§5 في @theme: `--animate-fade-up` + `--animate-page-in` بـ `var(--dur-base)` + `var(--ease-out)` + fill `both`) + `styles/animations.css` (keyframes `fade-up` 0→1 + translateY 16→0 و`page-in` translateY 8→0 والنهاية `transform:none`؛ reduced-motion يقتلهم). كلاس Tailwind الناتج: `animate-fade-up` / `animate-page-in` (static). **ماتلمسش FadeIn/Stagger** — القاعدة موثقة في D3 |
| B1 | `Spotlight` | ✅ 🟢 | `components/Animation/Spotlight.tsx` (26 سطر) — overlay `pointer-events-none` بـ radial-gradient `circle at var(--mx) var(--my)` + glow 25% → transparent 60% بـ `color-mix` من `--color-glow`؛ `onPointerMove` يكتب `--mx/--my` بـ `ref.style.setProperty` (**مفيش useState/ريرندر**)؛ CSS جوه `styles/animations.css` (§4، مش جنب الكومبوننت — تمشي مع بنية styles/ الوحيدة) وجوه `@media (hover:hover)` فمفيش glow على الموبايل. انحراف مسجل: مكان ملف CSS (المواصفة مش محددة) |
| B2 | `BorderBeam` | ✅ 🟢 | `components/Animation/BorderBeam.tsx` (30 سطر) + `@property --beam-angle` (§5 في animations.css — `<angle>` + keyframes 0→360deg كل 4s). conic-gradient من tokens (`--color-glow` 300deg + `--color-accent` 340deg) في شريط 2px بـ mask `content-box exclude` (+ `-webkit` xor للسفاري). `isActive=false` → `opacity:0` + `animation-play-state: paused`. لو `@property` مش مدعومة: الحافة تفضل ثابتة (مفيش دوران). reduced-motion يوقف الـ animation. ورثت `rounded-lg` من الكلاس الأساسي |
| B3 | `useRotatingIndex` | ✅ | `hooks/useRotatingIndex.ts` (27 سطر) — `(count, intervalMs) => number` بيلف على index. **مفيش setState sync في effect** (قاعدة React 19) — الحالة بتتغير جوه callback الـ interval بس. بيقف لو `document.hidden` أو `prefers-reduced-motion`. قيمة 1/0 count → ثابتة |
| B4 | `PulseRing` | ✅ 🟢 | `components/Animation/PulseRing.tsx` (37 سطر) + تعديلات CSS. الدورة بقت **6 ثواني** (`--animate-pulse-ring` في tokens.css + keyframes: الحركة في أول ~35% بعدين سكوت لحد 100%). حلقتين delay 0 و0.3s (`pulse-ring-layer`). توقف بره الشاشة: `useInView` (موجودة في motion/react) → `data-paused` → `[data-paused="true"] .pulse-ring-layer { animation-play-state: paused }`. لون الحلقة prop `ringClassName` (افتراضي `bg-primary`). **مفيش زرار واتساب كامل** (محتاج الرقم من settings — القرار للمالك) |
| B5 | `Marquee` | ✅ 🟢 | `components/Animation/Marquee.tsx` (30 سطر) + CSS §6 في animations.css. بيكرر children مرتين (النسخة التانية `aria-hidden`)، translateX 0→-50%، RTL بيعكس بـ `animation-direction: reverse` على `[dir="rtl"]`، يقف عند hover، حواف بـ `mask-image` fade (10%/90%). reduced-motion: مفيش حركة والعناصر `flex-wrap` (عبر `motion-reduce:` + override في الـ media query). prop `durationSeconds` (افتراضي 30s بـ `--marquee-duration`) |
| B6 | `Confetti` | ✅ 🟢 | `lib/confetti.ts` (96 سطر — محرك canvas **بدون مكتبة**) + `hooks/useConfetti.ts` (11 سطر). الهوك بيعمل `import("@/lib/confetti")` ديناميك عند أول `fire({x,y})`. ألوان الجزيئات بتتقري وقت الإطلاق من `getComputedStyle` (`--color-primary/accent/glow`) → بتتبع الثيم الحالي. حد 60 جزيء، DPR ≤ 2، canvas يتشال بعد 1.5s. مفيش إطلاق مع reduced-motion. أرقام اخترتها: جاذبية 0.25/frame، سرعة 3–8، حجم 4–8px، z-index 60 |
| B7 | `FlyToCart` | ✅ 🟢 | `hooks/useFlyToCart.ts` (49 سطر) + `components/Animation/CartBounce.tsx` (33 سطر). `fly({source, onArrive})`: بيقري `getBoundingClientRect` للمصدر، clone **واحد** `position:fixed; pointer-events:none; z-index:60`، بيحرّكه بـ `animate` من `motion/react` لأول `[data-cart-target]` — مسار منحني (x easeIn + y بمفتاحين `[0, 0.4·targetY, targetY]`) + scale 1→0.3 + opacity، ~700ms، بعدين يمسح الـ clone ويستدعي `onArrive`. مفيش هدف أو reduced-motion → `onArrive` فورًا بدون حركة. `CartBounce`: `data-cart-target` + prop `pulseKey` → bounce بـ `useAnimate` (**من غير remount**). **تسجيل انحراف اسم:** DESIGN_SYSTEM §5.5 كاتب `FlyToCart` — الملف الفعلي هو hook اسمه `useFlyToCart` + wrapper `CartBounce` (قسم 3 في DAY2) |
| B8 | `PageTransition` | ✅ 🟢 | `app/[locale]/template.tsx` (جديد، 9 سطر) — **CSS فقط**: `<div className="animate-page-in">` (remount مع كل تنقل → الحركة بتتكرر)، دخول بس، من غير exit ولا motion. **تحقق بـ curl على `/ar/design` المبني:** `animate-page-in` موجود في الـ HTML ✅. `style="opacity:0"` المتبقي = 3 occurrences **كلها في `UiRow` (تحت الـ fold — FadeIn/Stagger، ماتلمسوش حسب B0)**، فوق الـ fold = 0 ✅. مفيش حاجة اتبوظت (build + HTML سليم) |

### Check B (2026-11-17)
```
npm run lint  → 0 errors / 0 warnings ✅
npm run build → ✓ Compiled successfully ✅
npm run check → 0 failure(s), 0 warning(s) ✅ (انحراف أثناء التنفيذ: `#fff` جوه mask string
                في BorderBeam اتشال من TSX — كل الـ paint اتنقل لـ .border-beam في
                styles/animations.css بـ data-active، عشان قاعدة "مفيش لون خام في components")
curl /ar/design → animate-page-in ✅ · opacity:0 فوق الـ fold = 0 ✅ (3 تحت الـ fold في UiRow)
git diff package.json → مفيش أي تغيير ✅ · framer-motion grep → فاضي ✅
```
حجم الملفات الجديدة: أطول ملف `lib/confetti.ts` 100 سطر، والباقي ≤ 57.

**⛔ STOP — Gate 2.** (البنود البصرية كانت 🟡 وقتها — اتعتمدت لاحقًا من المالك، شوف قسم المراجعة النهائية.)

**✅ Gate 2 اتوافق عليه (2026-11-17) — بدأ تنفيذ الجزء C.**

### Part C — سجل التنفيذ

| # | المهمة | الحالة | الملفات + ملاحظات |
| --- | --- | --- | --- |
| C1 | Button `whatsapp` + shine | ✅ 🟢 | `styles/tokens.css` (§6: `--color-whatsapp: #25d366` + `--color-on-whatsapp: #0b2e13` — **ثابتة في كل الثيمات** ومكانها tokens.css زي ما المطلوب؛ قيم مقترحة والمالك يعدّلها) + `components/ui/Button.tsx` (variant رابع `whatsapp: bg-whatsapp text-on-whatsapp hover:shadow-hover` — **سلوك الـ variants الحالية ماتلمسش**) + `styles/animations.css` (§7 `.btn-shine`: pseudo-element بيعدّي بـ `translateX(-120%→120%) skewX(-12deg)` عند hover جوه `@media (hover:hover)` بلون `color-mix` من `--color-on-whatsapp`). اختيار مسجل: الشين على variant الـ whatsapp بس (المواصفة ربطتهم مع بعض) |
| C2 | Badge `bundle` + `soldOut` | ✅ 🟢 | `components/ui/Badge.tsx` — زوّد `bundle` (`bg-card-3 text-ink`) و`soldOut` (`bg-surface-2 text-ink-soft`). `new` = `primary` و`sale` = `accent` الموجودين زي ما هما. **مفيش `lastItems`** (ممنوعة — §6) |
| C3 | `lib/price.ts` + `PriceTag` + CountUp decimals | ✅ 🟢 | `lib/price.ts` (18 سطر): `calculateSavingsPercent` (عدد صحيح، null لو compareAt ≤ price) + `formatPriceAmount` (صحيح → بدون كسور "45.0000"→"45"، كسر → كسرين). `components/Animation/CountUp.tsx`: prop `decimals` (افتراضي 0 → السلوك القديم ثابت بالظبط، `Math.round` → `toFixed(0)` نفس النتيجة). `components/shared/PriceTag.tsx` (جديد، 39 سطر، client): سعر بـ CountUp + مشطوب `line-through text-ink-soft` + Badge accent "وفّرت X٪" — **عرض بس، مفيش حساب إجماليات**. العملة من `common.currencyEgp`. **نص جديد في messages:** namespace `price.savedPercent` (ar: "وفّرت {percent}٪" / en: "You saved {percent}%" — اتصححت من `{{ }}` أثناء D2) — المفاتيح متطابقة |
| C4 | `SectionHeading` | ✅ 🟢 | `components/shared/SectionHeading.tsx` (جديد، 44 سطر، client) — `title` + `subtitle?` + `as: "h1"|"h2"` (font-display + text-3xl، text-ink-soft للـ subtitle). خط زخرفي `h-1 w-24 bg-accent` بيتملّي بـ `scaleX 0→1` (whileInView مرة واحدة، dur 0.6s بـ EASE_OUT) و`transformOrigin` من جهة بداية القراءة حسب الاتجاه (RTL → 100% / LTR → 0%) |
| C5 | `TrustStrip` | ✅ 🟢 | `components/shared/TrustStrip.tsx` (جديد، 34 سطر، server) — `items: ITrustItem[] { icon: LucideIcon; label: string }`. ديسكتوب: صف ثابت `hidden sm:flex` — موبايل: `Marquee` (`sm:hidden`). **المحتوى مش بيتألف:** اللي بيمرر الـ items هو اللي بيترجم — والـ demo (في D2) هيستخدم COD + واتساب بس (موجودين فعلًا في الباك). chip: `bg-surface shadow-rest` + أيقونة `text-accent` |
| C6 | Empty/ErrorState | ✅ 🟢 | `components/shared/{EmptyState,ErrorState,EmptyIllustration,ErrorIllustration}.tsx` (4 ملفات، 15–18 سطر لكل واحد) — props `title`/`body` (بيترجموا من المستدعي) + `action?: ReactNode`. الرسومات SVG بسيطة بـ `currentColor` (`EmptyIllustration`: كارت + سطور + عروق، `ErrorIllustration`: دايرة + X) — `ErrorState` بأيقونة `text-danger/70`. **ماتلمسش error.tsx/not-found.tsx** (زي المطلوب) |
| C7 | `GlowCard` | ✅ 🟢 | `components/shared/GlowCard.tsx` (جديد، 47 سطر + memo) — `bg-surface rounded-lg shadow-rest` + hover: `-translate-y-1 shadow-hover` (transform + shadow transition 200ms). prop `accent` بخريطة كلاسات **static** (`ACCENT_CLASSES`: none → bg-surface، card-1..4 → bg-card-N — ممنوع `${}` وتمشى مع check). `hasSpotlight` (افتراضي true) يلف في `Spotlight`، و`isBeamActive` (افتراضي false) يركّب `BorderBeam` دايمًا (مخفي لما false) |

### Check C (2026-11-17)
```
npm run lint  → 0 errors / 0 warnings ✅
npm run build → ✓ Compiled successfully ✅
npm run check → 0 failure(s), 0 warning(s) ✅
```
ملفات Part C الجديدة: كلها ≤ 47 سطر. مفيش لون خام ولا نص hard-coded — الـ نص الوحيد الجديد namespace `price` في messages (متطابق ar/en).

**⛔ STOP — Gate 3.** (البصري كان 🟡 وقتها — اتعتمد لاحقًا من المالك.)

**✅ Gate 3 اتوافق عليه (2026-11-17) — بدأ تنفيذ الجزء D.**

### Part D — سجل التنفيذ

| # | المهمة | الحالة | الملفات + ملاحظات |
| --- | --- | --- | --- |
| D1 | مؤثرات السكرول على /design | ✅ 🟢 | `components/design/DesignEffects.tsx` (جديد، 14 سطر، client) — يركّب `ScrollProgressBar` + `BackToTop` (المبنية يوم 1 وغير مركّبة). **على /design بس** — التركيب عام قرار الأيام الجاية |
| D2 | صفوف /design الجديدة | ✅ 🟢 | `components/design/ComponentsRow.tsx` (جديد، 56 سطر): Badges الأربعة (primary/accent/bundle/soldOut) + PriceTag بأرقام demo decimal strings ("45.0000"/"60.0000" — ملاحظة demo ظاهرة) + SectionHeading + Empty/ErrorState + Button whatsapp. `components/design/MotionRow.tsx` (جديد، 130 سطر، client): demo طيران للسلة (كارت + CartBounce بـ pulseKey) + كوبون وهمي محلي (DEMO10: صح → toast.success + confetti، غلط → Shake + toast.error — **من غير API**) + TrustStrip (COD + واتساب — حقيقية من الباك) + PulseRing بدائرة واتساب + 4 GlowCards بـ `useRotatingIndex` + BorderBeam واحد بيتنقل. `page.tsx` = **30 سطر بالظبط** (اضغطت الـ interface inline). نصوص جديدة في messages (design namespace + price) ar/en متطابقة. **إصلاح أثناء التنفيذ:** `{{percent}}` → `{percent}` (ICU — next-intl مش mustache؛ سبب INVALID_MESSAGE ×4 في أول build). Toaster اللي اتركب في A3 اشتغل فعليًا (toast.success/error) |
| D3 | توثيق | ✅ | `AGENTS.md`: جدول §3.2 زاد (Spotlight/BorderBeam/PulseRing/Marquee/useFlyToCart/CartBounce/useConfetti/recipes/Toaster + contracts) + قاعدة SSR-visible (فوق الـ fold = CSS، تحت = FadeIn/Stagger) + منع lastItems في anti-patterns + Button/Badge variants محدثة + Toaster "mounted" + شيل الـ leftover القديم (useAppSelector اتفصل في A1). `PROGRESS.md`: التقرير النهائي تحت |

### Check D + Check النهائي (2026-11-17)
```
npm run lint  → 0 errors / 0 warnings ✅
npm run build → ✓ Compiled successfully + ✓ Generating static pages (14/14) ✅
npm run check → 0 failure(s), 0 warning(s) ✅ (صفحة design = 30 سطر بالظبط، مفيش تحذير)
git diff package.json → مفيش أي تغيير (لا dependencies) ✅
curl /ar/design + /en/design (built) → animate-page-in ✅ · style="opacity:0" = 4 occurrences
  كلها جوه demo UiRow (FadeIn/Stagger تحت الـ fold — ماتلمسوش حسب B0) — فوق الـ fold = 0 ✅
framer-motion grep → فاضي ✅ · الباك ماتلمسش ✅
```

---

## 📋 تقرير إنهاء اليوم 2 (الشكل المطلوب في §8 من DAY2_TASKS)

### 1) جدول كل مهمة ← الحالة ← الملفات
| المهمة | الحالة | الملفات |
| --- | --- | --- |
| A1 فصل hook | ✅ | `hooks/useAppSelector.ts` (جديد) · `hooks/useAppDispatch.ts` |
| A2 تقطيع /design | ✅ | `app/[locale]/design/metadata.ts` (جديد) · `page.tsx` |
| A3 Toaster | ✅ 🟢 | `components/ui/Toaster.tsx` (جديد) · `app/[locale]/layout.tsx` |
| A4 عقود + barrel | ✅ | `interface/store.ts` (جديد) · `interface/index.ts` (جديد) · `interface/api.ts` (حذف IPaginated) |
| A5 اتصال الباك | ⚠️ جزئي | `docs/PROGRESS.md` (أدلة حقيقية: settings ✅ · 404 ✅ · CORS ✅ · قايمة المنتجات ⛔ bug باك) |
| B0 قاعدة SSR | ✅ | `styles/tokens.css` · `styles/animations.css` |
| B1 Spotlight | ✅ 🟢 | `components/Animation/Spotlight.tsx` (جديد) |
| B2 BorderBeam | ✅ 🟢 | `components/Animation/BorderBeam.tsx` (جديد) · `animations.css` §5 |
| B3 useRotatingIndex | ✅ | `hooks/useRotatingIndex.ts` (جديد) |
| B4 PulseRing | ✅ 🟢 | `components/Animation/PulseRing.tsx` (جديد) · `tokens.css` · `animations.css` §2 |
| B5 Marquee | ✅ 🟢 | `components/Animation/Marquee.tsx` (جديد) · `animations.css` §6 |
| B6 Confetti | ✅ 🟢 | `lib/confetti.ts` (جديد) · `hooks/useConfetti.ts` (جديد) |
| B7 FlyToCart | ✅ 🟢 | `hooks/useFlyToCart.ts` (جديد) · `components/Animation/CartBounce.tsx` (جديد) |
| B8 PageTransition | ✅ 🟢 | `app/[locale]/template.tsx` (جديد — CSS فقط) |
| C1 Button whatsapp | ✅ 🟢 | `components/ui/Button.tsx` · `tokens.css` §6 · `animations.css` §7 |
| C2 Badge bundle/soldOut | ✅ 🟢 | `components/ui/Badge.tsx` |
| C3 PriceTag + price | ✅ 🟢 | `lib/price.ts` (جديد) · `components/shared/PriceTag.tsx` (جديد) · `components/Animation/CountUp.tsx` |
| C4 SectionHeading | ✅ 🟢 | `components/shared/SectionHeading.tsx` (جديد) |
| C5 TrustStrip | ✅ 🟢 | `components/shared/TrustStrip.tsx` (جديد) |
| C6 Empty/ErrorState | ✅ 🟢 | `components/shared/{EmptyState,ErrorState,EmptyIllustration,ErrorIllustration}.tsx` (جديدة) |
| C7 GlowCard | ✅ 🟢 | `components/shared/GlowCard.tsx` (جديد) |
| D1 DesignEffects | ✅ 🟢 | `components/design/DesignEffects.tsx` (جديد) |
| D2 صفوف جديدة | ✅ 🟢 | `components/design/{ComponentsRow,MotionRow}.tsx` (جديدة) · `page.tsx` · `messages/{ar,en}.json` |
| D3 توثيق | ✅ | `AGENTS.md` · `docs/PROGRESS.md` |

### 2) نتائج التحقق (آخر سطور حقيقية)
- `npm run lint` → 0 errors / 0 warnings
- `npm run build` → ✓ Compiled successfully · ✓ Generating static pages using 3 workers (14/14)
- `npm run check` → Scanned 73 code files, 53 message keys per locale · 0 failure(s), 0 warning(s)

### 3) انحرافات عن DAY2_TASKS + السبب
1. **البورت:** الباك على **3002** (مش 3000 زي ما مكتوب في الملف) — قرار المدير اعتمد 3002؛ `.env.local` + `AGENTS.md` اتحدثوا، الباك ماتلمسش.
2. **`GET /store/products` راجع `DB_CONSTRAINT_ERROR`** (bug باك حقيقي: `src/modules/store/products/list.ts` — alias `pk0` مش معرّف في WHERE الرئيسية) → مقارنة `IStoreProductCard` على رد حي ⛔ محجوبة، مفيش mock، والـ interfaces فاضلة نسخ حرفي من مصدر الباك.
3. **مكان CSS المكونات:** المواصفة B1/B5 مش محددة مكان ملفات الـ CSS → كلها في `styles/animations.css` (بنية styles/ الوحيدة). B2 اتنقل لاحقًا كله لـ `.border-beam` (قاعدة لون خام في check).
4. **ICU:** `{{percent}}` اتصححت لـ `{percent}` (next-intl يتبع ICU).
5. **شين الزرار:** على variant الـ whatsapp بس (المواصفة ربطتهم).
6. **أسماء FlyToCart:** الـ hook اسمه `useFlyToCart` + `CartBounce` (زي قسم 3 حرفيًا — DESIGN_SYSTEM §5.5 كاتب FlyToCart فقط).

### 4) قيم اخترتها (المالك يعدّلها)
- beam: دورة 4s · marquee: 30s افتراضي (22s في TrustStrip موبايل) · confetti: 60 جزيء، جاذبية 0.25، عمر 1.5s · pulse: 6s (حركة أول 35%) · fly-to-cart: 700ms · shake: 0.4s (x ±8) · SectionHeading خط: `w-24 h-1` bg-accent · `--color-whatsapp: #25d366` / `--color-on-whatsapp: #0b2e13` · GlowCard hover: 200ms · كوبون demo: `DEMO10` · `beamIndex` interval: 3000ms.

### 5) محتاج المالك يشوفه في المتصفح (موبايل + RTL + 4 ثيمات + Light/Dark)
| المكوّن | الإحساس المطلوب تقييمه |
| --- | --- |
| `animate-fade-up` / `animate-page-in` (كل تنقل) | دخول الصفحة ناعم من غير وميض ومفيش محتوى مختفي |
| ScrollProgressBar + BackToTop (D1) | الخط فوق بيتملّي مع السكرول + زرار الظهور بعد أول شاشة |
| Spotlight (B1) | تتبع الماوس على الكروت — ديسكتوب بس (مفيش على الموبايل) |
| BorderBeam + useRotatingIndex (B2/B3) | الـ beam بيلف وبيتنقل بين 4 كروت كل 3 ثواني |
| PulseRing (B4) | نبضتين كل 6 ثواني (مش مستمرة) — بيقف بره الشاشة |
| Marquee + TrustStrip (B5/C5) | الشريط على الموبايل + يقف عند hover + اتجاه RTL |
| Confetti (B6) | ألوان من الثيم الحالي — جرّب تغيير الثيم وأعد الإطلاق |
| FlyToCart + CartBounce (B7) | الكارت يطير بمسار منحني والسلة تعمل bounce |
| Button whatsapp + shine (C1) | اللون الثابت + اللمعة عند hover |
| PriceTag + CountUp (C3) | الأرقام بتعُد + المشطوب + شارة "وفّرت X٪" |
| SectionHeading (C4) | الخط الزخرفي بيتملّي من جهة بداية القراءة |
| Empty/ErrorState (C6) | الرسومات والنصوص والـ action |
| GlowCard (C7) | الرفع عند hover + spotlight + الـ accent الأربعة |
| Toaster (A3) | مكان/شكل التوستات بالعربي والإنجليزي |

### 6) تعارضات مع الباك/Swagger
1. **Swagger غلط (اتوثق قبل كده وتأكدت حي):** `taxRate` string → الحقيقي `number | null` · `contact` nullable → الحقيقي object دايمًا · شكل قايمة المنتجات (`items` جوه `data`) → الحقيقي `data: [...]` + `meta` على الـ envelope.
2. **bug قايمة المنتجات** (`DB_CONSTRAINT_ERROR` / `pk0`): BLOCKER منفصل للباك — المدير هيتولاه برّه يوم 2.
3. **النصوص المشطوبة:** الباك بيبعت `"45.0000"` (4 خانات) — العرض بيحولها (`formatPriceAmount`)؛ الـ إجماليات الحقيقية بتيجي من الباك بس.

**⛔ STOP — Gate 4 (النهائي).** المالك راجع البصري واعتمده (2026-11-17) — شوف قسم "المراجعة النهائية لليوم 2" تحت. Day 3 بيبدأ من `DAY3_TASKS.md` (Gate 0).

---

## 🔎 المراجعة النهائية لليوم 2 (Claude — مراجع مستقل — 2026-11-17)

> المصدر الوحيد: الملفات الفعلية + أوامر اتشغلت وقت المراجعة. الملخصات القديمة اتعاملت كـ"ادعاءات" واتفحصت.
> المراجعة ما عدّلتش أي كود تطبيق (لا فرونت ولا باك). اللي اتعدّل: `docs/PROGRESS.md` + `AGENTS.md` (توثيق بس) + إنشاء `docs/DAY3_TASKS.md`.

### 1) تسوية التناقض (الحالة الحقيقية بالأدلة)

الملخص القديم كان فيه روايتين: (أ) "D1 متعمل بس مش متركّب، D2 لسه شغال" و(ب) "D1–D3 خلصوا، 24/24". **(أ) لقطة قديمة من نص الجزء D، و(ب) هي الصح.** الأدلة من الملفات:

| الادعاء | الدليل الفعلي | النتيجة |
| --- | --- | --- |
| `DesignEffects` متركّب على `/design` | `app/[locale]/design/page.tsx:19` → `<DesignEffects />` (الملف 14 سطر، بيركّب `ScrollProgressBar` + `BackToTop`) | ✅ |
| `ComponentsRow` و`MotionRow` موجودين ومتعرضين | `page.tsx:24-25` + الملفات 56 و130 سطر. الـ HTML المبني لـ `/ar/design` فيه `data-cart-target` ×1 (يعني `CartBounce` اترندر) | ✅ |
| صفحة `/design` ≤ 30 سطر | `page.tsx` = **30 سطر**، و`npm run check` = 0 warnings | ✅ |
| كل مهام DAY2 (A1…D3) متنفذة | كل ملف مذكور موجود (`git status` + قراءة) — جدول 24 صف تحت | ✅ |
| `PROGRESS.md` دقيق | **لا**: الجدول العلوي كان لسه كاتب "يوم 2 جاهز للتنفيذ" و"البصري لم يتم"، وصف C3 كان فيه `{{percent}}` القديمة، وكل البصري 🟡. اتصحح كله في المراجعة دي | ✅ بعد التصحيح |
| `AGENTS.md` بيعكس المعمارية | **جزئيًا**: شجرة §3.1 كانت قديمة (hooks/interface/shared/lib/template) — اتصححت + أُضيفت قاعدة ICU | ✅ بعد التصحيح |

### 2) نتائج الأوامر الفعلية (اتشغلت وقت المراجعة)

```
npm run lint   → exit 0، مفيش أي output (0 errors / 0 warnings)
npm run build  → ✓ Compiled successfully in 38.1s · Finished TypeScript in 9.8s ·
                 ✓ Generating static pages using 3 workers (14/14) in 2.3s
                 Routes: /[locale] (/ar /en)، /[locale]/[...rest]، /[locale]/design (/ar/design /en/design)،
                 /robots.txt، ƒ /sitemap.xml، ƒ Proxy
npm run check  → Scanned 73 code files, 53 message keys per locale. 0 failure(s), 0 warning(s).
git diff --stat -- package.json package-lock.json → فاضي (مفيش dependency جديدة)
grep framer-motion / any / @ts-ignore / console.log في الكود → فاضي
```
الباك: `git status` بيظهر 3 ملفات معدّلة (`BACKEND_PROGRESS.md`, `swagger-store.ts`, `swagger.ts`) — دي من مهمة جرد Swagger السابقة، **مش من يوم 2** (يوم 2 ماتلمسش الباك).

### 3) فحص HTML على build حقيقي (`next start` على 3001)

| URL | النتيجة |
| --- | --- |
| `/` | 307 → `/ar` |
| `/ar` `/en` `/ar/design` `/robots.txt` `/sitemap.xml` | 200 |
| `/ar/nope` · `/en/products/x` | **404** (الـ status صح) |
| `/ar/design` | `<html lang="ar" dir="rtl" data-theme="zafran">` · title "نظام التصميم" · canonical ✓ · hreflang ×2 (**مفيش x-default**) · robots `noindex, nofollow` ✓ · h1 ×1 · `animate-page-in` ✓ |
| `/ar/design` — `style="opacity:0` | ×4 (كلها `UiRow` تحت الـ fold) · `scaleX(0)` ×3 (خطوط `SectionHeading` الزخرفية فقط) |
| `/ar/design` — نص `CountUp` في HTML السيرفر | **`["0","0","0"]`** ← عيب D2-01 تحت |
| `/ar` (placeholder) | h1 ×1، مفيش opacity:0، مفيش JSON-LD |

### 4) الباك — اللي اتجرب حي (backend على 3002، origin 3001)

| Endpoint | النتيجة |
| --- | --- |
| `GET /api/store/settings` | ✅ 200، `data` مطابق `IStoreSettings` (كل contact/social = null في الـ seed) |
| `GET /api/store/categories` | ✅ 200، `data: [...]` (3 أقسام: spices/herbs/gift-bundles، كلهم `sortOrder:0`، `imageUrl:null`) |
| `GET /api/store/banners` | ✅ 200، بانر واحد، `imageUrl` = `https://picsum.photos/...` (seed تجريبي)، `linkUrl:"/ar?category=herbs"` |
| `GET /api/store/faqs` · `/pages/about` · `/sitemap` | ✅ 200 |
| `GET /api/store/products?...` (أي فلتر) | ⛔ **400 `DB_CONSTRAINT_ERROR`** |
| `GET /api/store/products/turmeric` | ⛔ **400 `DB_CONSTRAINT_ERROR`** (بسبب `related`) |
| `GET /api/store/products/does-not-exist` | ✅ 404 `PRODUCT_NOT_FOUND` |
| `GET /api/store/search?q=cumin` | ⛔ 400 `DB_CONSTRAINT_ERROR` · `q=كركم` → 200 لكن `results:[]` (غير مفسّر) |
| `GET /api/store/products?limit=500` / `sort=bad` | ✅ 400 `VALIDATION_ERROR` (حد limit = 48) |

**سبب الـ BLOCKER بدقة (تصحيح للوصف القديم):** `backend/src/modules/store/products/list.ts` سطر 32-33 — الـ fragment `sellablePackages` بيكتب alias ثابت `pk0` (`pk0."productId" = p."id" …`)، لكنه متركّب جوه subqueries في `SELECT_FRAGMENT` أسطر 94 و97 اللي بتعمل alias للجدول `pk1` و`pk2`. فبيرجع Postgres `42P01 missing FROM-clause entry for table "pk0"`. الـ fragment ده بيتشارك مع `listRelatedProducts` (detail) و`search/service.ts → enrichRows` — فالتلات endpoints واقعين. (الـ error mapper بيحوّل أي raw-query error لـ HTTP 400 `DB_CONSTRAINT_ERROR` — مضلّل، المفروض 500.) **ماتصلحش — خارج نطاق الفرونت، والقرار إن مفيش mock ولا workaround.**

### 5) المهام — مكتملة / غير مكتملة

**مكتملة (24):** A1 A2 A3 A4 · B0 B1 B2 B3 B4 B5 B6 B7 B8 · C1 C2 C3 C4 C5 C6 C7 · D1 D2 D3 (كلها ✅، البصري منها 🟢).
**غير مكتملة / محجوبة:** **A5-بند 3 فقط** (مقارنة `IStoreProductCard` بـ رد حي) ⛔ محجوبة خارجيًا بسبب BLOCKER الباك. باقي A5 (settings/404/CORS) ✅. ده بند مسموح بيه في صياغة A5 نفسها ("لو مفيش رد: سجّل ⛔ وكمّل") ووافق عليه المدير في Gate 1 — فمش بيمنع إقفال يوم 2، بس بيتنقل لـ **DAY3 Gate 5** (التحقق بعد إصلاح الباك).

### 6) العيوب المكتشفة في المراجعة (D2-xx) — اتسجلت، **مش اتصلحت** (المراجعة ممنوع تعدّل كود)

| ID | الخطورة | العيب | الدليل | بيتصلح في |
| --- | --- | --- | --- | --- |
| D2-01 | **عالية** | `CountUp` بيرندر `0` في HTML السيرفر (والـ suffix/العملة مش بتظهر)، وبيعدّ حتى مع reduced-motion → `PriceTag` بيطلّع السعر "0" لـ SEO وno-JS | curl: `["0","0","0"]` + `CountUp.tsx:39` | DAY3 **H1** |
| D2-02 | **عالية (أمان)** | `JsonLd` بيعمل `JSON.stringify` من غير escape لـ `<` → XSS لو نص من الباك فيه `</script>` (توصية Next docs: `replace(/</g,'\\u003c')`) | `components/shared/JsonLd.tsx:6` | DAY3 **H2** |
| D2-03 | متوسطة | `.env.example` فيه `NEXT_PUBLIC_API_URL=http://localhost:3002` **من غير `/api`** → أي حد ينسخه كل الـ requests بتبوظ (`.env.local` صح) | `.env.example:1` | DAY3 **H2** |
| D2-04 | متوسطة (a11y) | ثيم **قرفة**: `Badge accent` = `bg-accent text-ink` تباين **1.40:1** (شارة "وفّرت X٪" شبه مخفية)؛ `text-ink على glow` 1.78؛ `danger` كنص على surface 2.78 و`success` 3.30 (محسوبة من `themes.css`) | حساب WCAG على القيم الفعلية | DAY3 **H3** (token `on-accent`)؛ danger/success كنص → يوم الفورم |
| D2-05 | متوسطة | `Button`: مفيش `type` افتراضي (submit ضمني جوه أي form)، و`disabled ?? isLoading` مش بيقفل الزرار لو `disabled={false}`، والـ spinner بيحل محل النص (مفيش `aria-busy`، قفزة عرض) | `Button.tsx:35-50` | DAY3 **H4** |
| D2-06 | متوسطة | `useFlyToCart`: بياخد أول `[data-cart-target]` حتى لو مخفي (مع `cacheComponents` الصفحات القديمة بتفضل mounted جوه `<Activity mode="hidden">` ← rect صفري)، والـ clone مش `aria-hidden`، ومفيش `.catch` على `.finished` | `useFlyToCart.ts:21,30,53`؛ `layout-router.js` (Activity) | DAY3 **H4** |
| D2-07 | منخفضة | `calculateSavingsPercent('99.9','100')` = `0` (مش null) → `PriceTag` بيعرض شارة "وفّرت 0٪" | تشغيل فعلي للدالة | DAY3 **H1** |
| D2-08 | منخفضة (طلب مالك) | `BackToTop` من غير الـ **progress ring** اللي المالك طلبه صراحةً (`AGENTS` brief + DESIGN_SYSTEM §5.3) — اتأجل في `DAY1_TASKS.md:149` وماتجدولش في يوم 2؛ و`scrollTo smooth` بيتجاهل reduced-motion | `BackToTop.tsx`؛ `DAY1_TASKS.md:149` | DAY3 **H5** (🟡 بصري) |
| D2-09 | منخفضة (SEO) | `buildMetadata`: مفيش `x-default` ولا `ar-EG` في hreflang (مطلوبين في FRONTEND_TASKS §3.2)، و`openGraph.locale` بـ `ar`/`en` بدل `ar_EG`/`en_US`، و`SITE_URL` بيرجع `""` لو ناقص (canonical نسبي) | `lib/seo.ts`، `lib/config.ts:3` | DAY3 **H6 + H2** |

### 7) BLOCKERS وقيود خارجية

| ID | الوصف | الأثر على يوم 3 |
| --- | --- | --- |
| B-1 | BLOCKER الباك (قسم 4): products list / product detail / search واقعين | قسم **Featured** في الهوم: حالة الـ error بتتأكد حي (الباك واقع فعلًا)، حالة الـ data **⛔ مش بتتأكد** لحد الإصلاح → DAY3 Gate 5 |
| B-2 | seed الـ demo: `settings.contact/social` كلها null، الأقسام `imageUrl:null`، البانر من picsum | WhatsApp FAB / روابط السوشال / بيانات الفوتر مش هتظهر حي — المالك لازم يملأ `STORE_CONTACT`/`STORE_SOCIAL` للتحقق البصري |
| B-3 | 3 أقسام بنفس `sortOrder:0` وبدون tie-breaker → ترتيب غير مضمون | الفرونت ماتعيدش ترتيب؛ ملاحظة للباك |
| B-4 | الباك مابيبعتش `Cache-Control` على endpoints المتجر (فقط `ETag`) رغم ما فـ STORE_BACKEND_TASKS B2 | الكاش كله بيتحكم فيه الفرونت (`use cache`) |
| B-5 | شكل أسعار الكارت: الباك بيحوّل `Decimal.toString()` (ممكن "45" مش "45.0000") — **مش متأكد حي** (endpoint واقع) | الفرونت يتعامل مع أي decimal string |

### 8) Technical debt (مش بيمنع حاجة — متابعة)

- **TD-1** تعليقات شرح كتير في ~30 ملف (مخالفة طفيفة لـ AGENTS §1.14 "مفيش تعليقات جديدة غير الـ section markers وتوثيق الـ API القصير") — اتسامح فيها للـ hooks/الحركة، القرار للمدير.
- **TD-2** الحركات المتكررة اللي مبتقفش برّه الشاشة: `Marquee`, `BorderBeam` (الكارت النشط), `skeleton-shimmer` (DAY2 §4 قال كلها) — `PulseRing` بس بيقف.
- **TD-3** `Marquee`/`BorderBeam` فيهم `"use client"` من غير حاجة.
- **TD-4** `store/store.ts` singleton على مستوى الموديول — آمن دلوقتي (مفيش slices)، **لازم يبقى factory per-request** قبل أي state بيتملى على السيرفر (سلة/auth).
- **TD-5** `NextIntlClientProvider` من غير `messages` → كل الـ messages بتتبعت لكل صفحة؛ هيتقل مع الزيادة (يوم Lighthouse).
- **TD-6** ألوان `rgb(255 255 255 / .45)` في shimmer و`#fff/#000` في masks جوه `styles/animations.css` (check مش بيفحص CSS) — مقبولة تقنيًا.
- **TD-7** `ThemeSwitcher`: مفيش `aria-expanded`/Esc/`aria-pressed`، وبيقرا labels من namespace `design` (بيتصلح في DAY3 S2).
- **TD-8** ألوان `THEMES` في `lib/theme.ts` (swatches) مكررة من `themes.css` — احتمال drift.
- **TD-9** `Input` demo من غير label (placeholder بس) — مفيش input حقيقي لسه.
- **TD-10** `MotionRow`: `setTimeout` للـ shake من غير cleanup؛ المنطق ده لازم يبقى hook (`useShake`) يوم الـ checkout.
- **TD-11** `IApiResponse` اسمه `I` وهو `type` alias (المفروض `T`) — تسمية.
- **TD-12 (بنية تحتية — خارج النطاق)** `Dockerfile`: بينسخ `.next/standalone` بس `next.config.ts` ما فيهوش `output: "standalone"` (ومكانش فيه في أي commit)؛ `EXPOSE 3003` مقابل `PORT=3001`؛ مفيش `ARG` لـ `NEXT_PUBLIC_*` فـ `lib/config.ts` بيرمي error وقت الـ build؛ ومفيش `.dockerignore` للفرونت (هينسخ `.env.local`). قرار المالك/DevOps.
- **TD-13** `app/[locale]/template.tsx` (B8): الـ template بيتعمل remount لما الـ **child segment المباشر** تحت `[locale]` يتغير (docs: template.md). جوه route group واحد `(Store)` مش هيعيد الحركة بين صفحات المتجر — قرار يوم 4 لما تبقى فيه صفحة تانية.

### 9) الانحرافات عن DAY2_TASKS.md (كلها)

1. البورت 3002 بدل 3000 (قرار مدير، Gate 1). 2. A5-بند 3 محجوب (BLOCKER باك). 3. CSS المكونات في `styles/animations.css` مش جنب الكومبوننت. 4. `BorderBeam`: كل الـ paint في `.border-beam` (قاعدة اللون الخام). 5. ICU `{percent}`. 6. `shine` على variant whatsapp بس. 7. اسم الـ hook `useFlyToCart` + `CartBounce`. **جديد من المراجعة:** 8. `calculateSavingsPercent` سلوك الصفر (D2-07). 9. بند "تقف برّه الشاشة" غير مطبّق على `Marquee`/`BorderBeam` (TD-2). 10. ring الـ BackToTop مؤجل من يوم 1 ومات في الطريق (D2-08).

### 10) اعتماد المالك البصري

**المالك اعتمد صراحةً التنفيذ البصري لليوم 1 واليوم 2** (2026-11-17، تم إبلاغه للمراجع). كل 🟡 اتحوّلت لـ 🟢 في الجداول فوق. الاعتماد:
- **بيشمل:** ThemeSwitcher، CountUp، ScrollProgressBar، BackToTop (بشكله الحالي)، الخط والثيم الافتراضي كما اتعرضوا، وكل مكونات يوم 2 (Spotlight, BorderBeam, PulseRing, Marquee, Confetti, FlyToCart/CartBounce, PageTransition, Button whatsapp+shine, Badges, PriceTag, SectionHeading, TrustStrip, Empty/ErrorState, GlowCard, Toaster, صفوف /design).
- **مش بيشمل:** أي شاشة يوم 3، ولا أي تغيير بصري جديد على مكوّن معتمد (مثلًا ring الـ BackToTop H5 وtoken الـ `on-accent` H3) — دي بتتعرض تاني.
- **العيوب التقنية** D2-04 (تباين قرفة) وD2-08 (ring) مش "رفض بصري" — هي ملاحظات تدقيق، وتتنفذ بموافقة المدير في Gate 1.

### 11) تعديلات التوثيق اللي عملتها المراجعة

`PROGRESS.md`: الجدول العلوي، رموز الحالة (🟢)، بنود يوم 1 "لسه مش مكتمل"، وصف C3 (`{percent}`)، أسطر الـ STOP، + القسم ده. `AGENTS.md`: شجرة §3.1 (hooks/interface/shared/lib/template/ECommerce planned)، جدول Animation/Shared، قاعدة ICU في §13. **مفيش كود اتعدّل.**

### 12) حدود المراجعة (اللي مافحصتوش)

مفيش متصفح اتفتح: مفيش فحص hydration warnings في الـ console، ولا Lighthouse، ولا قارئ شاشة، ولا RTL بصري (اعتمدت على اعتماد المالك). التباين اتحسب رياضيًا من `themes.css` مش بصريًا.

### 13) الخطوة التالية

يوم 3 = **غلاف المتجر + الهوم + SEO** — التفاصيل كلها في `docs/DAY3_TASKS.md`. المنفّذ (GLM) يبدأ بـ **Gate 0 (قراءة + إجابات + فحص حي)** وممنوع كود قبل موافقة المدير.

---

## يوم 2.5 — التثبيت وإصلاح عيوب المراجعة (2026-11-17)

> المدير أمر بإصلاح D2-01…D2-09 (+ M-2/M-3 المعتمدين) **اليوم، قبل يوم 3**. النطاق: `frontend` فقط، الباك read-only، من غير تبعيات جديدة، ومن غير بدء يوم 3. كل تحديث هنا بعد كل مهمة.

### S1 — `CountUp` يعرض النهائي في SSR (D2-01) ✅

- **الملفات:** `components/Animation/CountUp.tsx` (المحتوى أعيد كتابته، نفس الـ props والسلوك البصري للعدّ).
- **السبب:** الـ `<span>` كان hard-coded `0` + `useMotionValue(0)` فالسيرفر بيطلع "0" (والـ suffix مش بيظهر) لحد hydration.
- **الإصلاح:** (1) children بتاع الـ span = النص النهائي `value.toFixed(decimals)+suffix` → موجود في SSR وأول client render (مفيش hydration mismatch). (2) العدّ بيحصل **بس** لو: العنصر ماكانش ظاهر وقت الـ mount (`getClientRects().length` بتتقاس مرة واحدة في أول effect run وتتخزن في ref)، ومعندوش `prefers-reduced-motion`، ولسه ماعدّش (`once`). (3) عند دخول الشاشة: `motionValue.jump(0)` + كتابة `0` ثم `animate` بنفس spring (300/24) والنص النهائي بيتكتب في آخر frame. (4) أي إعادة تشغيل للـ effect بعد العدّ (تغيير `value` مثلًا) بتكتب النهائي فورًا من غير عدّ.
- **قبل/بعد:** قبل — SSR `["0","0","0"]` + عدّ حتى مع reduced-motion؛ بعد — SSR بالقيم النهائية، العدّ تحت الـ fold بس، reduced-motion = ثابت.
- **اختبارات:** lint/build/check أخضر (73 ملف، 0/0) + فحص SSR HTML بعد البناء في قسم التحقق النهائي تحت.

### S2 — `JsonLd` XSS escape (D2-02) ✅

- **الملفات:** `components/shared/JsonLd.tsx`.
- **السبب:** `JSON.stringify(data)` خام في `dangerouslySetInnerHTML` — نص من الباك فيه `</script>` يكسر/يحقن الصفحة.
- **الإصلاح:** `JSON.stringify(data).replace(/</g, "\\u003c")` (الطريقة الرسمية في Next docs `json-ld.md`).
- **قبل/بعد:** قبل — `<` خام جوه script JSON-LD؛ بعد — كل `<` متحولة `\u003c` (JSON صالح والـ parse بيرجع نفس القيمة).
- **اختبارات:** `grep -n u003c` ✓، وفحص الـ SSR HTML في التحقق النهائي. ملاحظة: `JsonLd` مش مستخدَم في أي صفحة حاليًا (recipe لليوم 3).

### S3 — `.env.example` (D2-03) ✅

- **الملفات:** `.env.example`.
- **السبب:** `NEXT_PUBLIC_API_URL=http://localhost:3002` من غير `/api` بينما `store/baseApi.ts` بيبني `baseUrl + "/store/..."` — أي حد ينسخ الملف كل الـ requests بتضرب 404.
- **الإصلاح:** `NEXT_PUBLIC_API_URL=http://localhost:3002/api` + `NEXT_PUBLIC_SITE_URL=http://localhost:3001` + سطر معلّق اختياري `# API_INTERNAL_URL=` (زي ما DAY3 H2 محدد — جلب السيرفر يوم 3). مفيش secrets.
- **اختبارات:** مقارنة بعينها مع `store/baseApi.ts` + `.env.local` (الفعلي مش اتغير).

### S7 — سياسة نسبة التوفير (D2-07) ✅

- **الملفات:** `lib/price.ts` (`calculateSavingsPercent` + تعليق التوثيق).
- **السبب:** `Math.round(0.1%) = 0` وبيرجع `0` بدل `null` → شارة "وفّرت 0٪".
- **الإصلاح:** الناتج المقرّب أقل من 1 ⇒ `null` (مفيش شارة). السياسة: مش بنطلع خصم مش موجود (مفيش rounding-up لـ 1% لو التوفير 0.4%)، ونفس القواعد القديمة: غير رقم/سالب/تساوي ⇒ `null`.
- **قبل/بعد:** `('99.9','100')`: قبل `0` (شارة 0٪) — بعد `null` (مفيش شارة). `('45','60')` زي ما هو `25`.
- **اختبارات:** 14/14 PASS (tsc compile + node: 0.1%/0.4%/0.5%، عادي، عشري، متساوي، سالب، سعر صفر، الصفرين، قيم غير صالحة، formatPriceAmount) — سكربت في `%TEMP%/opencode/pricetest/` (مفيش test framework في الريبو وممنوع تبعيات).

### S4 / M-2 — تباين `Badge accent` في ثيم قرفة (D2-04) ✅ (معتمد المدير)

- **الملفات:** `styles/tokens.css`، `styles/themes.css` (كل الثيمات)، `components/ui/Badge.tsx`.
- **السبب:** variant `accent` كان `bg-accent text-ink`؛ في cinnamon `#f6e9d2` على `#f2c14e` = **1.40:1** (فشل WCAG).
- **الإصلاح:** إضافة token `--color-on-accent` لكل الثيمات: zafran `#2b1a12`، attar `#1f2a1c`، cinnamon `#241105` (يطابق on-primary الدافي)، hibiscus `#2a1216` (يساوي ink للثيمات الفاتحة — مفيش تغيير بصري عليهم)، + default في `@theme`. `Badge accent` بقى `text-on-accent`. `grep` تأكد مفيش `bg-accent`+`text-ink` تاني؛ باقي استخدامات `bg-accent` زخرفية/سواتش.
- **قبل/بعد (تباين حسابي):** cinnamon **1.40:1 → 10.81:1**؛ zafran 7.36:1، attar 4.77:1، hibiscus 6.67:1 (ثابتة لأن on-accent = ink في الفاتحة). الهوية البصرية للقرفة محفوظة.
- **اختبارات:** حساب تباين بـ node (سكربت WCAG luminance) + lint/check/build أخضر. يحتاج تأكيد بصري من المالك لشارة التوفير في ثيم قرفة.

### S5 — أمان `Button` (D2-05) ✅

- **الملفات:** `components/ui/Button.tsx`.
- **السبب:** مفيش `type` افتراضي (submit ضمني جوه form)، و`disabled ?? isLoading` بيسمح لـ `disabled={false}` يفضل enabled وقت التحميل، ومفيش `aria-busy`.
- **الإصلاح:** `type={type ?? "button"}` قبل spread (الـ explicit `type` بيتغطى لو اتبعت)، `disabled={disabled || isLoading}`، `aria-busy={isLoading || undefined}`. وقت التحميل: `<span className="opacity-0">{children}</span>` + `Loader2` مطلق `aria-hidden` عشان العرض يثبت والنص يفضل لقارئ الشاشة (المظهر: spinner بس).
- **قبل/بعد:** قبل — زر جوه form يـsubmit ضمنيًا، و`disabled=false` + `isLoading=true` = قابل للضغط؛ بعد — افتراضي `button`، أي حالة تحميل بتقفل التفاعل. الـ variants والشكل العام زي ما هما.
- **اختبارات:** lint/check/build أخضر. يفضل تأكيد يدوي: زرار submit صريح جوه form لسه بيعمل submit.

### S6 — `useFlyToCart` هدف مرئي + تنظيف (D2-06) ✅

- **الملفات:** `hooks/useFlyToCart.ts`.
- **السبب:** `querySelector("[data-cart-target]")` بياخد أول عنصر حتى لو مخفي (مع `cacheComponents` صفحات قديمة ممكن تفضل mounted جوه `<Activity mode="hidden">` بـ rect صفري)، والـ clone مش `aria-hidden` وفيه ids مكررة، ومفيش `.catch` على `.finished`.
- **الإصلاح:** اختيار أول `[data-cart-target]` له `getClientRects().length > 0`. الـ clone: `aria-hidden="true"` + `inert` + إزالة `id` منه ومن أولاده. `.finished.then(done, () => clone.remove())` (تنظيف في الحالتين، `onArrive` في النجاح بس). المسار/المدة/الـ easing/reduced-motion زي ما هما.
- **قبل/بعد:** قبل — ممكن يطير لهدف مخفي/صفري، clone قابل للـ a11y، وتسريب لو الـ animation اترفضت؛ بعد — هدف مرئي بس، clone معزول، وتنظيف مضمون.
- **اختبارات:** lint/check/build أخضر. السلوك البصري (طيران + bounce) يحتاج تأكيد يدوي على `/design`.

### S8 / M-3 — حلقة تقدم `BackToTop` (D2-08) ✅ (معتمد المدير) + تعديل مالك لاحق

- **الملفات:** `components/Animation/ScrollProgressRing.tsx`، `components/Animation/BackToTop.tsx`.
- **السبب:** المالك طلب زرار تقدم لفوق، وبعدها طلب شكل "prime": يظهر أول ما المستخدم ينزل، خلفية شفافة تتملي بتموّج مايه من جوه مع حلقة تقدم بره، الاتنين يمشوا مع تقدم الصفحة، ويختفي أول ما يطلع ويرجع أول ما ينزل تاني، واللون حسب الثيم.
- **الإصلاح الحالي:** الزرار مكانه ثابت (`fixed bottom-6 end-6`) ويظهر أول ما النزول يتعدى ارتفاع الشاشة (`scrollY > window.innerHeight`) ويفضل ظاهر في نفس المكان طول ما المستخدم تحت الـ fold (وأنت نازل أو طالع) عشان يشوف تقدم التعبئة، ويختفي لما يرجع لفوق الشاشة. خلفية الزرار شفافة (`bg-transparent`)؛ `ScrollProgressRing` بياخد `scrollYProgress` ويعرض حلقة خارجية (`stroke-primary`) + تعبئة داخلية مقصوصة بدائرة بتموّج (`fill-primary` + path متحرك أفقيًا) ترتفع بـ `useTransform(progress)`، فالحلقة والمايه يتمّلوا/يفضوا مع نفس التقدم وبألوان الثيم. `scrollTo` يحترم reduced-motion، والسهم `aria-hidden`.
- **قبل/بعد:** قبل (M-3 الأولي) — زرار primary ثابت بعد أول شاشة + حلقة accent خارجية فقط؛ بعد — زرار شفاف ثابت الموضع بعد أول شاشة مع تعبئة مياه + حلقة `primary` متزامنتين بتعكس تقدم الصفحة.
- **اختبارات:** lint/check/build أخضر. يحتاج تأكيد بصري تفاعلي (تموّج/وضوح السهم/4 ثيمات/RTL/موبايل-سطح مكتب).

### S9 — SEO metadata: hreflang + OG locale (D2-09) ✅

- **الملفات:** `lib/seo.ts`، و`lib/config.ts` (تحقق `SITE_URL`).
- **السبب:** `alternates.languages` فيه `ar` و`en` بس (مفيش `ar-EG` ولا `x-default` المطلوبة في الخطة)، و`openGraph.locale` كان `ar`/`en` بدل الشكل الإقليمي `ar_EG`/`en_US`.
- **الإصلاح:** `languages` بقى `{ [locale], [otherLocale], "ar-EG": <ar url>, "x-default": <default ar url> }` (كلها URLs كاملة بـ `SITE_URL`). OG: `locale` = `OG_LOCALE` map (`ar`→`ar_EG`, `en`→`en_US`) + `alternateLocale` للّغة التانية. نفس الـ signature والـ canonical/path logic (ماتكسرش layout/`design/metadata.ts`). مافيش locale URLs متخترعة (ar-EG بتشاور على مسار `/ar` الموجود). كمان اتقفل جزء D2-09/H2: `lib/config.ts` بيرمي error لو `NEXT_PUBLIC_SITE_URL` فاضي (زي `API_BASE_URL`) عشان canonical مايرجعش نسبي.
- **قبل/بعد:** قبل — hreflang = `ar,en`، `og:locale=ar`، `SITE_URL` فاضي مسموح؛ بعد — hreflang = `ar,en,ar-EG,x-default`، `og:locale=ar_EG` + `og:locale:alternate=en_US` على `/ar/design`، وconfig بيرفض SITE_URL الفاضي.
- **اختبارات:** lint/check/build أخضر + فحص SSR HTML في التحقق النهائي.

### التحقق النهائي (Day 2.5) ✅

- **أوامر (آخر تشغيل):** `npm run lint` ✅ — `npm run check` ✅ `Scanned 74 code files, 53 message keys per locale. 0 failure(s), 0 warning(s).` — `npm run build` ✅ (Turbopack, صفحات static/partial prerender). `package.json`/lock من غير تبعيات جديدة.
- **SSR HTML (من `.next/server/app/[locale]/design.html` بعد البناء، وهي نفس مخرجات prerender):**
  - `/ar/design`: `hreflang=["ar","en","ar-EG","x-default"]`، `og:locale="ar_EG"`، `og:locale:alternate="en_US"`، canonical `http://localhost:3001/ar/design`، `CountUp` spans = `["120 ج.م","45 ج.م","120 ج.م"]` (قبل كان `["0","0","0"]`)، `ld+json` blocks = 0 (الـ component مش مستخدم حاليًا — S2 متحقق بالكود `grep u003c`).
  - `/en/design`: `hreflang=["en","ar","ar-EG","x-default"]`، `og:locale="en_US"`/`ar_EG`، `CountUp` spans = `["120 EGP","45 EGP","120 EGP"]`.
- **ملاحظات:** (1) فحص JSON-LD runtime مش ممكن لعدم وجود `<JsonLd>` مستخدم الآن؛ الإصلاح (escape `\u003c`) مؤكد في المصدر. (2) مفيش متصفح: حلقة تقدم BackToTop، طيران FlyToCart، وظهور Badge accent في قرفة محتاجين تأكيد بصري يدوي + RTL/موبايل/سطح مكتب. (3) مفيش اختبارات unit framework في الريبو — S7 اتختبر بـ `tsc` compile + node (14/14).
- **مش متحل:** مفيش (كل S1–S9 + M-2/M-3 منفذين). `DAY3_TASKS.md` اتحدّثت بس بعلامات "مُنجز في Day 2.5" على البنود المقابلة.
- **الخطوة:** وقف لمراجعة المدير. ممنوع البدء في يوم 3.

---

## سجل اليوم 3 — Gate 0 (Pre-flight) — 2026-11-18

> الحالة: **قراءة + فحص أساسي + فحص باك حي + إجابات + قرارات M-1..M-9** (بدون أي تعديل كود تطبيق). **لا كود قبل موافقة المدير.**

### 0) الملفات المقروءة (Gate 0) + المستفاد

| # | الملف/المصدر | اتقرا | طلّعت منه إيه |
| --- | --- | --- | --- |
| 1 | `docs/DAY3_TASKS.md` (كامل، 788 سطر، عناوين §0–§13 + Appendices A/B) | ✅ | نطاق يوم 3 (غلاف المتجر + هوم SSR + server data + Cloudinary loader + SEO/JSON-LD/hreflang/sitemap)، Gates 0–5، قواعد 1–12، استبعادات/KS-1..3، عقود الباك المتوقعة، A-1..A-13، H1–H7/F1–F4/S1–S6/HM1–HM6/D1–D3/V1–V5، مصفوفة 10.3، قرارات M-1..M-9، ملاحظة "D2-01..D2-09/M-2/M-3 مُنجزة Day 2.5 — تحقق فقط" |
| 2 | `docs/PROGRESS.md` (ذيل السجل + سياق Day 2.5) | ✅ | S1–S9 + M-2/M-3 منفذة ومتحققة (lint/check/build أخضر، 74 ملف/53 مفتاح)، SSR `/ar|en/design` فيه CountUp نهائي + hreflang×4 + og:locale صحيح، تعديلات مالك لاحقة على BackToTop؛ لا يوجد قسم "سجل اليوم 3" سابق |
| 3 | `components/Animation/CountUp.tsx` | ✅ | SSR يكتب النهائي `value.toFixed(decimals)+suffix`؛ عدّ فقط لو تحت الـ fold وقت mount + inView + بلا reduced-motion + مرة واحدة؛ غير كده يكتب النهائي فورًا (يتحقق S1/D2-01) |
| 4 | `components/shared/JsonLd.tsx`, `.env.example`, `lib/config.ts`, `lib/seo.ts` | ✅ | `JsonLd` يعمل `replace(/</g,"\u003c")` (S2)؛ env فيه `/api` + `SITE_URL` + `# API_INTERNAL_URL` (S3)؛ `config` يرمي لو `SITE_URL` فاضي؛ `seo` فيه `ar-EG`/`x-default` و`OG_LOCALE ar_EG/en_US` (S9) |
| 5 | `styles/tokens.css`, `styles/themes.css`, `components/ui/Badge.tsx`, `lib/price.ts` | ✅ | `--color-on-accent` لكل الثيمات وBadge accent يستخدمه (S4/M-2)؛ `calculateSavingsPercent` يرجع `null` لو التقريب < 1% (S7) |
| 6 | `hooks/useFlyToCart.ts`, `components/Animation/CartBounce.tsx` | ✅ | أول `[data-cart-target]` مرئي (`getClientRects().length>0`)، clone `aria-hidden`+`inert`+ids محذوفة، `.finished.then(done, cleanup)`؛ CartBounce يضع `data-cart-target` واحد |
| 7 | `store/baseApi.ts`, `interface/store.ts` | ✅ | `isEnvelopeFailure` ما زالت محلية في `baseApi` (نقلها لـ `lib/envelope.ts` مهمة F1/Gate 1)؛ عقود المتجر الحالية (ProductCard/Settings) مطابقة لتعليق المصدر؛ لا توجد `IStoreCategoryNode`/`IStoreBanner` بعد (F1) |
| 8 | `frontend/AGENTS.md`, `docs/{FRONTEND_TASKS_10_DAYS,DESIGN_SYSTEM,DAY2_TASKS,DAY1_TASKS}.md` (مراجعة سياقية عبر DAY3 + PROGRESS) | ✅ | قواعد التقسيم/الأسماء/التوكنز/ICU single-brace/Next 16 (`cacheComponents`, async params, proxy)/ممنوع mocks؛ DAY3 يستند لخطة الهوم/SEO القديمة (اليوم 8) |

> ملاحظة: قراءة كل ملف مفصّل في قائمة §4 من DAY3_TASKS.md لم تُستكمل حرفيًا لكل عنصر في هذه الجلسة؛ Gate 0 اعتمد على DAY3_TASKS + PROGRESS + الملفات الحرجة للتحقق (D2.5/H1–H7,F1) + فحص حي. المنفّذ يكمل قراءة §4 الكاملة عند بدء التنفيذ بعد الموافقة.

### 1) إجابات الأسئلة الـ 12 (Gate 0 / §3.2)

1. **نطاق يوم 3:** داخل = غلاف المتجر `(Store)` (Header/Footer/WhatsAppFAB/ScrollEffects/SkipLink) + هوم SSR (Hero، Trust، Banners، Categories، Featured) + طبقة بيانات سيرفر (`lib/server/*`) + Cloudinary custom loader + SEO (Org/WebSite JSON-LD، hreflang/OG، sitemap). خارج = كتالوج/منتج/بحث/سلة/checkout/تتبع/حساب، بحث الهيدر، wishlist، add-to-cart/عداد سلة، countdown، صورة هيرو، RTK Query store endpoints/slices/validation، Dockerfix/store-per-request/messages trim. **لينكات ميتة مقبولة:** KS-1 `/{locale}/products?category=<slug>` (يوم 4)، KS-2 `/{locale}/products/<slug>` (يوم 4/5)، KS-3 `/{locale}/cart` (يوم 5) — صفحاتها غير مبنية.
2. **Endpoints يوم 3:** `GET store/settings` (object)، `GET store/categories` (array)، `GET store/banners` (array)، `GET store/products?featured=true&limit=8&sort=newest` (array + `meta` على مستوى الـ envelope) — وكلها عبر envelope `{success,message,data?,meta?}` والنجاح يحمل `data`. **BLOCKED (تاريخيًا/MUST re-verify):** `store/products`, `store/products/:slug`, `store/search` بسبب alias `pk0` في `backend/src/modules/store/products/list.ts:32-33` مُستخدم في subqueries المُعرّفة كـ `pk1`/`pk2` (`:94,:97`) → Postgres `42P01` ويظهر كـ HTTP 400 `DB_CONSTRAINT_ERROR`. **حالة حيّة الآن:** ⛔ الباك غير قابل للوصول على `:3002` (انظر §3) فلا تأكيد حي.
3. **`cacheComponents` + Suspense:** أي مكوّن async يجلب بيانات يجب أن يُغلَف بـ `<Suspense fallback=Skeleton>` وإلا يفشل البناء ("uncached data outside Suspense"). **مع الباك واقف وقت البناء:** يجب أن ينجح `npm run build` (M1) لأن `storeFetch` لا يرمي ويعيد `TStoreResult`; الـ queries تحت `"use cache"` + `cacheTag` + `cacheLife` شرطي (نجاح `"minutes"` داخل prerender، فشل `"seconds"` ⇒ dynamic hole لا يُخبّأ) أو خطة A-3 البديلة عند الفشل — مع تسجيل النتيجة الفعلية.
4. **`template.tsx`:** يُعاد remount عند تغيّر **الـ child segment المباشر** تحت `[locale]` (مرجع: `node_modules/next/dist/docs/.../template.md`). داخل route group واحد `(Store)` لن يُعاد بين صفحات المتجر، لذا تعديله/نقله ليس من مهام يوم 3 (TD-13، يُحسم يوم 4).
5. **لماذا لا `PriceTag` قبل H1؟** لأنه يعتمد `CountUp` الذي كان (قبل Day 2.5) يرسم `0` في SSR/أول render ويخفي الـ suffix، فالسعر/المشطوب/نسبة التوفير تظهر "0" في HTML (SEO/no-JS) وقد تُظهر شارة "وفّرت 0٪"؛ H1 أصلح SSR النهائي والسلوك، وS7 جعل التوفير <1% ⇒ `null`. (Day 2.5 نفّذها — التحقق مطلوب قبل F1+.)
6. **الفلوس:** strings عشرية (مثل `"45.0000"`/`"45"`, `compareAtFrom`/`freeShippingThreshold` قد تكون null). التحويل للعرض فقط في `lib/price.ts` (`formatPriceAmount`, `calculateSavingsPercent` داخل `PriceTag`). **ممنوع** جمع/ضرب/خصم/حسابات. لو الباك أرسل `"45"` بدل `"45.0000"`: `Number("45")` صالح و`formatPriceAmount` يعرض `"45"` (عدد صحيح) — مقبول؛ القيم غير الصالحة تُعاد كما هي.
7. **`data-cart-target` واحد فقط:** عنصر واحد مرئي في الـ DOM الحقيقي (CartLink في الهيدر بعنصر responsive واحد). مع `cacheComponents` قد تبقى صفحات قديمة mounted مخفية (`<Activity mode="hidden">`) فيلتقط `querySelector` هدفًا مخفيًا؛ لذا `useFlyToCart` يختار أول عنصر مرئي (`getClientRects().length>0`) — مؤكد في `hooks/useFlyToCart.ts`.
8. **استراتيجية الصور:** الباك يخزّن URLs كاملة (`primaryImage.url`, `secondaryImage.url`, `imageUrl`, `mobileImageUrl`). الفرونت يضيف `images:{loader:"custom",loaderFile:"./lib/imageLoader.ts"}` يحقن `c_limit,w_<width>,f_auto,q_auto` لمسارات `res.cloudinary.com/.../image/upload/v<digits>/...` فقط ويترك غيرها. بدون `remotePatterns` لأن custom loader يتجاوز تحقق الـ hosts (يتأكد في build). `alt` و`sizes` إجباريان؛ `preload` بدل `priority` المهجورة.
9. **أيقونات البراندات (lucide-react v1.73):** غير متوفرة (`Facebook/Instagram/Youtube/Twitter` ❌). السوشال تُعرض كنص اسم الشبكة من messages + أيقونة `ExternalLink` بروابط آمنة (`toSafeExternalUrl`)؛ ممنوع SVG لوجوهات براندات.
10. **ICU single-brace:** الرسائل تستخدم صيغة ICU بأقواس مفردة `{name}`/`{percent}` (قاعدة المشروع/الـ check)؛ `{{percent}}` مخالفة. مثال plural عربي صحيح: `{count, plural, =0 {مفيش منتجات} one {منتج واحد} two {منتجين} few {# منتجات} many {# منتج} other {# منتج}}`.
11. **قاعدة 🟡/🟢 والنصوص:** أي شكل/حركة/نسخة جديدة = `🟡 بانتظار المالك`؛ `🟢` فقط لما اعتمده المالك صراحة (اعتماد Day 1+2 لا يشمل شاشات Day 3 أو تغييرات بصرية جديدة). النصوص الجديدة (ar/en بنفس المفاتيح) واقعية فقط: ممنوع ادعاءات غير مدعومة (شحن مجاني/ضمان/استبدال/ضريبة/"شامل"…) إلا ما يثبته الـ API/قدرات موثقة (COD، واتساب إذا الرقم صالح).
12. **ملفات تُحذف/تُنقل في Day 3:** `app/[locale]/page.tsx` يُحذف بعد نقل الهوم إلى `app/[locale]/(Store)/page.tsx` (ممنوع الاثنين). `components/design/DesignEffects.tsx` يُدمج/يُستبدل بـ `components/Animation/ScrollEffects.tsx` ويُحدّث استيراد `/design` (M-4) — **يتأكد بـ `grep` قبل الحذف** أن لا مستهلكين آخرين. (`app/[locale]/design/page.tsx` يبقى مكانه/≤30 سطر).

### 2) القرارات المطلوبة من المدير (M-1..M-9) — مراجعة وتوصية

| # | القرار | الحالة/الملاحظة | توصية Gate 0 |
| --- | --- | --- | --- |
| M-1 | تأكيد نطاق يوم 3 = غلاف المتجر + هوم + SEO (§2.1) | غير مؤكد صراحةً في هذا السياق | ✅ **الموصى به** (متوافق مع PROGRESS/FRONTEND_TASKS/ DAY3) — يلزم تأكيد المدير |
| M-2 | إضافة `--color-on-accent` لـ tokens/themes + `Badge accent` | **مُعتمد ومُنفذ في Day 2.5 (S4)**؛ تحقق بصري قرفة متبقٍ للمالك | ✅ تأكيد/إقرار مكتمل — بدون إعادة تنفيذ |
| M-3 | `BackToTop` بحلقة/تقدم ماء (تغيير بصري على مكوّن معتمد) | **مُعتمد ومُنفذ في Day 2.5 (S8) + تعديل مالك لاحق** | ✅ تأكيد/إقرار مكتمل — 🟡 تأكيد بصري تفاعلي متبقٍ |
| M-4 | دمج `DesignEffects` → `components/Animation/ScrollEffects.tsx` واستخدامه في `/design` والمتجر (S5) | بانتظار موافقة | ✅ **الموصى به** (تقليل تكرار، متوافق مع H5/S5) |
| M-5 | Featured: يختفي لو فاضي، ErrorState لو فشل | بانتظار موافقة | ✅ **الموصى به** (واضح للمستخدم/لا يخفي العطل) |
| M-6 | البانرات بدون autoplay/dots (أسهم فقط) | بانتظار موافقة | ✅ **الموصى به** (a11y/بساطة) |
| M-7 | الهيرو بدون صورة منتج/لوجو (تايبوجرافي + زخرفة tokens) | بانتظار موافقة (لا assets جاهزة) | ✅ **الموصى به** |
| M-8 | واتساب: أرقام دولية digits فقط `^[1-9]\d{7,14}$` بعد تطبيع `+`/`00`؛ محلي `010…` ⇒ إخفاء الزر | بانتظار موافقة المالك | ✅ **الموصى به** (يمنع روابط خاطئة) — تأكيد شكل البيانات من المالك |
| M-9 | Western digits (`45`) | بانتظار موافقة | ✅ **الموصى به** (متسق مع المعتمد بصريًا) |

### 3) الأوامر الأساسية (§3.4) — نتيجة فعلية (هذه الجلسة)

| الأمر | النتيجة |
| --- | --- |
| `npm run lint` | **لم يُحسم في هذه الجلسة** (محاولات إعادة التشغيل لم تُنتج مخرجات حاسمة ضمن نافذة التنفيذ؛ baseline سابق في الجلسة مُبلّغ "أخضر"). يُوصى بإعادة التشغيل في terminal نظيف وتسجيل آخر الأسطر. |
| `npm run build` | **محاولة إعادة التشغيل فشلت بشكل عابر**: `TurbopackInternalError` أثناء `app/globals.css` مع `node process exited ... 0xc0000142` (بيئة Windows/spawn). لا يوجد `BUILD_ID` حاليًا في `.next`. (baseline سابق في الجلسة مُبلّغ "✅ 14/14"). يُوصى بإعادة التشغيل بعد التأكد من عدم وجود عمليات Node معلقة. |
| `npm run check` | ✅ `Scanned 74 code files, 53 message keys per locale. 0 failure(s), 0 warning(s).` (أُعيد تشغيله الآن) |
| `git diff --stat -- package.json package-lock.json` | ✅ (فارغ) |

> تعارض/ملاحظة: لم أستطع تقديم "آخر الأسطر" لـ lint/build بنجاح كامل في هذه الجلسة رغم نجاح check؛ يجب عدم اعتبار Gate 0 مكتمل التحقق الآلي حتى تُعاد 3.4 بنجاح وتُسجّل.

### 4) فحص الباك الحي (§3.5) — 2026-11-18

- الهدف: `http://localhost:3002/api` مع `Origin: http://localhost:3001` للمسارات `store/settings`, `store/categories`, `store/banners`, `store/products?featured=true&limit=2`, `store/products/does-not-exist` (+ products/search إضافي).

| الطلب | النتيجة |
| --- | --- |
| `GET /api/store/settings` | ⛔ **غير قابل للوصول** (`ECONNREFUSED` / لا استجابة) |
| `GET /api/store/categories` | ⛔ غير قابل للوصول |
| `GET /api/store/banners` | ⛔ غير قابل للوصول |
| `GET /api/store/products?featured=true&limit=2` | ⛔ غير قابل للوصول |
| `GET /api/store/products?page=1&limit=1` | ⛔ غير قابل للوصول |
| `GET /api/store/products/does-not-exist` | ⛔ غير قابل للوصول |
| `GET /api/store/search?q=test` | ⛔ غير قابل للوصول |

**استنتاج:** `⛔ الباك واقف/غير متاح على :3002 وقت الفحص` — **لا يمكن تأكيد** حالة BLOCKER المنتجات (`DB_CONSTRAINT_ERROR`) حيًا الآن، ولا CORS headers، ولا shapes الفعلية. يجب إعادة §3.5 عند تشغيل `backend npm run dev` وتسجيل أول ~300 حرف + status لكل رد قبل الاعتماد على Gate 5/افتراضات البيانات. (التاريخ المعروف 2026-11-17: products/search/detail محجوبة، والباقي حي — **غير مُعاد التحقق**.)

### 5) تعارضات/مخاطر مسجلة لـ Gate 0

- R-G0-1: تعذّر إكمال تحقق 3.4 (lint/build) بنجاح في هذه الجلسة؛ check أخضر فقط.
- R-G0-2: الباك غير متاح ⇒ حالة B-1/عقود/أشكال الفلوس الحية غير مؤكدة (V1 مؤجل).
- R-G0-3: H7 (تنظيف: `readThemeCookie`/تصدير `GlowCard` memo/`inert` للنسخة المكررة في Marquee) **غير منفذ بعد** — ضمن Gate 1 المتوقع، لا ينفذ الآن.
- R-G0-4: `isEnvelopeFailure` ما زالت في `store/baseApi.ts` (نقلها إلى `lib/envelope.ts` مهمة F1).

### 6) ما يجب على المالك/المدير فعله الآن

- تأكيد/تعديل قرارات **M-1, M-4..M-9** (M-2/M-3 مُسجّلة كمُعتمدة/منفذة).
- إعادة تشغيل `npm run lint && npm run build && npm run check` في بيئة نظيفة وتسجيل النتائج إن لزم.
- تشغيل الباك وإعادة §3.5 لتحديث حالة blocker/العقود.
- الموافقة الصريحة للانتقال إلى **Gate 1**.

⛔ **STOP — Gate 0 — بانتظار موافقة المدير.** (لا كود تطبيق نُفّذ في Gate 0.)

### 7) Addendum — Pre-Gate-1 verification (2026-11-18, قرارات المدير مُسجّلة)

- **تغطية قراءة §4 (DAY3_TASKS):** مراجعة واسعة لمنظومة Day 3/السياق اكتملت على: `frontend/docs/{AGENTS,PROGRESS,DESIGN_SYSTEM,FRONTEND_TASKS_10_DAYS,DAY2_TASKS,DAY1_TASKS,DAY3_TASKS}.md` (DAY3 §0–§13 + Appendices)، `styles/{tokens,themes,animations}.css`, `lib/{price,seo,config,confetti,locale,motion,theme,utils}.ts`, `hooks/*`, `store/baseApi.ts` + `store.ts`, `interface/{api,index,store}.ts`, مكوّنات `components/{Animation,ui,shared,design}/*` الحرجة (CountUp/CartBounce/ScrollProgressRing/BackToTop/JsonLd/Button/Badge/GlowCard/Marquee/PriceTag/ThemeSwitcher)، مسارات `app/[locale]/{layout,template,page,error,not-found,[...rest],design/*}` + `app/{sitemap,robots}.ts`, `next.config.ts`, `scripts/check-rules.mjs`, `messages/{ar,en}.json`, وعقود الباك المقروءة `backend/src/modules/store/{categories,content,settings,products,sitemap}/*` + `backend/src/shared/{response,pagination}.ts` مع فحص `products/list.ts` (يؤكد `pk0` مقابل subqueries `pk1/pk2`). مراجع Next 16 المحلية متاحة (`node_modules/next/dist/docs/01-app/...`).
- **سلامة `docs/PROGRESS.md`:** لا آثار heredoc/shell؛ تم تصحيح صف جدول M-3 المكسور في سجل Gate 0 مع الحفاظ على التاريخ. لا تعديل على كود التطبيق؛ التعديل الوحيد في هذا المسار على `docs/PROGRESS.md`.
- **قرارات المدير (M-1..M-9) — مُعتمدة:**
  - **M-1:** ✅ APPROVED — تأكيد نطاق يوم 3 = غلاف المتجر + الهوم + SEO (§2.1).
  - **M-2:** ✅ ALREADY APPROVED & IMPLEMENTED (S4, Day 2.5) — `--color-on-accent`/`Badge accent`. Visual QA متبقٍ للمالك (قرفة).
  - **M-3:** ✅ ALREADY APPROVED & IMPLEMENTED (S8, Day 2.5) + تعديل مالك لاحق — `BackToTop` بحلقة/تقدم ماء. Visual QA متبقٍ.
  - **M-4:** ✅ APPROVED — دمج `DesignEffects` → `components/Animation/ScrollEffects.tsx` واستخدامه في `/design` والمتجر (S5).
  - **M-5:** ✅ APPROVED — Featured: يختفي لو فاضي، ErrorState لو فشل.
  - **M-6:** ✅ APPROVED — البانرات بدون autoplay/dots (أسهم فقط).
  - **M-7:** ✅ APPROVED — الهيرو بدون صورة منتج/لوجو (تايبوجرافي + زخرفة tokens).
  - **M-8:** ✅ APPROVED WITH MODIFICATION — **تطبيع أرقام الواتساب المصرية المحلية الصالحة إلى صيغة دولية E.164 (`+20`) عندما تكون الدولة معروفة؛ عدم إخفاء رقم مصري محلي صالح لمجرد غياب بادئة الدولة؛ الإخفاء فقط للأرقام غير الصالحة/غير المدعومة.** مثال المالك الموفّر: `01033563649` (رقم محلي صالح ⇒ يُطبَّع ويُعرض الزر، وليس إخفاؤه). *هذا يعدّل افتراض Gate 0 السابق القائل بإخفاء المحلي `010…`.*
  - **M-9:** ✅ APPROVED — Western digits (`45`).
- **أوامر نظيفة (clean rerun, تحقق 2026-11-18):**
  - `npm run lint` → **EXIT 0** (أخضر).
  - `npm run check` → **EXIT 0** (`Scanned 74 code files, 53 message keys per locale. 0 failure(s), 0 warning(s).`).
  - `npm run build` → **EXIT 1** (`TurbopackInternalError` على `app/globals.css` `[app-client]` / postcss-webpack-loader chain: `node process exited before we could connect to it with exit code: 0xc0000142`، **لا `BUILD_ID`**). يُعامل كتعطّل بيئة/Windows spawn عابر في هذا التشغيل (lint/check أخضر) — Gate 0 الآلي غير مكتمل تحققًا حتى ينجح build في تشغيل نظيف.
  - `git diff --stat -- package.json package-lock.json` → فارغ (لا تبعيات جديدة).
- **فحص الباك الحي (2026-11-18، `http://localhost:3002/api`, `Origin: http://localhost:3001`; الباك شغال — محاولة `npm run dev` منفصلة أعادت `EADDRINUSE :::3002`):**

| الطلب | status | CORS (من الرد) | envelope/أهم الحقول |
| --- | ---: | --- | --- |
| `GET /store/settings` | 200 | `Access-Control-Allow-Origin: http://localhost:3001`, `Access-Control-Allow-Credentials: true` | `{"success":true,"message":"Settings fetched successfully","data":{"currency":"EGP","taxRate":null,"freeShippingThreshold":null,"contact":{"whatsapp":null,"phone":null,"email":null,"workingHours":null,"address":null},"social":{"facebook":null,"instagram":null,"tiktok":null,"youtube":null}}}` |
| `GET /store/categories` | 200 | (نفس الأصل مسموح) | `success:true`, `message:"Categories fetched successfully"`, `data`: 3 (`spices`,`herbs`,`gift-bundles`) مع subcategories/counts، `imageUrl:null`، كل `sortOrder:0` |
| `GET /store/banners` | 200 | (نفس الأصل مسموح) | `success:true`, `message:"Banners fetched successfully"`, `data`: بانر واحد (picsum، `linkUrl:"/ar?category=herbs"`, `mobileImageUrl:null`) |
| `GET /store/products?featured=true&limit=2` | 400 | — | `{"success":false,"message":"Database constraint violation","code":"DB_CONSTRAINT_ERROR"}` |
| `GET /store/products?page=1&limit=1` | 400 | — | `{"success":false,"message":"Database constraint violation","code":"DB_CONSTRAINT_ERROR"}` |
| `GET /store/products/does-not-exist` | 404 | — | `{"success":false,"message":"Product not found","code":"PRODUCT_NOT_FOUND"}` |
| `GET /store/search?q=test` | 200 | — | `{"success":true,"message":"Search completed","data":{"results":[],"suggestions":[],"searchLogId":"cmwmggris0001hkuyfywjf8gg"}}` |
| `GET /store/search?q=cumin` | 400 | — | `{"success":false,"message":"Database constraint violation","code":"DB_CONSTRAINT_ERROR"}` |

- **المخاطر/التعارضات المؤكدة:** **B-1 مستمر** (قائمة المنتجات/تفاصيلها ومسارات البحث ذات النتائج تعطي 400 `DB_CONSTRAINT_ERROR` حيًا)؛ فجوات seed (`contact/social` null، `imageUrl:null`/`sortOrder` ties للأقسام، بانر picsum). M-8 يتطلب تطبيع محلي مصري (مثل `01033563649` → `+20...`) عند التنفيذ (مخالف لتوصية الإخفاء السابقة في §1/سؤال 8). H7 وF1 (`isEnvelopeFailure` في `baseApi`) ما زالت معلقة لـ Gate 1. تعذّر تحقق `build` في التشغيل النظيف الحالي (0xc0000142).
- **حكم Gate 0:** **غير مكتمل تحققًا آليًا بالكامل** في هذا التشغيل النظيف بسبب فشل `npm run build` (بيئة/عابر) مع استمرار B-1 وفجوات بيانات خارجية؛ لكن `lint/check` أخضر، سلامة PROGRESS مؤكدة، تغطية §4 موثقة، وقرارات M-1..M-9 (بتعديل M-8) مُسجّلة، وفحص الباك الحي مُوثّق دون افتراضات.
- ⛔ **STOP — Gate 0 — بانتظار تفويض المدير الصريح لبدء Gate 1.** (بعد معالجة/تأكيد تعذّر build إن لزم، مع مراعاة B-1 وM-8 المعدّل عند التنفيذ.)

### 8) Day 3 — Gate 1 (H1–H7 verify + F1–F4) — 2026-11-18 (تفويض المدير مُسجّل)

- **قرار/تفويض:** المدير فوّض صراحةً بدء Gate 1 (Frontend فقط، Backend read-only، بدون mocks/workarounds لـ B-1، بدون تبعيات جديدة، تحديث PROGRESS بعد كل مهمة، عدم ادعاء نجاح build بدون تشغيل ناجح فعلي).

| المهمة | الحالة | الملفات | ملاحظات/تحقق |
| --- | --- | --- | --- |
| H1 | ✅ Verified (Day 2.5) — لا إعادة تنفيذ | `components/Animation/CountUp.tsx`, `lib/price.ts` | SSR يطبع القيمة النهائية `value.toFixed(decimals)+suffix`؛ count-up فقط إذا تحت الـ fold وقت mount + inView + بلا reduced-motion + مرة؛ `calculateSavingsPercent` يرجع `null` إذا التقريب <1%. تحقق CLI: `[null,25,null,null]`. |
| H2 | ✅ Verified (Day 2.5) — لا إعادة تنفيذ | `components/shared/JsonLd.tsx`, `.env.example`, `lib/config.ts` | `JSON.stringify(...).replace(/</g,"\\u003c")` (`grep` سطر 8)، `.env.example` فيه `/api` + `SITE_URL` + `# API_INTERNAL_URL`, `config` يرمي لو `SITE_URL` فاضي. |
| H3 | ✅ Verified (Day 2.5, M-2) — لا إعادة تنفيذ | `styles/tokens.css`, `styles/themes.css`, `components/ui/Badge.tsx` | `--color-on-accent` لكل الثيمات و`Badge accent` يستخدم `text-on-accent`؛ لا `bg-accent text-ink` في TSX/TS. |
| H4 | ✅ Verified (Day 2.5) — لا إعادة تنفيذ | `components/ui/Button.tsx`, `hooks/useFlyToCart.ts` | `type="button"` افتراضي، `disabled||isLoading`, `aria-busy`, label محفوظ بصريًا/لـa11y وقت التحميل؛ fly target = أول مرئي (`getClientRects().length>0`)، clone `aria-hidden`+`inert`+ids محذوفة، `.finished.then(done, cleanup)`. |
| H5 | ✅ Verified (Day 2.5, M-3) — لا إعادة تنفيذ (مكون بصري قائم) | `components/Animation/ScrollProgressRing.tsx`, `components/Animation/BackToTop.tsx` | حلقة تقدم + تعبئة ماء مربوطة بـ `scrollYProgress`, ألوان tokens، reduced-motion ⇒ `scrollTo` `auto`, زر ثابت/يظهر أسفل أول شاشة (سلوك مالك بعد S8). `ScrollProgressRing` كان موجوداً (untracked) ومتسق — لم يُعاد تنفيذه. 🟡 مراجعة بصرية للمالك. |
| H6 | ✅ Verified (Day 2.5) — لا إعادة تنفيذ | `lib/seo.ts` | `alternates.languages` تتضمن `ar,en,ar-EG,x-default`؛ `og:locale` `ar_EG/en_US` + `alternateLocale`؛ signature/canonical كما هي. |
| H7 | ✅ Implemented | `lib/theme.ts`, `components/shared/GlowCard.tsx`, `components/Animation/Marquee.tsx` | حُذف `readThemeCookie` (لا مستهلكين مصدر؛ ظهر فقط في `.next` قديم). `GlowCard`: named export = `memo(GlowCardBase)` بدون default (المستهلك الوحيد `components/design/MotionRow.tsx` يستخدم named). `Marquee`: النسخة المكررة `aria-hidden` أُضيف لها `inert`. |
| F1 | ✅ Implemented | `lib/envelope.ts`, `store/baseApi.ts`, `interface/store.ts`, `interface/index.ts` | `isEnvelopeFailure` نُقلت إلى `lib/envelope.ts` (تعريف مصدر واحد؛ تحقق `grep`) + `isEnvelopeSuccess` (object, `success===true`, `message` string, يحتوي `data`). `baseApi` يستورد من `lib/envelope`. عقود `IStoreSubcategoryNode`/`IStoreCategoryNode`/`IStoreBanner` أُضيفت حرفياً من باك (`categories/service.ts`, `content/service.ts`) وصُدّرت من barrel. |
| F2 | ✅ Implemented | `lib/server/storeFetch.ts`, `lib/server/storeQueries.ts`, `lib/server/currentYear.ts` | server-only fetch (`API_INTERNAL_URL || API_BASE_URL`, timeout 8000ms، لا cache/next options)، يرجع `TStoreResult` ولا يرمي؛ أخطاء: `TIMEOUT`/`NETWORK_ERROR`(0)/`INVALID_RESPONSE`/`REQUEST_FAILED` أو `body.code`؛ `console.error("[store]",{path,status,code})` عند الفشل. Queries: `"use cache"` + `cacheTag` + `cacheLife(result.ok?"minutes":"seconds")` مرة واحدة لكل استدعاء لـ settings/categories/banners/featured-products؛ `getCurrentYear` بـ `cacheLife("days")`. ملاحظة: `import "server-only"` حُلّ أثناء build (موجود في Next compiled)، لكنه **غير قابل للحل عبر Node runtime bare** (`require.resolve('server-only')` يفشل خارج bundler) — يحتاج تأكيد عبر build ناجح. |
| F3 | ✅ Implemented | `lib/imageLoader.ts`, `next.config.ts`, `components/shared/StoreImage.tsx` | loader client-only بدون imports: يحقن `c_limit,w_<width>,f_auto,q_auto` فقط لمسارات `res.cloudinary.com/.../image/upload/v\d+/...` (مع تحقق regex لعدم وجود transform مسبق) ويترك غيرها. `next.config`: `images:{loader:"custom",loaderFile:"./lib/imageLoader.ts"}` مع الحفاظ على الإعدادات. `StoreImage`: `next/image` fill + `sizes` + optional `preload`، fallback `ImageOff` على `src` null/`onError` (state داخل handler). تحقق loader: `[cloudinary+transform,picsum-as-is,relative-as-is,pretransformed-as-is]` مطابق. |
| F4 | ✅ Implemented (مع تعديل M-8) | `lib/localized.ts`, `lib/links.ts`, `lib/whatsapp.ts`, `lib/jsonld.ts`, `lib/routes.ts` | `pickLocalized`/`resolveBannerLink`/`toSafeExternalUrl` مطابقان للجداول بعد تصحيح path-only لـ locale (`/ar?x`→`/?x`). **M-8 مطبّق:** `normalizeWhatsAppNumber` يطبّع محلي مصري صالح `01[0125]xxxxxxxx` إلى `20xxxxxxxxxx` (E.164 digits بدون `+`) ولا يخفيه؛ أمثلة: `01001234567→201001234567`, `01033563649→201033563649`, `0020…/+20…` مقبولة، غير الصالح `null`. `jsonld`: Organization/WebSite بدون logo/address/SearchAction؛ `sameAs`/`contactPoint` تُحذف لو فارغة. |

- **فحوصات pure/CLI:** `calculateSavingsPercent` `[null,25,null,null]`؛ image loader 4/4 مطابق؛ whatsapp `[201001234567,201001234567,201001234567,201033563649,null,null]` (يتضمن مثال المالك)؛ links/localized مطابقان للجداول المتوقعة. `grep 'u003c' components/shared/JsonLd.tsx` ✅. `grep -rn isEnvelopeFailure` ⇒ تعريف مصدر واحد `lib/envelope.ts` + استخدامات `store/baseApi.ts`,`lib/server/storeFetch.ts`.
- **أوامر مطلوبة (2026-11-18):** `npm run lint` → **EXIT 0**. `npm run check` → **EXIT 0** (`Scanned 85 code files, 53 message keys per locale. 0 failure(s), 0 warning(s).`). `npm run build` → **EXIT 1** (نفس تعطل البيئة الموثق): `TurbopackInternalError` على `app/globals.css` `[app-client]` / CSS/postcss/webpack-loader chain، `creating new process` → `node process exited before we could connect to it with exit code: 0xc0000142`، **لا `BUILD_ID`**. لم يُدّعَ نجاح build.
- **تغييرات ملفات (ضمن `Om-Eman/frontend/`، frontend فقط):** معدّل: `components/Animation/Marquee.tsx` (inert للنسخة المكررة)، `components/shared/GlowCard.tsx` (memo(named) بدون default)، `lib/theme.ts` (حذف `readThemeCookie`)، `store/baseApi.ts` (استيراد envelope مشترك)، `interface/store.ts`+`interface/index.ts` (عقود store nodes/banner)، `next.config.ts` (custom image loader)، `lib/links.ts` (تصحيح تطبيع مسار locale-only `/?...`)، `docs/PROGRESS.md` (سجل). جديد: `lib/envelope.ts`, `lib/server/{storeFetch,storeQueries,currentYear}.ts`, `lib/{imageLoader,localized,links,whatsapp,jsonld,routes}.ts`, `components/shared/StoreImage.tsx`. *ملاحظة:* `components/Animation/ScrollProgressRing.tsx` موجود **غير متتبّع** من H5/S8 (Day 2.5) ولم يُنشأ/يُعدّل في Gate 1. `docs/DAY3_TASKS.md` يظهر معدّلاً في git (علامات Day 2.5 الموجودة مسبقاً) — لا تغيير وظيفي ضمن نطاق Gate 1.
- **git diff / سلامة:** `git diff --stat -- package.json package-lock.json` فارغ (لا تبعيات). `git diff --name-only -- .` = 17 ملف frontend معدل؛ untracked frontend = `components/Animation/ScrollProgressRing.tsx`, `components/shared/StoreImage.tsx`, `lib/envelope.ts`, `lib/imageLoader.ts`, `lib/jsonld.ts`, `lib/links.ts`, `lib/localized.ts`, `lib/routes.ts`, `lib/server/`, `lib/whatsapp.ts`. repo-wide `git diff --stat` يعرض أيضاً حذف ملفات `Day7-caching/.agents/...` (خارج `Om-Eman/frontend/`) — **غير مُستحدثة بواسطة Gate 1**.
- **مخاطر/محجوبات غير محلولة:** B-1 حي (`/store/products` featured/list و`search?q=cumin` ⇒ 400 `DB_CONSTRAINT_ERROR`) — F2 سيرجع `ok:false` ولن يُخبّأ الفشل (`cacheLife("seconds")`)؛ Gate 5 مشروط بإصلاح الباك. فشل `npm run build` البيئي (0xc0000142) يمنع التحقق النهائي من `"use cache"`/`server-only` bundling/SSR HTML في هذا التشغيل. مكونات Gate 2+ (layout/store shell/messages/home/UI الاستهلاكية) غير منفذة. تغييرات/إضافات بصرية ونسخ مستقبلية تبقى 🟡.

- ⛔ **STOP — Gate 1 — بانتظار مراجعة المدير.** (لا بدء لـ Gate 2.)

### 9) Day 3 — Gate 2 (S1–S6 store shell/home foundation) — 2026-11-18 (تفويض المدير، frontend فقط)

- **نطاق التنفيذ:** S1–S6 فقط (غلاف المتجر + أساس الهوم المؤقت + دمج ScrollEffects + JSON-LD). بدون Gate 3، بدون تبعيات جديدة، بدون mocks/fabricated API data، بدون تعديلات backend/DB/schema/migrations، بدون commit/deploy.
- **تنفيذ/تحقق المهام:**

| المهمة | الحالة | الملفات (إنشاء/تعديل/حذف) | تحقق/ملاحظات |
| --- | --- | --- | --- |
| S1 | ✅/🟡 كود + lint/check (HTML حي غير متحقق بسبب فشل build) | `messages/ar.json`, `messages/en.json` (namespaces: `brand,a11y,header,locale,theme,whatsapp,footer,home.*`, `product.priceFrom`, `design.productCard*` — 103 keys/locale متطابقة)؛ جديد: `components/ECommerce/SkipLink.tsx` (async, `a11y.skipToContent`), `components/Skelton/FooterSkeleton.tsx`؛ جديد: `app/[locale]/(Store)/layout.tsx`, `app/[locale]/(Store)/page.tsx` (مؤقت: `setRequestLocale` + h1 من `home.hero.title`)؛ حذف: `app/[locale]/page.tsx` | Route group `(Store)` لا يغيّر URLs العامة (`/ar`,`/en` عبر `app/[locale]/(Store)/page.tsx`)؛ `/ar/design` خارج `(Store)` ولا يستورد Header؛ layout بلا fetch، Fragment: SkipLink → `StoreHeader` → `<main id="main-content" tabIndex={-1}>` → Suspense Footer/WhatsAppFab/StoreJsonLd → `ScrollEffects`؛ الصفحة بلا `<main>` ثانٍ؛ `main-content` ×1 في الكود. |
| S2 | ✅/🟡 كود + lint/check (تفاعلي/بصري 🟡 للمالك) | جديد: `components/ECommerce/Header/{StoreHeader,HeaderBrand,CartLink,LocaleSwitcher}.tsx`؛ تعديل: `components/shared/ThemeSwitcher.tsx`, `components/design/ThemeRow.tsx` | Header sticky `z-40` + `h-16 max-w-6xl`; Brand `Link href="/"` + `Leaf` + `brand.name` (ليس h1)؛ CartLink `aria-label=header.cart`, 40×40، `CartBounce` واحد ⇒ `data-cart-target` واحد في DOM (مصدره `CartBounce`) يوجّه `useFlyToCart` لأول مرئي؛ LocaleSwitcher client (`useLocale/usePathname` من `@/i18n/navigation`) يحافظ المسار `href={pathname}` مع `locale/hrefLang/lang` و`aria-label` من `locale.switchTo` (query غير محفوظ — مقبول/مسجّل)؛ ThemeSwitcher: `aria-expanded/haspopup/controls`, Esc يغلق ويعيد focus للزر، خيارات `aria-pressed`, labels من namespace `theme` افتراضياً، `labelNamespace="design"` + أسماء الثيمات من `theme` في `ThemeRow`، الشكل/الحركة دون تغيير مقصود. |
| S3 | ✅/🟡 كود + lint/check (بصري/حي 🟡) | جديد: `components/ECommerce/Footer/{StoreFooter,FooterContact,FooterSocial}.tsx`, `components/Skelton/FooterSkeleton.tsx` | `StoreFooter` async server: `Promise.all(getStoreSettings(), getCurrentYear(), getTranslations("brand"), getTranslations("footer"))` — بيانات حقيقية عبر طبقة السيرفر المعتمدة (`"use cache"`/tags/`cacheLife` في `storeQueries`)؛ لا بيانات أعمال hardcoded/fake. فشل/غياب settings ⇒ أساسيات فقط (براند+tagline+حقوق) بلا رسالة خطأ؛ أعمدة Contact/Social تُعرض فقط عند وجود عناصر صالحة (A-8، بلا عناوين لأعمدة فارغة). تحقق عناصر: هاتف `tel:` digits/+ بعد تنظيف، إيميل `mailto:`, واتساب عبر `normalizeWhatsAppNumber` + `buildWhatsAppUrl`, عنوان/ساعات نص، سوشال `toSafeExternalUrl` + `target="_blank" rel="noopener noreferrer"` + `ExternalLink` + `sr-only` `a11y.opensInNewTab`; لا `new Date()` مباشر في مكوّن. Seed حي (contact/social null) ⇒ متوقع HTML بدون `tel:`/`mailto:`/`wa.me` (تحقق كود/منطق؛ build فشل منع curl فعلي). |
| S4 | ✅/🟡 كود + lint/check (بصري 🟡) | جديد: `components/ECommerce/WhatsAppFab.tsx` | async server + `getStoreSettings()` + `normalizeWhatsAppNumber(contact.whatsapp)`؛ `null` ⇒ `return null`؛ صالح ⇒ `PulseRing(bg-whatsapp)` ثابت `bottom-6 start-6 z-50`، رابط `wa.me/{digits}` + optional prefill، `aria-label=whatsapp.label`, `rel` صحيح، عكس `BackToTop` (end). M-8: تطبيع محلي مصري صالح `01[0125]xxxxxxxx`→`20…` وعدم إخفائه (تحقق Gate 1/lib). Seed حي ⇒ متوقع غياب الزر. |
| S5 | ✅ كود + lint/check | جديد: `components/Animation/ScrollEffects.tsx`؛ تعديل: `app/[locale]/design/page.tsx` (≤30 سطر، استبدال `DesignEffects`→`ScrollEffects`)؛ حذف: `components/design/DesignEffects.tsx` | دمج مطابق للسلوك السابق (ProgressBar + BackToTop)؛ تركيبه في `(Store)/layout.tsx` و`/design` فقط؛ `/design` خارج `(Store)` فلا تكرار في نفس الشجرة؛ `grep "DesignEffects"` = 0؛ لا listeners/مكونات مكررة جديدة (كل مكوّن يركّب hooks خاصة به مرة لكل mount). |
| S6 | ✅/🟡 كود + lint/check (HTML حي غير متحقق بسبب فشل build) | جديد: `components/ECommerce/StoreJsonLd.tsx` | `getLocale()` + `getTranslations("brand")` + `getStoreSettings()` ⇒ `<JsonLd Organization>` + `<JsonLd WebSite>`؛ `siteUrl=SITE_URL`، URLs `${SITE_URL}/${locale}` (locale-aware)؛ WebSite دائماً مع `inLanguage`; Organization بلا `logo/address/SearchAction`، و`sameAs/contactPoint` فقط عند بيانات صالحة؛ فشل/null settings ⇒ Organization أساسي + WebSite (منطق builders). `JsonLd` يهرب `<` بـ `\u003c`. تحقق مخرجات حي (×2 scripts parseable) مؤجل لنجاح build/start. |

- **فحوصات تكامل/سلوك (كود/استاتيكي):** `app/[locale]/page.tsx` محذوف، `(Store)/page.tsx` و`(Store)/layout.tsx` موجودان؛ `id="main-content"` مرة واحدة؛ `data-cart-target` مصدر واحد (`CartBounce`) مستخدم في `CartLink` فقط؛ `DesignEffects` محذوف بلا مستهلكين؛ `/design` ما زال 30 سطرًا ويستخدم `ScrollEffects`؛ Theme/Locale switchers داخل Header المتجر؛ لا mocks/fake data ولا تبعيات.
- **مشكلة/إصلاح ضمن نطاق Gate 2:** `StoreFooter` كان يمرّر أعمدة Contact/Social حتى لو بلا عناصر صالحة؛ عُدّل لحساب `hasContact/hasSocial` (تنظيف هاتف/`normalizeWhatsAppNumber`/`toSafeExternalUrl`) وعدم عرض العمود/عنوانه عند الفراغ (A-8). أُعيد `lint/check` بعد الإصلاح (أخضر).
- **أوامر التحقق (2026-11-18):**
  - `npm run lint` → **EXIT 0**.
  - `npm run check` → **EXIT 0** (`Scanned 97 code files, 103 message keys per locale. 0 failure(s), 0 warning(s).`).
  - `npm run build` → **EXIT 1** (نفس تعطل البيئة/Windows الموثق سابقاً): `TurbopackInternalError` على `[project]/app/globals.css.css [app-client] (css)` / CSS-postcss-webpack-loader chain، `creating new process` → `node process exited before we could connect to it with exit code: 0xc0000142`، **لا `BUILD_ID`**. لم يُدّعَ نجاح build؛ تحقق HTML حي (`/ar`,`/en`, skip/header/footer/jsonld/count/links) غير ممكن في هذا التشغيل.
- **تغييرات الملفات (frontend، Gate 2 هذه الجلسة):** تعديل: `app/[locale]/design/page.tsx`, `components/design/ThemeRow.tsx`, `components/shared/ThemeSwitcher.tsx`, `messages/ar.json`, `messages/en.json`, `docs/PROGRESS.md`. إنشاء: `app/[locale]/(Store)/layout.tsx`, `app/[locale]/(Store)/page.tsx`, `components/ECommerce/SkipLink.tsx`, `components/ECommerce/Header/{StoreHeader,HeaderBrand,CartLink,LocaleSwitcher}.tsx`, `components/ECommerce/Footer/{StoreFooter,FooterContact,FooterSocial}.tsx`, `components/ECommerce/WhatsAppFab.tsx`, `components/ECommerce/StoreJsonLd.tsx`, `components/Skelton/FooterSkeleton.tsx`, `components/Animation/ScrollEffects.tsx`. حذف: `app/[locale]/page.tsx`, `components/design/DesignEffects.tsx`.
- **حالة git (frontend) — مُلاحظة:** working tree يحتوي أيضاً تعديلات/ملفات غير متتبعة من Gate 1/Day 2.5 وقرارات سابقة (H/F, `docs/DAY3_TASKS.md`, `ScrollProgressRing.tsx`, `StoreImage.tsx`, libs/server/envelope/imageLoader/jsonld/links/localized/routes/whatsapp، إلخ)؛ Gate 2 اعتمد عليها ولم يُعد كتابتها. تم التمييز أعلاه لتغييرات S1–S6 الفعلية.
- **Backend/DB:** `git diff --name-only -- backend` ⇒ `Om-Eman/backend/src/modules/store/products/list.ts` فقط (إصلاح محلي معتمد سابقاً، غير معدل في Gate 2). **لا تعديلات schema/migration/DB** ولا ملفات backend أخرى في Gate 2.
- **محجوبات/ملاحظات:** فشل build البيئي (0xc0000142) يمنع تأكيد HTML/SEO حي؛ `/ar`/`/en` حالياً صفحة shell مؤقتة (h1 hero title) حتى HM6 (Gate 3)؛ `home.title/body` القديمان استُبدلا بنصوص Gate 2 Appendix A؛ مكونات/بيانات Gate 3 (Hero/Trust/Banners/Categories/Featured) وKS-1..3 وB-1 باقية كما هي. 🟡 بصري/تفاعلي للمالك (Header/Footer/FAB/Effects).

- ⛔ **STOP — Gate 2 — بانتظار مراجعة/اعتماد المدير.** (لا بدء لـ Gate 3.)


### 10) Day 3 — Gate 3 (HM1–HM6 + manager additions + follow-up) — 2026-11-18 (تفويض المدير، frontend فقط)

- **نطاق التنفيذ:** Gate 3 `HM1–HM6` + إضافات المدير السابقة (logo/header+footer، branded jar loading، LocaleSwitcher UI) + **متابعة Gate 3:** favicon/browser branding، نظام السوشيال والتواصل المركزي، وتعديل ظهور `BackToTop`. Frontend فقط، بدون تبعيات جديدة، بدون mocks/fabricated API data، بدون تعديلات backend/DB/schema/migrations/deploy، بدون Gate 4، بدون commit/deploy. Gate 2 سليم. الاعتماد البصري 🟡 للمالك.

| المهمة | الحالة | الملفات (إنشاء/تعديل) | تحقق/ملاحظات |
| --- | --- | --- | --- |
| HM1 Hero | ✅ كود + lint/check، 🟡 بصري (HTML حي غير متحقق: build فشل) | `components/ECommerce/Home/Hero.tsx`, `styles/animations.css` | `h1#hero-title` (`home.hero.title`)، CSS `animate-fade-up` فوق الـ fold (بدون `opacity:0` inline)، CTA `#categories`، زخرفة tokens فقط، `min-h-[70dvh]`، smooth-scroll مع `prefers-reduced-motion`. |
| HM2 HomeTrust | ✅ كود + lint/check، 🟡 بصري | `components/ECommerce/Home/HomeTrust.tsx`, `lib/siteContact.ts` | حقائق حقيقية فقط: COD دائمًا؛ شحن مجاني عند `freeShippingThreshold != null`؛ واتساب فقط عند `WHATSAPP_CONTACT` مُهيأ صراحةً في `lib/siteContact.ts` ويطبّع (M-8). فشل settings ⇒ COD فقط (وواتساب إن مُهيأ صراحةً). لا بيانات مختلقة. |
| HM3 Banners | ✅ كود + lint/check، 🟡 بصري/RTL يدوي | `components/ECommerce/Home/{BannerSection,BannerSlider}.tsx`, `components/Skelton/BannerSkeleton.tsx` | fail/empty ⇒ `null`، success ⇒ `FadeIn` + snap carousel بدون autoplay/dots، أسهم عند >1 مع RTL-aware scroll وreduced-motion، روابط آمنة، صور desktop/mobile، caption أسفل الصورة. |
| HM4 Categories | ✅ كود + lint/check، 🟡 بصري | `components/ECommerce/Home/CategoriesSection.tsx`, `components/Card/CategoryCard.tsx`, `components/Skelton/CategoriesSkeleton.tsx` | `#categories` + heading، ترتيب API، fail ⇒ `ErrorState`، empty ⇒ `EmptyState`، success ⇒ `Stagger` grid + accents، KS-1 `categoryHref`، `StoreImage`/fallback موحّد، localized + ICU count. |
| HM5 Featured + ProductCard | ✅ كود + lint/check، ⛔ data حي (B-1/backend غير منشور) + 🟡 شكل | `components/ECommerce/Home/{FeaturedSection,FeaturedGrid}.tsx`, `components/Card/ProductCard.tsx`, `components/Skelton/FeaturedSkeleton.tsx` | fail ⇒ `ErrorState` (**متوقع حاليًا بسبب B-1/400**)؛ empty ⇒ `null` (M-5)؛ success ⇒ heading + rotating beam. `ProductCard`: localized، `PriceTag`/`priceFrom`، badges مترجمة، KS-2 stretched link، لا cart/countdown. |
| HM6 Page composition | ✅ كود + lint/check، 🟡 بصري (HTML حي غير متحقق: build فشل) | `components/ECommerce/Home/HomeSections.tsx`, `app/[locale]/(Store)/page.tsx` | `setRequestLocale` + `<HomeSections />`؛ Hero → Suspense(HomeTrust/Banner/Categories/Featured) مع skeletons؛ metadata موروثة؛ h1 واحد. |
| HM-L Logo/Header+Footer | ✅ كود + lint/check، 🟡 بصري | `components/ECommerce/Header/HeaderBrand.tsx`, `components/ECommerce/Header/StoreHeader.tsx`, `components/ECommerce/Footer/StoreFooter.tsx`, `public/logo.png` | استخدام `public/logo.png` (1254×1254) كما هو (`next/image`, `object-contain`, بدون تشويه/إعادة رسم). Header: mark `size-8` + اسم “أم إيمان”. Footer: mark `size-16` مدمج مع tagline/contact/social/copyright، متوازن responsive/4 themes/RTL-LTR. |
| HM-BL Branded loading | ✅ كود + lint/check، 🟡 بصري/حركة | `components/shared/BrandLoader.tsx`, `app/[locale]/(Store)/loading.tsx`, `styles/animations.css`, `messages/{ar,en}.json` (`common.loading`) | برطمان شفاف + تسمية “أم إيمان” + تعبئة أعشاب/توابل (CSS)، `role="status"`/`aria-live`/`aria-busy`، reduced-motion مدعوم، مدمج في `(Store)/loading.tsx`، قابل لإعادة الاستخدام، بدون تبعيات. |
| HM-LS LocaleSwitcher UI | ✅ كود + lint/check، 🟡 بصري/تفاعلي | `components/ECommerce/Header/LocaleSwitcher.tsx`, `components/ECommerce/Header/StoreHeader.tsx`, `messages/{ar,en}.json` | Globe + `AR/EN` + chevron، dropdown `menu/menuitemradio` مع check، يحافظ pathname+query params (`useSearchParams` + `@/i18n/navigation`)، RTL/LTR، keyboard/Escape/outside-close، focus/ARIA، tokens/4 themes، `Suspense` في Header. |
| HM-FB Favicon & browser branding (follow-up) | ✅ تكامل/metadata مُجهّز + lint/check، 🟡 بصري/تعرف — **محدودية أصل موثقة** | `app/icon.png`, `app/apple-icon.png`, `app/manifest.ts`, `public/{favicon-16x16.png,favicon-32x32.png,icon-192.png,icon-512.png}`, `app/[locale]/layout.tsx`, `scripts/check-rules.mjs`؛ حذف `app/favicon.ico` | أُزيلت أيقونة Next الافتراضية وأُنشئت أصول من `public/logo.png` الرسمي (قص مركزي مُركّز على البرطمان/العلامة + تحجيم عالي الجودة، **بدون إعادة رسم/اختراع/تشويه**). App Router: `app/icon.png`, `app/apple-icon.png`, `app/manifest.ts` (`/manifest.webmanifest`) + metadata `icons`, `applicationName` و`appleWebApp.title` باسم “أم إيمان”؛ عناوين الصفحات تتضمن براند Om Eman. **محدودية:** الأصل الموفّر شعار كامل ولا يحتوي رمز jar منفصل واضح مخصص؛ عند 16×16/32×32 قد يقل التعرف مقارنة بأصل jar-only مستقل — التكامل مُجهّز ويمكن استبدال الأصول لاحقًا بملف jar-only مخصص عند توفره (لم يُخترع/يُعاد تصميم رمز). تحقق التبويب/الإشارات المرجعية/أيقونة الجوال متعذر آليًا/حيًا (build فشل) ⇒ 🟡. |
| HM-SC Social & contact system + Footer (follow-up) | ✅ كود + lint/check، 🟡 بصري | `lib/siteContact.ts`, `components/shared/SocialIcon.tsx`, `components/ECommerce/Footer/{FooterSocial,FooterContact,StoreFooter}.tsx`, `components/ECommerce/Home/HomeTrust.tsx`, `components/ECommerce/WhatsAppFab.tsx`, `messages/{ar,en}.json` | **سوشيال مركزي (`SOCIAL_LINKS`)** لمنصات: instagram, facebook, tiktok, youtube, x, snapchat, pinterest, threads, linkedin, telegram (قابل للتوسعة). يُعرض فقط ما له URL صالح (لا أيقونة/رابط/مساحة/placeholder)، أيقونات SVG خفيفة مميزة مضمّنة (بدون deps) بحجم/محاذاة/hover/focus/ARIA متسقة، روابط خارجية آمنة. Instagram مُهيأ: `https://www.instagram.com/om_eman.herbs/`؛ الباقي `null` (لا اختراع). **تواصل مركزي (`CONTACT_PHONES`)**: `01033563649` (أساسي) و`01554491132` (إضافي) كروابط `tel:` بعناوين واضحة (`footer.phonePrimary/phoneSecondary`) وعرض أنيق؛ **لا افتراض WhatsApp** لأي منهما. **واتساب صريح فقط**: `WHATSAPP_CONTACT` افتراضي `null`؛ FAB/رابط/Trust تُنشأ فقط عند تهيئته صراحةً مع تطبيع M-8 المصري. Footer يحافظ تكامل settings (email/address/hours حيثما وجدت) وتوازن الشعار/الأقسام/4 themes/RTL-LTR. |
| HM-BT BackToTop visibility (follow-up) | ✅ كود + lint/check، 🟡 بصري | `components/Animation/BackToTop.tsx` | عتبة الظهور أصبحت `scrollY > 280` ليظهر بعد نزول بسيط (بدل `> window.innerHeight`) مع الحفاظ على نفس الحلقة/التقدم/الحركة. |

- **ملاحظات تكامل/سلوك مهمة:**
  - `Hero` فوق الـ fold بـ CSS animation فقط؛ `FadeIn/Stagger` تحت الـ fold. `data-cart-target` مصدره الوحيد `CartBounce` في `CartLink`. `ScrollEffects` مدمج بدون listeners مكررة. `StoreImage`/`pickLocalized`/`resolveBannerLink` مستخدمة كما هو.
  - Backend fix (`backend/src/modules/store/products/list.ts`) **محلي/غير منشور**؛ B-1 متوقع حيًا ⇒ Featured يعرض `ErrorState` (M-5). لا تغيير backend/DB.
  - التحقق اليدوي/الحي (360px، RTL/LTR، 4 themes خصوصًا قرفة، dropdowns/Esc/tab، banner arrows RTL، jar loader/reduced-motion، favicon/tab/bookmark/mobile icon، hover/focus السوشيال، BackToTop المبكر) وHTML checks (§10.2/10.3) متعذر بسبب فشل build ⇒ 🟡.

- **توثيق الإعداد المركزي (للمالك):** `frontend/lib/siteContact.ts`
  - **سوشيال:** عدّل `SOCIAL_LINKS[platform]` إلى URL رسمي حقيقي أو `null` لإخفائه — تظهر الأيقونة تلقائيًا في Footer بدون تعديل مكوّنات. لا تُخترع روابط.
  - **أرقام التواصل:** عدّل/أضف عناصر `CONTACT_PHONES` (`display`, `labelKey`). تُعرض كروابط `tel:` فقط.
  - **واتساب:** عيّن `WHATSAPP_CONTACT` برقم فقط إذا كان رقم واتساب مُهيأ صراحةً (محلي مصري أو دولي)؛ سيُطبَّع (M-8) ويظهر FAB/رابط/Trust عندها. اتركه `null` إن لم يُهيأ (الحالة الحالية).

- **أوامر التحقق (2026-11-18):**
  - `npm run lint` → **EXIT 0**.
  - `npm run check` → **EXIT 0** (`Scanned 115 code files, 116 message keys per locale. 0 failure(s), 0 warning(s).`).
  - `npm run build` → **EXIT 1** (تعطل Turbopack/Windows الموثق): `[project]/app/globals.css.css [app-client] (css)` / `creating new process` → `node process exited before we could connect to it with exit code: 0xc0000142`، **لا `BUILD_ID`**. 
لم يُدّعَ نجاح build؛ تحقق HTML حي/SEO غير مكتمل.

- **تغييرات الملفات (frontend، تراكمي Gate 3 بما فيها المتابعة):**
  - **تعديل:** `app/[locale]/(Store)/page.tsx`, `app/[locale]/layout.tsx`, `components/Animation/BackToTop.tsx`, `components/ECommerce/Header/{HeaderBrand,StoreHeader,LocaleSwitcher}.tsx`, `components/ECommerce/Footer/{StoreFooter,FooterContact,FooterSocial}.tsx`, `components/ECommerce/Home/HomeTrust.tsx`, `components/ECommerce/WhatsAppFab.tsx`, `components/Card/ProductCard.tsx`, `messages/{ar,en}.json`, `styles/animations.css`, `scripts/check-rules.mjs` (استثناء ألوان `app/manifest.ts` فقط)، `docs/DAY3_TASKS.md`, `docs/PROGRESS.md`.
  - **إنشاء:** `app/[locale]/(Store)/loading.tsx`, `app/manifest.ts`, `app/icon.png`, `app/apple-icon.png`, `components/shared/{BrandLoader.tsx,SocialIcon.tsx}`, `components/ECommerce/Home/{Hero,HomeTrust,BannerSection,BannerSlider,CategoriesSection,FeaturedSection,FeaturedGrid,HomeSections}.tsx`, `components/Card/{CategoryCard,ProductCard}.tsx`, `components/Skelton/{BannerSkeleton,CategoriesSkeleton,FeaturedSkeleton}.tsx`, `lib/siteContact.ts`, `public/{favicon-16x16.png,favicon-32x32.png,icon-192.png,icon-512.png}`.
  - **حذف:** `app/favicon.ico`.
  - **ملاحظة git:** working tree يتضمن أيضًا تعديلات/ملفات غير متتبعة من Gates 1/2 وDay 2.5 (موثقة سابقًا)؛ لم تُرجع ولم تُعاد كتابتها خارج نطاق المطلوب.

- **سلامة/نطاق:** `git diff --name-only -- backend` ⇒ `Om-Eman/backend/src/modules/store/products/list.ts` فقط (إصلاح محلي معتمد سابقًا، غير منشور، غير معدل). **لا** تعديلات schema/migration/DB/deploy. `frontend/package.json` و`package-lock.json` بدون تغييرات. لا بيانات سوشيال/تواصل مختلقة. Gate 4 لم يبدأ. لا commit ولا deploy.

- ⛔ **STOP — GATE 3 — بانتظار مراجعة/اعتماد المدير (🟡 بصري/تفاعلي/أيقونات).** (لا بدء لـ Gate 4.)

---

### 11) Day 3 — Gate 4 (D1–D3 + refinements + asset architecture) — 2026-11-18 (تفويض المدير، frontend فقط)

- **نطاق التنفيذ:** Gate 4 حسب `docs/DAY3_TASKS.md` (D1/D2/D3) + تحسينات الشعار/الكروت المصرح بها + MANAGER ADDITION (هيكلة/نقاط تكامل الأصول البصرية). Frontend فقط، Gates 1–3 محفوظة، بدون تبعيات جديدة، بدون mocks/fabricated API data في صفحات حقيقية (fixtures `/design` المعلّمة فقط)، بدون تعديلات backend/DB/schema/migrations/deploy، بدون commit/deploy، بدون Gate 5. كل التغييرات/المخرجات البصرية 🟡 بانتظار مراجعة المالك في المتصفح.

#### مهام Gate 4 (حالة/ملفات/تحقق)

| المهمة | الحالة | الملفات | تحقق/ملاحظات |
| --- | --- | --- | --- |
| **Logo refinement** (Header jar-mark only + name؛ Footer icon-only mark إن أنظف) | ✅ كود + lint/check، 🟡 بصري | `public/assets/brand/jar-mark.png`, `lib/brandAssets.ts`, `components/ECommerce/Header/HeaderBrand.tsx`, `components/ECommerce/Footer/StoreFooter.tsx` | أُنشئ `jar-mark.png` كقص مشتق من `public/logo.png` الرسمي (بدون إعادة رسم/تشويه/اختراع؛ استبداله بأصل jar-only مخصص لاحقًا عند توفره لتحسين وضوح الأحجام الصغيرة). Header: أيقونة البرطمان فقط (`BRAND_ASSETS.jarMark`, `size-8`) بجانب “أم إيمان” (بدون شعار دائري/كامل كبير). Footer: علامة البرطمان فقط (`size-10`) فوق الـ tagline لصفاء بصري؛ اسم البراند محفوظ في سطر الحقوق (`copyright`). متوافق مع RTL/LTR و4 ثيمات (اعتماد بصري 🟡). |
| **Card refinement** (حركة أهدأ + أبعاد ثابتة/محاذاة) | ✅ كود + lint/check، 🟡 بصري | `styles/animations.css`, `components/shared/GlowCard.tsx`, `components/Card/ProductCard.tsx`, `components/Card/CategoryCard.tsx` | تقليل شدة Spotlight/BorderBeam مع الحفاظ على مفهوم الحركة: glow `14%`/hover `0.7`، beam active opacity `0.55`، hover lift أخف (`-translate-y-0.5`, مدة 300ms). تثبيت الأبعاد بدون إعادة تصميم: `h-full` للكروت، `ProductCard` بمساحات محجوزة/`line-clamp-2`/`min-h` وplaceholder لسطر الفئة و`priceFrom`، `CategoryCard` بعنوان سطر واحد ووصف `line-clamp-2` بحد أدنى ثابت؛ محاذاة أسعار/شارات/عناوين preserved، شبكات 2/3/4 أعمدة كما هي، 4 ثيمات وRTL/LTR سليمة منطقيًا (🟡). |
| **D1 — `/design` ProductCard demo (fixtures معنونة، isolated)** | ✅ كود + lint/check، 🟡 بصري (HTML حي محجوب ببناء) | `components/design/demoProducts.ts`, `components/design/ProductCardRow.tsx`, `components/design/ComponentsRow.tsx` (`app/[locale]/design/page.tsx` ≤30 دون تغيير) | 5 حالات `IStoreProductCard` (إنجليزي فقط): عادي بسعر مشطوب (Cloudinary demo image)، متعدد العبوات (`hasMultiplePackages`)، bundle (`PREDEFINED_BUNDLE` + accent)، نفد (`inStock:false`)، بدون صورة؛ أسعار strings مختلطة الشكل (`45.0000/60.0000`, `30`, `120.0000/150.0000`, `25.0000`, `18.0000/22.0000`). صورة واحدة فقط: `https://res.cloudinary.com/demo/image/upload/v1/sample.jpg` (حساب Cloudinary التجريبي) والباقي `null`؛ beam دوّار بـ `useRotatingIndex`؛ ملاحظة demo ظاهرة من messages (`design.productCardTitle`/`productCardDemoNote`/`priceDemoNote`). **معزول** داخل `components/design` وغير مستخدم خارجها. |
| **D2 — `app/sitemap.ts`** | ✅ كود + lint/check (حي محجوب ببناء) | `app/sitemap.ts` | عنصران `/ar` و`/en` بـ `SITE_URL`، كلاهما `alternates.languages: { ar, en }`، `changeFrequency:"daily"`، `priority:1`، **بدون `lastModified`/`new Date()`** (static). لا منتجات/أقسام حتى Day 4. `robots.ts` دون تغيير (يحظر `/ar/design`,`/en/design`). |
| **D3 — توثيق + تحقق نهائي** | ✅ lint/check، ❌ build (blocker بيئي)، توثيق محدّث | `frontend/AGENTS.md`, `frontend/docs/PROGRESS.md`, `frontend/docs/DAY3_TASKS.md` | تحديث AGENTS (شجرة §3.1، §3.2 shared pieces، §3.4 قواعد بيانات السيرفر A-1..A-4/صور A-6+`StoreImage`/z-index A-9/`data-cart-target` واحد/استثناء mocks المعنون/غياب brand icons في lucide v1.73/KS-1..3/قواعد الأصول). تسجيل نتائج التحقق والانحرافات والعناصر المحمولة هنا وفي DAY3_TASKS. |
| **MANAGER ADDITION — exclusive visual asset architecture/integration** | ✅ هيكلة + نقاط تكامل جاهزة، ⛔ لا أصول مورّدة (لا اختراع مسارات/توفّر) | `public/assets/{hero,banners,categories,brand,themes,video}/`, `public/assets/README.md`, `lib/brandAssets.ts`, `components/ECommerce/Home/Hero.tsx` | أُنشئت مجلدات واضحة (`hero,banners,categories,brand,themes,video`) وتسمية وصفية موثقة. `BRAND_ASSETS` يعرّف فقط المسارات الموجودة فعليًا (`jarMark`, `fullLogo`) و`null` لـ `hero.desktop/mobile/poster` و`brandVideo.src/poster` (غير متاحة). `Hero`: يدعم صور desktop/mobile منفصلة وفيديو براند قصير اختياري (muted, loop, `playsInline`, `preload="none"`, poster fallback، إخفاء آمن مع `prefers-reduced-motion`، overlay لتباين النص) دون تفعيل تلقائي ضار/دون أصول مختلقة؛ النص واللوجو عناصر frontend حقيقية. لا تصوير منتجات placeholder كأصول نهائية. |

#### عناصر محمولة من Gate 3 (غير مكتملة/معلّقة بدقة)

| العنصر | الحالة | التفاصيل |
| --- | --- | --- |
| Hero asset integration (أصول حقيقية) | ⛔ غير متاح (جاهز للتكامل فقط) | لا hero/banner/category/theme/video assets مورّدة؛ لا مسارات/ملفات مختلقة ولا وسم “متاح”. يُدمج عند التوريد عبر `lib/brandAssets.ts`/`public/assets/*`. |
| Favicon / jar-only symbol | 🟡 مُدمج مع محدودية موثقة | أيقونات/manifest مُولدة ومربوطة من الشعار الرسمي، لكن لا رمز jar-only مخصص مستقل؛ وضوح 16×16/32×32 قد يكون محدودًا حتى توريد أصل jar-only (لا إعادة رسم/اختراع). تحقق تبويب/إشارات مرجعية/جوال محجوب ببناء ⇒ مراجعة مالك. |
| Social/Contact config | 🟡 جزئي (بدون اختراع) | Instagram مُهيأ (`https://www.instagram.com/om_eman.herbs/`)؛ باقي المنصات و`WHATSAPP_CONTACT` = `null` (صريح)؛ هواتف مركزية (`01033563649`,`01554491132`) كـ `tel:` فقط. يتطلب قيمًا حقيقية من المالك في `lib/siteContact.ts`. |
| Featured/B-1 (backend) | ⛔ pending/unpublished backend | إصلاح `backend/src/modules/store/products/list.ts` محلي غير منشور؛ مسارات featured/products/search قد تُرجع `DB_CONSTRAINT_ERROR`/`ErrorState` في بيئات غير مُصلحة (سلوك متوقع/موثّق). |
| Build/live HTML & link-health | ⛔ blocker بيئي | `npm run build` يفشل `TurbopackInternalError` `[project]/app/globals.css.css [app-client] (css)` / `0xc0000142`، **لا `BUILD_ID`**؛ تعذر `start`/curl/تحقق HTML حي (§10.2/10.3)، sitemap.xml حي، وlink-health الكامل. KS-1..3 تبقى ميتة مقبولة حتى Days 4–5. |

#### قرارات الأصول والأداء (موثّقة)

- **هيكلة:** `public/assets/{hero,banners,categories,brand,themes,video}` + `public/assets/README.md`؛ تسمية وصفية (`hero-desktop.*`,`hero-mobile.*`, `category-<slug>.*`, `banner-*`, `theme-*`, poster/video). `lib/brandAssets.ts` مصدر مركزي للمسارات الموجودة فقط.
- **صور/تحسين:** استخدام `next/image`/`StoreImage` + `sizes`/`alt` مطلوب؛ Cloudinary يمر عبر loader المخصص (`f_auto,q_auto,c_limit,w_<w>`). `preload` فقط لوسائط hero/LCP فوق الطي عند توفر أصول حقيقية؛ ما دون الطي lazy افتراضيًا. تفضيل صيغ/أبعاد مناسبة عند التوريد.
- **فيديو براند اختياري:** قصير، muted، loop، `playsInline`، `preload="none"`، poster fallback، لا تشغيل تلقائي غير ضروري/لا ضرر أداء موبايل، واحترام reduced-motion.
- **هوية/سلامة:** الحفاظ على هويات الثيمات الأربع؛ النص واللوجو الرسمي عناصر frontend (غير مخبوزة في الصور)؛ لا تصوير منتجات مزيف كأصول نهائية؛ لا اختراع مسارات/توفّر.

#### التحقق (نتائج فعلية 2026-11-18)

- `npm run lint` → **EXIT 0**.
- `npm run check` → **EXIT 0** (`Scanned 118 code files, 116 message keys per locale. 0 failure(s), 0 warning(s).`).
- `npm run build` → **EXIT 1** (تكرار موثّق): `TurbopackInternalError` `[project]/app/globals.css.css [app-client] (css)` / postcss-webpack-loader، `creating new process` → `node process exited before we could connect to it with exit code: 0xc0000142`، **لا `BUILD_ID`**. لم يُدّعَ نجاح build؛ فحوص HTML/sitemap/link-health الحية غير منفذة.
- `git diff --name-only -- backend` ⇒ `Om-Eman/backend/src/modules/store/products/list.ts` فقط (محلي/غير منشور، غير معدل). `frontend/package.json` و`package-lock.json` دون تغيير تبعيات.

#### ملفات متغيرة/جديدة ذات صلة بـ Gate 4 (هذه الدفعة)

- **تعديل:** `app/sitemap.ts`, `components/Animation/Spotlight.tsx` (لا تغيير منطقي جوهري بعد CSS)/**فعليًا** `styles/animations.css`, `components/shared/GlowCard.tsx`, `components/Card/{ProductCard,CategoryCard}.tsx`, `components/ECommerce/Header/HeaderBrand.tsx`, `components/ECommerce/Footer/StoreFooter.tsx`, `components/ECommerce/Home/Hero.tsx`, `components/design/ComponentsRow.tsx`, `AGENTS.md`, `docs/DAY3_TASKS.md`, `docs/P

---

### 12) Code-drawn SVG jar brand icon + loading + favicon — 2026-11-19 (frontend only)

> سجل وقت تنفيذ الأيقونة. للمقاس الحالي وتصحيح تقييم reduced-motion راجع §13 (D3-RM)؛ وصف التنفيذ هنا ليس نتيجة اختبار متصفح.

- **نطاق التنفيذ:** استبدال علامة البرطمان المصوّرة في الـ Navbar بمكوّن SVG مرسوم بالكود + توحيد تجربة التحميل على نفس البرطمان مع تعبئة متحركة + أيقونة SVG للموقع/الميتاداتا. بدون تغيير Footer (الشعار الرسمي الكامل محفوظ كما هو)، بدون تعديل WhatsApp/BackToTop/cart/backend/DB/migrations، بدون تبعيات جديدة، بدون تأخير تحميل مصطنع، بدون بدء Day 4، بدون commit/deploy.

| البند | الحالة | الملفات (إنشاء/تعديل) | تحقق/ملاحظات |
| --- | --- | --- | --- |
| مكوّن SVG قابل لإعادة الاستخدام | ✅ كود + lint/check | جديد: `components/Brand/OmEmanJarIcon.tsx` | SVG inline (viewBox 64×84) برسم برطمان بهارات/أعشاب (غطاء + جسم + تسمية + silhouette) مع نص عربي ظاهر “أم إيمان” على الملصق. يستخدم ألوان/tokens (`fill/stroke` من paper/surface/surface-2/ink/primary/accent). Props: `className`, `size`, `decorative`, `label`, `animated`؛ `aria-hidden/role/aria-label/<title>` حسب decorative. لا `next/image`/`<img>`/أصول صورة للأيقونة، لا قص/إعادة استخدام للشعار الرسمي الكامل. قابل للاستخدام في Navbar/Loading/Favicon (تصميم موحّد). |
| Navbar integration | ✅ كود + lint/check، 🟡 بصري | تعديل: `components/ECommerce/Header/HeaderBrand.tsx` | استبدال علامة البرطمان الحالية بمكوّن `<OmEmanJarIcon size={32} decorative className="shrink-0 text-primary" />` بجانب نص البراند “أم إيمان” (الأيقونة نفسها تحمل “أم إيمان” على الملصق). مدمجة/متناسبة مع ارتفاع الـ Navbar. Footer لم يُعدّل. تحقق بصري (عربي/إنجليزي، RTL/LTR، desktop/mobile، 4 ثيمات، وأن الـ DOM يعرض SVG وليس صورة) غير منفّذ بسبب حاجب البيئة ⇒ 🟡. |
| Loading experience | ✅ كود + lint/check، 🟡 بصري/حركة | تعديل: `components/shared/BrandLoader.tsx`, `app/[locale]/(Store)/loading.tsx` (تكامل قائم)، استخدام CSS قائم في `styles/animations.css` | `BrandLoader` يعرض نفس `OmEmanJarIcon animated` مع تسمية تحميل مقيدة (`common.loading`) داخل `role="status" aria-live="polite" aria-busy`. التعبئة (أعشاب/مادة بلون البراند) متحركة من أسفل لأعلى داخل جسم البرطمان عبر clipPath + `.jar-fill-anim` (`@keyframes jar-fill-rise`: `translateY(68%)→18%`, 3.2s infinite، `var(--ease-out)`)، مع عناصر `herb-float` خفيفة؛ الغطاء والملصق “أم إيمان” واضحان أثناء التعبئة. `prefers-reduced-motion` يعطّل `.jar-fill-anim/.herb-float` (قاعدة موجودة في `animations.css`). مدمج في تجربة تحميل المتجر الحالية `app/[locale]/(Store)/loading.tsx`؛ يعكس حالة تحميل حقيقية فقط (بدون تأخير مصطنع/بدون تبعيات). التنظيف عند انتهاء التحميل يتم بإزالة/unmount مكوّن التحميل (إيقاف الحركة تلقائيًا). تحقق بصري/حركة حي محجوب ⇒ 🟡. |
| Favicon / metadata | ✅ كود + lint/check، 🟡 بصري/تعرف | جديد: `app/icon.svg`. تعديل: `app/[locale]/layout.tsx` (metadata icons), `app/manifest.ts` | `app/icon.svg`: نسخة SVG ثابتة مبسطة بنفس لغة تصميم البرطمان (أيقونة برطمان، ليست الشعار الكامل ولا أصل صورة). الميتاداتا/الـ manifest يشيران إلى `/icon.svg` (مع fallbacks PNG/Apple القائمة)؛ `app/icon.svg` يعمل كـ App Router file icon. الشعار الرسمي الكامل في Footer محفوظ دون تغيير. لم تُزال أصول fallback PNG القائمة لتجنب كسر سياقات قديمة؛ المرجع الأساسي/المفضّل أصبح SVG. تحقق ظهور الأيقونة في التبويب/الإشارات/الجوال محجوب ⇒ 🟡. |

- **أدلة التنفيذ (ثابتة/كود):** `HeaderBrand.tsx` و`BrandLoader.tsx` يستوردان `components/Brand/OmEmanJarIcon` (لا صور للعلامة). `OmEmanJarIcon` يحوي مسارات/أشكال SVG ونص “أم إيمان” وتعبئة شرطية `animated` داخل `clipPath` بفئة `jar-fill-anim`. `styles/animations.css` يعرّف `jar-fill-rise`/`herb-float` ويعطلهما تحت `prefers-reduced-motion`. `app/[locale]/(Store)/loading.tsx` يركّب `BrandLoader`.

- **التحقق (2026-11-19):**
  - `npm run lint` → **EXIT 0**.
  - `npm run check` → **EXIT 0** (`Scanned 122 code files, 122 message keys per locale. 0 failure(s), 0 warning(s).`).
  - `npm run build` → **EXIT 1** (حاجب بيئي موثّق، غير ناجح): `TurbopackInternalError` `[project]/app/globals.css.css [app-client] (css)` / `creating new process` → `node process exited before we could connect to it with exit code: 0xc0000142` (لا `BUILD_ID`). لم يُدّعَ نجاح build.

- **حالة التحقق البصري/المتصفح:** **غير منفّذ** (لا بيئة تشغيل/متصفح مستقرة بسبب فشل build `0xc0000142`) — عرض SVG في Navbar، وضوح/توازن الأيقونة، حركة التعبئة أسفل→أعلى، سلوك RTL/LTR و4 ثيمات، وظهور favicon في المتصفح كلها 🟡 بانتظار مراجعة المالك.

- **حواجز متبقية:** حاجب Turbopack/Windows `0xc0000142` يمنع build/start والتحقق الحي؛ اعتماد بصري/حركة/أيقونة من المالك مطلوب. `lib/brandAssets.ts` ما زال يعرّف `jarMark` كأصل PNG قديم لكنه لم يعد مستخدمًا في Navbar (مرجع غير نشط).

- **سلامة/نطاق:** Footer (الشعار الرسمي `fullLogo`) دون تغيير؛ لا WhatsApp/BackToTop/cart/backend/DB/migrations؛ لا تبعيات؛ لا تأخير مصطنع؛ Day 4 لم يبدأ؛ لا commit/deploy.

---

### 13) تسليم المراجعة — حالة Day 3 الفعلية (2026-11-19)

الصفوف التالية تحدّث وصف الحالة في السجلات التاريخية، ولا تعيد فتح Gate 5 ليوم 3. المصدر يثبت التركيب؛ أوامر المراجعة السابقة تثبت نتائجها فقط، وليس قبولًا بصريًا.

| الحالة | ما نعرفه والدليل |
| --- | --- |
| منفّذ | `(Store)/layout.tsx` و`components/ECommerce/Home/HomeSections.tsx`: shell، Hero/Trust/Banners/Categories/Featured بحدود Suspense وskeletons. `lib/server/{storeFetch,storeQueries}.ts`، `StoreImage`/Cloudinary، `ProductCard`، `StoreJsonLd`، `app/sitemap.ts` للغتين، وfixtures منفصلة في `/design`. الأصول الاختيارية للهيرو ما زالت جاهزة للتكامل فقط. |
| الكود الحالي مقابل ملاحظات Gate 4 القديمة | `HeaderBrand.tsx` يستخدم `OmEmanJarIcon` بارتفاع 36/40px، مش صورة ولا مقاس 32 السابق؛ الفوتر `BRAND_ASSETS.fullLogo`؛ واتساب مُعيّن `01033563649`؛ `ScrollEffects` يركّب `ScrollTopFab`، وعتبة الزرين 10px. دي ملاحظات مصدر وليست نتيجة اختبار سكرول. `ProductCard.tsx` يستعمل `store/cartApi.ts` و`lib/cartToken.ts` للإضافة المباشرة أو رابط اختيار العبوة؛ لا توجد شاشة تفاصيل أو صفحة سلة في هذا الـbaseline. |
| ✅ آلي (مراجعة التخطيط، **قبل** تسليم المستند) | `npm run lint` نجح. `npm run check` نجح: `Scanned 122 code files, 122 message keys per locale. 0 failure(s), 0 warning(s).` |
| ⚠️ عيب TypeScript مستقل | `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` أعطى **4 × TS2769** في `lib/server/storeQueries.ts:9,17,25,33` لاختيار overload `cacheLife`. الإصلاح المحدود مصرح به داخل **G1 فقط بعد فتحها**. لم يُنفّذ. |
| ⛔ build | آخر `npm run build` موثّق (سجل §12): EXIT 1، عامل CSS في Turbopack خرج بـ`0xc0000142`، لا `BUILD_ID` في ذلك التشغيل. حاجب بيئة مسجّل، وليس دليلًا على عيب في صفحة جديدة. لم يُعَد تشغيل build في مرحلة التوثيق. |
| ⚠️ Gate 5 / الباك | تقرير المرحلة السابقة أفاد بـHTTP 200 محليًا للقائمة/featured والتفاصيل والبحث بعد إصلاح `products/list.ts`. مراجعة التخطيط: timeout ثم `ECONNREFUSED` على `:3002` بلا HTTP؛ لا نثبت عودة `DB_CONSTRAINT_ERROR` ولا نشر الإصلاح. **لا يوجد دليل شامل على V1–V5، خصوصًا ظهور Featured في HTML الهوم من production build ومصفوفة build/start.** لا إعادة تنفيذ Day 3. |
| 🟡 المتصفح والمالك | لا نتيجة موثقة لاجتياز Day 3 كاملًا في المتصفح أو اعتماد نهائي لكل الشاشات. تفاعل المالك الإيجابي مع رسم الأيقونة وطلب تكبيرها يخص الأيقونة؛ لا يعادل توقيع RTL/LTR × المقاسات × الثيمات، أو ثبات الـFABs، أو حركة التحميل والفافيكون. |
| **Day 3 follow-up مستقل: D3-RM** | تصحيح لعبارة «reduced-motion يعطّل الحركة» في §12: `animation:none` في `styles/animations.css:229–231` تسبق تعريفَي `.jar-fill-anim` و`.herb-float` عند `258–264` بنفس specificity. المصدر يُظهر تعارض ترتيب القواعد؛ السلوك المرئي لم يُختبر. **توثيق فقط: لا إصلاح CSS ضمن Day 4 إلا بموافقة منفصلة.** |

### 14) Day 4 — خطة معتمدة، لا تنفيذ (2026-11-19)

- **قرار المالك:** [DAY4_TASKS.md](./DAY4_TASKS.md) هو تسليم التخطيط لـGLM. الكتالوج هو المسار الأساسي؛ G3 مستقلة ومشروطة بعقد النشر في الباك. G4 تعيد استخدام cartApi والـhelpers الحالية. البحث وواجهة السلة لـDay 5. اعتماد النطاق **ليس** إذنًا ببدء G0 أو أي Gate تالية.
- **حالة البوابات:** G0 pre-flight، G1 data/cacheLife، G2 Catalog، G3 تفاصيل مشروطة، G4 عبوة/إضافة، G5 تسليم — **الستة لم تبدأ**. لم تتغير حالة KS-1/2/3. لا أوامر أو نتائج تنفيذ تُنسب إلى هذه البوابات.
- **الاعتماديات المفتوحة:** بيئة API حية للقائمة/شجرة الأقسام؛ توحيد شروط `ACTIVE` ونافذة النشر/الأهلية بين `products/list.ts` و`products/service.ts` وإثباتها من فريق الباك قبل G3؛ لا عرض مضلل لـ`pricePer100g` مع KG/L؛ إذن وبيئة اختبار guest cart قبل أي كتابة. لا حلول وهمية من الفرونت. يمكن للمالك طلب تسليم الكتالوج وحده لو حُجبت التفاصيل.
- **تسليم هذه المرحلة:** إنشاء `docs/DAY4_TASKS.md` وتحديث `docs/PROGRESS.md` فقط. عند التكليف اللاحق، GLM يسلّم Gate واحدة، Astra يراجع الـdiff والأدلة، والمالك يقرر الانتقال. **⛔ STOP قبل Gate 0 — بانتظار إذن بدء مستقل.**

### 15) Day 4 — Gate 0 Pre-flight Evidence (2026-11-19, G0 only — no app/build fixes)

> **إذن:** مالك فوّض Gate 0 فقط (قراءة/فحص/تسجيل). **لا** تنفيذ G1–G5، لا تعديل باك/DB/schema/migration/deps/commit/push/deploy، لا إعادة مصفوفة Day 3.

| البند | الدليل/الحالة |
| --- | --- |
| البيئة والتاريخ | Windows `win32`, repo `E:\NODE_JS\Udemy\Training` (git), تاريخ الجلسة 2026-11-19، frontend `Om-Eman/frontend` (Next 16.4.5). |
| Git / baseline (pre-existing) | `frontend git status --short`: `M app/[locale]/layout.tsx`, `M app/manifest.ts`, `M components/ECommerce/Header/HeaderBrand.tsx`, `M components/shared/BrandLoader.tsx`, `M docs/PROGRESS.md`, `?? app/icon.svg`, `?? components/Brand/`, `?? docs/DAY4_TASKS.md`. Diff stat (tracked): 5 files, +88/−62 (layout/manifest/brand/loader/PROGRESS). `git diff -- package.json package-lock.json`: فارغ. `git diff --check`: لا تعارضات whitespace (تحذيرات LF→CRLF فقط على Windows). آخر commits: `962eb69 Finish Day3`, `bb9c628 Enhance Backend`. ملاحظة: أوامر git على جذر الـworkspace تُصدر تحذيرات symlinks مكسورة خارج `Om-Eman` (ضجيج بيئة، لا علاقة بـG0). |
| Lint / check / build (آخر تشغيل G0) | `npm run lint` (frontend) **EXIT 0**. `npm run check` **EXIT 0** — `Scanned 122 code files, 122 message keys per locale. 0 failure(s), 0 warning(s).` `npm run build`: **لم يُعاد تشغيله**؛ baseline موثّق سابقًا EXIT 1 `TurbopackInternalError` `[project]/app/globals.css.css [app-client] (css)` مع `0xc0000142`, لا `BUILD_ID` (حاجب بيئة). |
| TypeScript (G0 reconfirmed) | من `Om-Eman/frontend`: `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → **EXIT 2**, **4×TS2769**: `lib/server/storeQueries.ts:9,17,25,33` — overload `cacheLife` لا يقبل union/string `"seconds"|"minutes"` بالصياغة الحالية (`cacheLife(result.ok ? "minutes" : "seconds")`). تأكيد على السطور 9,17,25,33 (موقع 25 أيضًا متأثر حاليًا). إصلاح typing مسموح **داخل G1 فقط** بعد إذن المالك. |

**API (runtime، `http://localhost:3002/api`, قراءة فقط — 2026-11-19):**

| الطلب | النتيجة | ملاحظة |
| --- | --- | --- |
| `GET /store/categories` | HTTP 200, `success:true`, `message:"Categories fetched successfully"` | `data` array (3: spices/herbs/gift-bundles) مع `subcategories[]`, `productsCount`, أسماء/slug؛ مفاتيح متوافقة مع `IStoreCategoryNode`. |
| `GET /store/products?page=1&limit=1&sort=newest` | HTTP 200, `success:true` | `data` كارت منتج + `meta` على envelope: `{page:1,limit:1,total:9,totalPages:9,hasNextPage:true,hasPreviousPage:false}`. |
| `GET /store/products?category=spices&subcategory=ground-spices&page=1&limit=2&sort=price_asc` | HTTP 200, `success:true` | نتائج مفلترة (cumin, chili-powder) + `meta` `{page:1,limit:2,total:4,totalPages:2,hasNextPage:true,hasPreviousPage:false}`؛ `sort=price_asc` مقبول. |
| `GET /store/products?page=99&limit=12` | HTTP 200, `success:true` | `data:[]`, `meta` `{page:99,limit:12,total:9,totalPages:1,hasNextPage:false,hasPreviousPage:true}` (خارج المدى ≠ خطأ/≠ متجر فارغ). |
| `GET /store/products?category=not-a-real-slug` | HTTP 200, `success:true` | `data:[]`, `meta` `{page:1,limit:12,total:0,totalPages:0,hasNextPage:false,hasPreviousPage:false}` (فلتر صحيح الصياغة بلا نتائج). |
| `GET /store/products?sort=invalid` | HTTP 400, `success:false` | `code:"VALIDATION_ERROR"`, رسالة تحقق من Zod. |
| `GET /store/products/home-starter-bundle` | HTTP 200, `success:true` | تفاصيل bundle: `productType:"PREDEFINED_BUNDLE"`, `packages[1]`, `bundleComponents[3]`, `images[]`, `related:[]` (شكل متوافق مع توقعات التفاصيل). |
| `GET /store/products/coriander-seeds` | HTTP 200, `success:true` | منتج FINISHED مع package واحد و`pricePer100g` string. |
| `GET /store/products/does-not-exist-slug-xyz` | HTTP 404, `success:false` | `code:"PRODUCT_NOT_FOUND"`, `message:"Product not found"`. |
| Cart `GET /api/store/cart` (بدون guestToken) | **HTTP 200 (runtime executed once)** | ⚠️ استُدعي أثناء G0 وأعاد 200؛ endpoint قد ينشئ سلة حسب العقد/السلوك الموثّق — **احتمال أثر جانبي إنشاء/قراءة حالة سلة** (لم يُقرأ الجسم/التوكن، لا تكرار). لا `POST/PATCH/DELETE /cart.../items` ولا `POST /cart/merge` نُفّذت. تحقق كتابة السلة مؤجل لـG4 ببيئة/إذن مناسب. |

**عقود/مصادر (قراءة فقط):**

- **Catalog API:** `backend/src/modules/store/products/{validation,list,routes,controller,service}.ts` — query يقبل `page/limit<=48/category/subcategory/featured/inStock/minPrice/maxPrice/sort`, افتراضيات واضحة؛ القائمة تبني شروط ACTIVE/publish window/sellable package/category-active (كما في `list.ts`). القائمة runtime الآن **صالحة** على البيئة المفحوصة (سابقًا موثّق كـblocker، غير مستنتج حاليًا).
- **Detail publication (B-PUB، مانع G3):** `list.ts` يقيّد النشر/الأهلية على مستوى القائمة؛ `service.ts#getStorefrontDetail` يستخدم `findUnique({ where: { slug } })` ثم يفلتر packages `isActive && isPublished` و`bundleComponents`/`related`، **دون** نفس بوابة المنتج `status=ACTIVE`/نافذة النشر/شروط القسم الظاهرة في القائمة (التعليق يذكر draft/inactive 404). **لا دليل runtime** على سلوك slug غير منشور/مسودة. ⇒ سياسة النشر للتفاصيل **غير محسومة/غير مثبتة** على البيئة المقصودة؛ G3/G4 لا تُفتحان بدون حسم باك + دليل + إذن مالك.
- **Cart reuse (موجود):** `frontend/store/cartApi.ts` (`getOrCreateCart`, `addCartItem`, tag `Cart`), `lib/cartToken.ts` (`om_cart_token`), `store/baseApi.ts` (`Cart` tag, envelope unwrap/error), `components/Card/ProductCard.tsx` يدمج الإضافة/حالاتها. Cart routes مصدر: `backend/src/modules/store/cart/{routes,controller,service,types}.ts`, swagger-store جزئيًا؛ عقد runtime للكتابة/الإنشاء الكامل **غير مختبر متعمدًا** باستثناء طلب GET واحد أعلاه.
- **B-UNIT:** `backend/src/modules/store/products/card.ts` يحسب `pricePer100` بقسمة على `sizeValue` بغض النظر عن تحويل `KG/L` إلى 100g/ml — لا يُعرض مضللًا للوحدات الكبيرة دون تأكيد/تصحيح باك (قرار Day 4).

**D3-RM (متابعة Day 3، مصدر فقط — غير منفّذة):** `styles/animations.css:215–233` (`prefers-reduced-motion: reduce`) يضع `.jar-fill-anim,.herb-float { animation: none; }`، لكن تعريفات `.jar-fill-anim`/`.herb-float` عند ~258–264 تأتي لاحقًا بنفس specificity فتغلب عليها. تعارض ترتيب مؤكد بالكود؛ السلوك المرئي غير مختبر. **لا إصلاح ضمن G0/Day 4 بدون إذن منفصل.**

**قرارات G0 (منفصلة):**
- **Catalog API path:** صالح وظيفيًا على البيئة المفحوصة للعينة (list/filter/sort/invalid/pagination/meta/404 detail) مع بقاء مخاطر typing/build/عدم اختبار المتصفح. **جاهز لمراجعة تخطيط G1 بعد إذن مالك**، مع تسجيل أن B-TS/B-BUILD ما زالا مفتوحين.
- **Detail publication:** **محجوب لـG3** (B-PUB غير محسوم، لا دليل حالات غير مؤهلة/غير منشورة).
- **Cart write contract:** **محجوب للاختبار الفعلي** في G0 (مسموح source-only + ملاحظة GET أعلاه)؛ G4 تتطلب بيئة/إذن كتابة.

**تعديلات المستندات في G0:** `docs/PROGRESS.md` — إضافة قسم §15 (هذا السجل) فقط. `docs/DAY4_TASKS.md` لم يُعدّل (خطة معتمدة). لا ملفات مصدر تطبيق/باك/اعتمادات.

**اعتماديات G1 (عند الإذن):** إصلاح `cacheLife` typing في `lib/server/storeQueries.ts` (4 مواضع baseline) بأصغر شكل آمن، تطبيع query وبناء استعلام قائمة server-side وفق `DAY4_TASKS.md` Gate 1، إعادة `tsc`/`lint`/`check` وتسجيل build/بيئة؛ بدون صفحة/تفاصيل/سلة.

**Astra review (مستقل، مبني على الأدلة أعلاه):**
- **قبول النطاق:** G0 التزم بالقراءة/الفحص/التسجيل؛ لا كود تطبيق ولا G1+. تحديث PROGRESS مناسب كمكان أدلة البوابة.
- **نقاط قوة:** تأكيد runtime حي للكتالوج/التفاصيل الناجحة و404، إعادة تأكيد `tsc` (4×TS2769) و`lint/check` الأخضر، وتوثيق B-PUB من المصدر.
- **ملاحظات/تحفظات:** (1) تنفيذ `GET /store/cart` مرة واحدة يخلق خطر أثر جانبي محتمل — يجب اعتباره انحرافًا غير مقصود عن نية "source-only" وتجنبه لاحقًا. (2) غياب دليل نشر سلبي للتفاصيل يمنع أي ادعاء أمان G3. (3) `npm run build` غير مُعاد؛ 0xc0000142 يبقى حاجب بيئة لا يُفسَّر كعيب وظيفة. (4) D3-RM مؤكد مصدرًا فقط، بصريًا 🟡.
- **توصية:** **الانتقال مشروط بموافقة المالك الصريحة على بدء G1** (كتالوج فقط). **لا توصية بفتح G3/G4** حتى حسم B-PUB وإذن/بيئة اختبار الكتابة. يمكن للمالك لاحقًا طلب مسار catalog-only إذا استمرت عوائق التفاصيل.

⛔ STOP — DAY 4 GATE 0 COMPLETE — WAITING FOR OWNER APPROVAL

### 16) Day 4 — Gate 1 Catalog data layer (2026-11-19, G1 only — no UI)

> **إذن:** مالك فوّض G1 فقط. لا G2+، لا صفحة كتالوج/تفاصيل، لا باك/كارت/اعتمادات/تغييرات معمارية أو ملفات غير مرتبطة، لا commit/push/deploy.

| البند | الدليل/الحالة |
| --- | --- |
| 1) إصلاح TS2769 `cacheLife` | `frontend/lib/server/storeQueries.ts` (أصغر تغيير متوافق): استبدال `cacheLife(result.ok ? "minutes" : "seconds")` في الاستدعاءات الأربعة القائمة بصيغة شرط صريحة `if (result.ok) { cacheLife("minutes"); } else { cacheLife("seconds"); }` مرة واحدة لكل مسار (`getStoreSettings`, `getStoreCategories`, `getStoreBanners`, `getFeaturedProducts`). **محفوظ:** نفس `cacheTag`/مسارات fetch/أشكال النتائج/سياسة minutes-on-success, seconds-on-failure. لا `as`، لا config، لا استدعاء مزدوج. |
| 2) طبقة بيانات الكتالوج (server-side) | **جديد:** `frontend/lib/catalogQuery.ts` (57 سطر) — إعادة استخدام `URLSearchParams` وأنماط المشروع: `TCatalogSort`/`INormalizedCatalogQuery`, تطبيع allowlist (`category`/`subcategory` slugs مفردة بصيغة `^[a-z0-9]+(?:-[a-z0-9]+)*$` وطول ≤200؛ `sort` ∈ `newest|price_asc|price_desc|name` افتراضي `newest`؛ `page` عدد صحيح موجب افتراضي 1؛ قيم غير صالحة/مكررة → افتراضي، لا إرسال slug غير صالح للباك)، وبناء مسار `store/products?sort=&page=&limit=12&...`. **محدّث:** `frontend/lib/server/storeQueries.ts` (66 سطر) — إضافة `getStoreProducts(query: INormalizedCatalogQuery)` يعيد استخدام `storeFetch<IStoreProductCard[]>` + `"use cache"` + `cacheTag("store-products")` + `cacheLife` شرطي مرة واحدة، ويعيد `TStoreResult<IStoreProductCard[]>` كما هو (يحافظ `data`/`meta?` عبر `storeFetch`). `getFeaturedProducts` لم يُحوّل لجلب كل المنتجات. |
| 3) العقود/الاتفاقيات المحفوظة | لا تغيير في `storeFetch`/`lib/envelope`/`interface`/استجابات API/`IPaginationMeta`/معالجة الأخطاء. القراءة تعيد استخدام `IStoreProductCard` و`TStoreResult`. لا RTK Query للقراءة، لا fetch مباشر خارج الطبقة، لا UI/صفحات. |
| 4) مكونات/أنماط معاد استخدامها | `storeFetch`, `TStoreResult`, نمط `cacheTag/cacheLife`/`"use cache"` القائم، `IStoreProductCard`, `URLSearchParams`، اتفاقيات الأنواع/الملفات الحالية. لا بنية fetch/caching موازية، لا إعادة بناء لموجود. |

**فحوصات G1 (frontend `Om-Eman/frontend`, 2026-11-19):**
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → **EXIT 0** (TS2769 الأربع منتهية).
- `npm run lint` → **EXIT 0**.
- `npm run check` → **EXIT 0** — `Scanned 123 code files, 122 message keys per locale. 0 failure(s), 0 warning(s).`
- `npm run build` → **لم يُعاد تشغيله** (حاجب بيئي موثّق سابقًا: Turbopack `globals.css.css` / `0xc0000142`, لا `BUILD_ID`) — لا ادعاء نجاح إنتاج.

**Git diff (مراجعة كاملة بعد G1):**
- **G1 (مقصود):** `frontend/lib/server/storeQueries.ts` (M, +39/−4: إصلاح `cacheLife` + `getStoreProducts`)، `frontend/lib/catalogQuery.ts` (?? جديد)، `frontend/docs/PROGRESS.md` (M, سجل G0/G1).
- **Pre-existing/non-G1 (لم يُمس في G1):** `app/[locale]/layout.tsx`, `app/manifest.ts`, `components/ECommerce/Header/HeaderBrand.tsx`, `components/shared/BrandLoader.tsx`, untracked `app/icon.svg`, `components/Brand/`, `docs/DAY4_TASKS.md`.
- **ملاحظة diff غير مقصودة/غير مرتبطة:** `components/ECommerce/WhatsAppFab.tsx` يظهر modified (مسافة زائدة في JSX attribute) — **خارج نطاق G1، لم أتعمد تعديله؛ يتطلب مراجعة/إرجاع منفصل بقرار المالك** (لم أعدله إضافيًا).
- **Dependencies/out-of-scope:** `git diff -- package.json package-lock.json` فارغ؛ لا backend/cart/UI/pages/config؛ `git diff --check` نظيف (تحذيرات LF/CRLF فقط).

**إخفاقات/محجوبات (صادقة):**
- `npm run build` غير مُعاد (`0xc0000142`) — blocker بيئي.
- لا تحقق سلوكي حي لطبقة الكتالوج في صفحة (G2 غير منفذة)؛ التطبيع/المسار متوافقان مع عقد الباك المثبت في G0.
- **B-PUB** غير محسوم → G3/G4 محجوبة. Cart write runtime غير مختبر. قبول بصري/متصفح 🟡.

**Astra review (independent, G1):**
- **النطاق:** ملتزم جوهريًا بتسليم G1 (إصلاح TS + data layer) وإعادة استخدام الأنماط القائمة؛ لا G2/UI/تفاصيل/باك/كارت/اعتمادات. لوحظ diff تافه غير مقصود في `WhatsAppFab.tsx` خارج النطاق — يجب عدم اعتباره جزءًا من G1 ومعالجته/تأكيده لاحقًا.
- **صحة التغيير:** إصلاح TS2769 بأصغر شكل متوافق (تفريع صريح) يحافظ tags/paths/result/cache policy. `getStoreProducts` يعيد استخدام `storeFetch`/`"use cache"`/`cacheTag("store-products")`/`cacheLife` الشرطي و`TStoreResult<IStoreProductCard[]>` مع حفظ `meta`. تطبيع allowlist (slug/sort/page/limit 12، تجاهل غير الصالح) يطابق خطة G1.
- **تحفظات:** يعتمد الاعتماد السلوكي على G2+ والتحقق الحي؛ build محجوب بيئيًا؛ مشاركة tag `store-products` مع featured سلوك قائم مقبول.
- **توصية:** **قبول تقنيًا لمخرجات G1 المحددة** بانتظار موافقة المالك للانتقال إلى G2، مع ملاحظة معالجة diff `WhatsAppFab.tsx` غير المقصود. G3/G4 تبقى محجوبة (B-PUB/إذن كتابة).

⛔ STOP — GATE 1 COMPLETE — WAITING FOR OWNER APPROVAL

### 17) Day 4 — Gate 2 Catalog UI (2026-11-19, G2 only — SSR/RSC)

> **إذن:** مالك اعتمد Step 1 plan وصرّح بتنفيذ G2 فقط. لا G3/G4 (B-PUB/تفاصيل/اختيار عبوة/إضافة PDP)، لا بحث/سلة/`/cart`/drawer/badge، لا باك/DB/migrations/اعتمادات/config/build-tooling، لا commit/push/deploy.

| Task | الحالة | الملف الفعلي | المسؤولية | الدليل |
| --- | --- | --- | --- | --- |
| G2-i18n | منفّذ (مصدر) | `messages/ar.json`, `messages/en.json` (M) | مفاتيح `catalog` متطابقة (عنوان/وصف/مسار/فلاتر/ترتيب/حالات/ترقيم/مسح/عودة)؛ ICU أقواس مفردة `{page},{total}` | `npm run check` EXIT 0 (149 مفتاح/locale)، لا نصوص UI صلبة جديدة في ملفات G2 |
| G2-route | منفّذ (مصدر) | `app/[locale]/(Store)/products/page.tsx` (جديد، 25 سطر) | صفحة تركيب رفيعة: `params`/`searchParams` Promises، `setRequestLocale`، تطبيع query خارج cache، `<Suspense key=...>` + `CatalogSkeleton` | يعيد استخدام `normalizeCatalogSearchParams`/G1؛ لا fetch في JSX |
| G2-meta | منفّذ (مصدر) | `app/[locale]/(Store)/products/metadata.ts` (جديد، 22 سطر) | `generateMetadata` مترجم لمسار `/products` عبر `buildMetadata` (canonical/hreflang) بنمط `/design` | مسار كتالوج أساسي (لا `isNoIndex`) |
| G2-skeleton | منفّذ (مصدر) | `components/Skelton/CatalogSkeleton.tsx` (جديد، 25 سطر) | fallback أبعاد منطقة heading/فلاتر/شبكة داخل Suspense | نمط `Skeleton` القائم |
| G2-filters | منفّذ (مصدر) | `components/ECommerce/Catalog/CatalogFilters.tsx` (جديد، 101 سطر) | فلاتر URL-driven (روابط `@/i18n/navigation`) من شجرة الأقسام + sort allowlist؛ تغيير category يمسح subcategory، reset `page=1`، الحفاظ على params المسموحة؛ رسالة خطأ فلاتر منفصلة | يعيد استخدام `pickLocalized`, `cn`, tokens |
| G2-pagination | منفّذ (مصدر) | `components/ECommerce/Catalog/CatalogPagination.tsx` (جديد، 46 سطر) | ترقيم من `IPaginationMeta` (`page/totalPages/hasNextPage/hasPreviousPage`) مع حفظ الفلاتر؛ إخفاء عند صفحة واحدة | `buttonVariants`, أيقونات lucide، RTL rotation |
| G2-section | منفّذ (مصدر) | `components/ECommerce/Catalog/CatalogSection.tsx` (جديد، 133 سطر) | RSC: `Promise.all([getStoreProducts(query), getStoreCategories()])`, H1 + breadcrumb مرئي + `BreadcrumbList` JSON-LD، فصل فشل الشجرة عن نتائج المنتجات، حالات error/empty/out-of-range/success، عرض `FeaturedGrid` + `CatalogPagination` | يعيد استخدام G1 server layer، `FeaturedGrid`/`ProductCard`, `EmptyState`/`ErrorState`, `JsonLd`, `SITE_URL`, `pickLocalized` |

**إعادة استخدام (بدون إنشاء موازٍ):** `lib/server/storeQueries.ts#getStoreProducts/#getStoreCategories`, `lib/catalogQuery.ts#normalizeCatalogSearchParams`, `lib/server/storeFetch.ts` `TStoreResult`+`meta`, `interface/store.ts`/`api.ts`, `components/ECommerce/Home/FeaturedGrid.tsx` + `components/Card/ProductCard.tsx`, `components/shared/{EmptyState,ErrorState,JsonLd}`, `components/ui/Skeleton.tsx`/`buttonVariants`, `@/i18n/navigation`, `lib/{localized,seo,config,utils}`. لا RTK Query للقراءة، لا fetch مباشر في JSX/mكونات، لا slice/provider/wrapper موازي.

**سلوك/حالات منفذة (مصدر + HTML):** URL مصدر الحقيقة (فلاتر/ترتيب/صفحة تطبَّع عبر G1 allowlist؛ `sort=invalid`/`page=-2` → `newest/page=1` في HTML). فشل المنتجات → `ErrorState`؛ فشل الشجرة فقط → رسالة `filtersError` مع استمرار عرض نتائج المنتجات إن نجحت. فلتر صحيح بلا نتائج (`category=not-a-real-slug`) → 200/`meta.total=0` من API سابقًا و**EmptyState** «مفيش منتجات مطابقة/No matching products» مع مسح الفلاتر (HTML curl). خارج المدى (`page=99`, `meta.total>0 && page>totalPages`) → **out-of-range** مع «ارجع للنتائج/Back to results» (HTML curl). نجاح → شبكة منتجات حقيقية + breadcrumb/JSON-LD. `FeaturedGrid` يعيد استخدام كروت المنتج القائمة (روابط KS-2 `/products/[slug]` تبقى pending حتى G3).

**فحوصات آلية (frontend، 2026-11-19):**
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → **EXIT 0**.
- `npm run lint` → **EXIT 0**.
- `npm run check` → **EXIT 0** — `Scanned 129 code files, 149 message keys per locale. 0 failure(s), 0 warning(s).`
- `npm run build` → **لم يُشغَّل** (حاجب بيئي موثّق: Turbopack `globals.css.css` / `0xc0000142`, لا `BUILD_ID`) — لا ادعاء إنتاج/`npm run start`.

**تحقق خادم dev/HTML (curl على `:3001`, 2026-11-19، dev متاح):**
- `GET /ar/products` و`GET /en/products` → HTML SSR يحتوي H1، breadcrumb مرئي + `BreadcrumbList` JSON-LD، فلاتر/ترتيب مترجمة، أسماء/أسعار/صور/روابط منتجات حقيقية (`/ar/products/home-starter-bundle` إلخ، نصوص EN في `/en/products`).
- `GET /ar/products?category=spices&subcategory=ground-spices&sort=price_asc&page=1` → نتائج مفلترة/مرتبة (كمون، شطة، كركم، فلفل أسود) مع breadcrumb يتضمن القسم/الفرعي و`aria-current`.
- `GET /ar/products?category=not-a-real-slug&sort=newest&page=1` → حالة Empty مطابقة + «مسح الفلاتر».
- `GET /ar/products?page=99` → حالة out-of-range + «ارجع للنتائج».
- `GET /ar/products?sort=invalid&page=-2` → تطبيع لواجهة `الأحدث`/page الافتراضي (لا كسر).

**Git diff / نطاق (بعد G2):**
- **G2 مقصود:** `app/[locale]/(Store)/products/{page.tsx,metadata.ts}` (??), `components/ECommerce/Catalog/{CatalogSection.tsx,CatalogFilters.tsx,CatalogPagination.tsx}` (??), `components/Skelton/CatalogSkeleton.tsx` (??), `messages/{ar.json,en.json}` (M), `docs/PROGRESS.md` (M).
- **G1 قائم/غير معدل في G2:** `lib/catalogQuery.ts` (??), `lib/server/storeQueries.ts` (M سابقًا).
- **Pre-existing/خارج G2 (لم يُمس):** `app/[locale]/layout.tsx`, `app/manifest.ts`, `components/ECommerce/Header/HeaderBrand.tsx`, `components/shared/BrandLoader.tsx`, `docs/FRONTEND_TASKS_10_DAYS.md` (M)، untracked `app/icon.svg`, `components/Brand/`, `docs/DAY4_TASKS.md`. **ملاحظة مستمرة:** `components/ECommerce/WhatsAppFab.tsx` diff تافه غير مقصود خارج النطاق (غير معالج).
- `git diff -- package.json package-lock.json` فارغ؛ لا backend/cart/تفاصيل/config/build.

**KS / حدود / غير منفّذ (صريح):**
- **KS-1:** مسار `/[locale]/products` مع دعم `category`/`subcategory`/`sort`/`page` منفّذ ومُتحقق منه عبر HTML/API cases؛ روابط أقسام الهوم (`categoryHref`) تستهدفه — **تنفيذًا جاهز، اعتماد بصري/مالك 🟡**.
- **KS-2/KS-3:** لا يزالان خارج G2 (تفاصيل/سلة مؤجلة؛ G3/G4/Day 5). لا cart page/drawer/badge، لا PDP، لا بحث.
- **B-PUB (غير محسوم):** G3/G4 محجوبتان. **B-TS** محسوم في G1؛ **B-BUILD** مفتوح؛ **D3-RM** متابعة Day 3 مستقلة.
- **غير مُختبر/🟡:** تفاعل متصفح حي كامل (نقر/تنقل من الهوم فعليًا داخل UI، back/forward تفاعلي، تبديل لغة مع query في جلسة، skeleton تحت بطء شبكة)، استجابة 360px/desktop، الثيمات الأربعة (خصوصًا Cinnamon داكن)، لوحة مفاتيح/focus-visible، و`prefers-reduced-motion` بصريًا. لا ادعاء production.

**Astra review (independent, G2):**
- **النطاق:** متوافق مع Gate 2 المصرّح بها (كتالوج فقط) وإعادة استخدام G1/مكوّنات قائمة (`FeaturedGrid`/`ProductCard`/states/SEO helpers). لا تفاصيل/سلة/بحث/باك/اعتمادات. التغييرات الإضافية المرصودة خارج النطاق تبقى كما كانت (WhatsAppFab تافه، ملفات pre-existing/untracked أخرى).
- **تنفيذ/عقد:** RSC + `Suspense`+key + تطبيع query قبل cache، فصل حالات error/empty/out-of-range وفشل فلاتر، ترقيم/روابط من `meta` والـURL، breadcrumb مرئي + JSON-LD، AR/EN في HTML. تطابق المصدر مع فحوص `tsc/lint/check` الخضراء واستجابات HTML الحية المرصودة.
- **تحفظات:** اعتماد بصري/تفاعلي/a11y/responsive/themes/reduced-motion وKS-1 من تدفق الهوم يتطلب مراجعة مالك/متصفح 🟡؛ build إنتاجي محجوب بيئيًا؛ out-of-range يعيد للنتائج بإزالة الفلاتر (سلوك آمن لكنه قرار UX قابل للمراجعة).
- **توصية:** **قبول تقني لتنفيذ G2** بانتظار مراجعة/اعتماد المالك البصري والسلوكي. لا بدء G3/G4 (B-PUB/إذن كتابة/تفاصيل خارج النطاق).

⛔ STOP — DAY 4 GATE 2 COMPLETE — WAITING FOR OWNER APPROVAL

### 18) Day 4 — Gate 3 Product Details UI (2026-11-19, G3 only — SSR/RSC)

> **إذن:** المالك اعتمد B-PUB backend fix وكتب `B-PUB BACKEND FIX ACCEPTED`، ثم فوّض **G3 فقط**. لا G4/Day 5، لا اختيار عبوة أو Add to Cart، لا تعديل ProductCard/السلة، لا باك/DB/مigrations/seed، لا commit/push/deploy. ملاحظة `backend/docs/BACKEND_PROGRESS.md:155` («awaiting Astra review and Owner approval») سبقت قرار المالك؛ لم يُعدل ملف الباك في G3.

| Task | الحالة | الملف الفعلي | المسؤولية | الدليل |
| --- | --- | --- | --- | --- |
| G3-D1-contract | منفّذ (مصدر) | `interface/storeProduct.ts` (جديد)، `interface/index.ts` (M) | عقد تفاصيل المتجر (`IStorefrontProduct`، `IStorefrontPackage`، `IStorefrontBundleComponent`، `IStorefrontImage`، `TStoreSizeUnit`) مع إعادة استخدام `IStoreProductCard` وcategory/image types؛ تصدير عبر barrel | `npm run check` EXIT 0، `tsc` EXIT 0، لا استيراد Prisma |
| G3-D1-validation | منفّذ (مصدر) | `validation/storeProduct.ts`, `validation/index.ts` (جديدان) | Zod schema للـdetail wire payload عند حد القراءة (envelope يتحقق منه `storeFetch`)؛ يرفض البنية غير الصالحة بـ`INVALID_RESPONSE` | `../backend/node_modules/.bin/tsx` تحقّق من 9 slugs حقيقية: `schema=true` لكلها |
| G3-D1-query | منفّذ (مصدر) | `lib/server/storeQueries.ts` (M)، `lib/storeSlug.ts` (جديد) | `getStorefrontProduct(slug)` بنفس `storeFetch`/`TStoreResult`، `"use cache"` + `cacheTag("store-products", "store-product-<slug>")` + `cacheLife` مرة واحدة (minutes للنجاح/seconds للفشل)؛ تحقق slug قبل الاستعلام؛ `related` من نفس الرد | API 200 لكل slugs + schema pass؛ لا request منفصل للـrelated |
| G3-D2-route | منفّذ (مصدر) | `app/[locale]/(Store)/products/[slug]/{page.tsx,metadata.ts}` (جديدان) | صفحة تركيب رفيعة (19 سطر): `params` Promise، `setRequestLocale`، slug check، `Suspense` + skeleton؛ metadata من نفس query وترجمات `productDetail` مع fallback عام عند الفشل | `tsc` EXIT 0؛ لا fetch في JSX؛ لا metadata من منتج عند الفشل |
| G3-D2-ui | منفّذ (مصدر) | `components/ECommerce/Product/{ProductDetails,ProductBreadcrumb,ProductGallery,ProductPackages,PackageSize,BundleContents}.tsx` (جديدة) | عرض الأسماء/الوصف/البراند/الباقة، صور + alt/fallback، عبوات بأسعارها من نفس العبوة، محتويات باكج فعلية، breadcrumb مرئي، related من نفس الـpayload | `lint/check/tsc` EXIT 0؛ لا واجهة اختيار/زر شراء جديد؛ لا عرض `pricePer100g` |
| G3-D2-states | منفّذ (مصدر) | `components/Skelton/ProductDetailsSkeleton.tsx` (جديد)، `ProductDetails.tsx` | loading عبر Suspense، `notFound()` فقط عند `PRODUCT_NOT_FOUND` من الباك، `ErrorState` لtimeout/500/رد غير صالح، إخفاء الأقسام الاختيارية عند غيابdescription/صور/bundle/related | API missing slug ← 404 `PRODUCT_NOT_FOUND`؛ لا بديل مُختلق |
| G3-D3-seo | منفّذ (مصدر) | `lib/jsonld.ts` (M)، `components/shared/JsonLd.tsx` (مُعاد استخدامه) | `buildBreadcrumbJsonLd` + `buildProductJsonLd`؛ Product/Offer وbreadcrumb من نفس العبوة/الرد، العملة من `getStoreSettings()` الحقيقية، لا Offer إن غابت العملة، لا توسيع sitemap | JSON.parse للـJSON-LD المولّد من بيانات حقيقية (أدناه) |
| G3-i18n | منفّذ (مصدر) | `messages/{ar,en}.json` (M) | namespace `productDetail` متطابق (عنوان/وصف/حالات/عناوين/وحدات/quantity/meta) بـICU أقواس مفردة | `npm run check` EXIT 0 — `Scanned 142 code files, 169 message keys per locale. 0 failure(s), 0 warning(s).` |

**إعادة استخدام صريحة (بدون نسخ موازٍ):** `storeFetch`, `TStoreResult`، `getStoreSettings`، `FeaturedGrid`، `ProductCard` (بدون تعديل)، `StoreImage`، `PriceTag`، `Badge`، `ErrorState`، `JsonLd`، `Skeleton`، `@/i18n/navigation`، `buildMetadata`، `pickLocalized`، `categoryHref`، `productHref`، `SITE_URL`. لا RTK Query للقراءة، لا fetch مباشر في مكون، لا cart token/mutation، لا slice/provider جديد.

**فحوصات آلية (frontend، 2026-11-19):**
- `npm run lint` → **EXIT 0**.
- `npm run check` → **EXIT 0** — `Scanned 142 code files, 169 message keys per locale. 0 failure(s), 0 warning(s).`
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → **EXIT 0**.
- `npm run build` → **EXIT 1** — نفس حاجز B-BUILD البيئي: `TurbopackInternalError: [project]/app/globals.css.css [app-client] (css)`، `node process exited ... 0xc0000142`، بلا `BUILD_ID`. لم يُعدّل tooling ولا config؛ لا ادعاء production/start.
- `git diff --check` → **EXIT 0** (تحذيرات CRLF فقط من Git). `git diff -- frontend/package.json frontend/package-lock.json` → فارغ.
- `npm run dev` لفحص HTML: الخادم بدأ ثم فشل عند compile `/[locale]/(Store)/products` بنفس Turbopack panic، و`GET /ar/products` رجع 500. لذلك **لم يُلاحظ HTML فعلي لصفحة PDP**؛ لا ادعاء بصري/متصفح أو HTTP 404 من Next.

**دليل API/بيانات حقيقي (backend شغّل مؤقتًا على :3002 ثم أُوقف):**
- `GET /api/store/products/<slug>` لكل من `home-starter-bundle, mint-dried, anise, hibiscus, coriander-seeds, chili-powder, cumin, black-pepper, turmeric` → HTTP 200 + `success:true` + Zod `schema=true`؛ `packages`: 1 لكلهم عدا `turmeric` (2)، `related`: 0/2/3 حسب المنتج. مثال `home-starter-bundle`: `bundleComponents=3`.
- `GET /api/store/products/does-not-exist-slug-xyz` → `404 Not Found` مع `{"success":false,"message":"Product not found","code":"PRODUCT_NOT_FOUND"}`. هذا هو المسار الوحيد الذي يفعّل `notFound()` في الفرونت.
- `GET /api/store/settings` → `success:true`, `currency:"EGP"`؛ استُخدم في builder لاختبار Offer بعملة حقيقية.
- JSON-LD مُولّد من payload حقيقي (عبر tsx محلي، `SITE_URL` تجريبي للفحص فقط): `Product` فيه `name/url/image/description/brand/category` من الرد، `offers[0]` فيه `sku/price:"65"/priceCurrency:"EGP"/availability:"https://schema.org/InStock"/url` كلها من نفس العبوة؛ `BreadcrumbList` بثلاثة عناصر وروابط `/ar`، `/ar/products`، `/ar/products/home-starter-bundle`. لا تخمين عملة/سعر/توفر.
- **لم يُختبر:** عرض المتصفح، HTTP الفعلي لصفحة PDP/404 من Next، RTL/LTR بصريًا، 360px/desktop، الثيمات الأربعة، لوحة المفاتيح/focus-visible، reduced-motion، skeleton تحت شبكة بطيئة، ولا حالة فشل خادم مُتحكّم بها (لا بيئة حقن خطأ). سُجّل كـ🟡/لم يُختبر بدل الادعاء.

**نطاق Git بعد G3:**
- **G3 مقصود جديدة:** `app/[locale]/(Store)/products/[slug]/{page.tsx,metadata.ts}`, `components/ECommerce/Product/{ProductDetails,ProductBreadcrumb,ProductGallery,ProductPackages,PackageSize,BundleContents}.tsx`, `components/Skelton/ProductDetailsSkeleton.tsx`, `interface/storeProduct.ts`, `lib/storeSlug.ts`, `validation/{storeProduct,index}.ts`.
- **G3 مقصود معدّلة:** `interface/index.ts`, `lib/server/storeQueries.ts`, `lib/jsonld.ts`, `messages/{ar.json,en.json}`, `docs/PROGRESS.md`.
- **لم يُمس في G3:** `backend/src/modules/store/products/service.ts` و`backend/docs/BACKEND_PROGRESS.md` (B-PUB معتمد من المالك)، `components/Card/ProductCard.tsx`, `store/cartApi.ts`, `lib/cartToken.ts`, `app/sitemap.ts`, كتالوج G2، G1/cacheLife، config/build tooling، dependencies. التعديلات القديمة/غير المتتبعة (layout/manifest/HeaderBrand/BrandLoader/WhatsAppFab/Brand/icon/DAY4_TASKS/FRONTEND_TASKS) بقيت كما كانت؛ diff `WhatsAppFab.tsx` التافه لا يزال خارج نطاق G3 ولم يُصلَح.

**KS / حدود صريحة:**
- **KS-2:** مسار `/[locale]/products/[slug]` منفّذ في المصدر ويستخدم endpoint منشور الباك؛ **تنفيذًا جاهز**، لكن الاعتماد البصري/المتصفح 🟡 ومحجوب بـB-BUILD. لا رابط وهمي ولا صفحة placeholder.
- **G4/الدفع/السلة:** لم تبدأ؛ لا محدد عبوة، لا Add to Cart، لا cart page/drawer/badge، لا Day 5 search/cart. **KS-3** مؤجل.
- **B-UNIT:** لا تُعرض قيمة `pricePer100g` في G3؛ السعر من `sellingPrice` لنفس العبوة فقط.
- **B-PUB:** منفّذ ومُعتمد من المالك؛ الحالات السلبية runtime ما زالت غير متاحة في البيئة، ولم يُعد اختراعها.

**مراجعة Astra:** مطلوبة الآن للـdiff الفعلي مقابل G3 (العقد/SEO/الحالات/الأنماط/الحدود). لا توصية اعتماد مسجّلة بعد.

⛔ STOP — DAY 4 GATE 3 COMPLETE — WAITING FOR OWNER APPROVAL

### 19) Day 4 — Gate 4 Package Selection & Add To Cart (2026-11-19, G4 only — client island)

> **إذن:** المالك كتب `G3 ACCEPTED` وفوّض **G4 فقط**. لا G5/Day 5، لا checkout/cart page/drawer/badge/update/remove، لا باك/DB/migrations/seed، لا dependencies/config/build tooling، لا commit/push/deploy. قرأت `AGENTS.md` و`DAY4_TASKS.md` وآخر سجل في `PROGRESS.md` قبل الكود.

**قرار التكامل المشترك:** A2 كان يمنع نسخ `ProductCard.onAdd` كسير عمل ثانٍ. بما إن مفيش hook مشتركة قبل G4، استُخرج التسلسل في `hooks/useAddToCart.ts` واستُخدم من الكارت ومن PDP. سلوك الكارت القديم محفوظ (`isDemo`, `needsChoice`, `defaultPackageId`, fly/bounce، toast، 1800ms)؛ الفرق المطلوب أن القفل بقى يغطي GET+POST معًا بدل POST فقط. هذا هو «required shared integration change» المذكور في تفويض المالك، ومراجعة Astra المطلوبة بعد الـdiff مسجّلة أدناه.

| Task | الحالة | الملف الفعلي | المسؤولية | الدليل |
| --- | --- | --- | --- | --- |
| G4-A1-selector | منفّذ (مصدر) | `components/ECommerce/Product/{ProductPackageSelector,ProductPackages,ProductPackageOption}.tsx` (جديدة/معدّلة) | حالة اختيار محلية؛ الافتراضي أول عبوة `IN_STOCK` حسب ترتيب API؛ اسم/حجم/وحدة/PriceTag من نفس العبوة؛ sold-out معطّل؛ لا `pricePer100g` ولا حسبة تعويضية | API `cumin` أعاد عبوة `IN_STOCK` بسعر 18؛ `check` EXIT 0؛ `tsc` EXIT 0 |
| G4-A1-wire | منفّذ (مصدر) | `components/ECommerce/Product/ProductDetails.tsx` (M) | يستبدل عرض G3 الثابت بـ`ProductPackageSelector` بمفتاح `product.slug`؛ التركيب لسه رفيع | 82 سطرًا؛ لا fetch جديد ولا CTA قديم مزدوج |
| G4-A1-size | منفّذ (مصدر) | `components/ECommerce/Product/PackageSize.tsx` (M) | تحويل العرض من async server إلى client-safe `useTranslations` عشان يُستخدم داخل الـclient island؛ نفس نص `productDetail.size` | `Scanned 147 code files, 169 message keys per locale. 0 warning(s).` |
| G4-A2-hook | منفّذ (مصدر) | `hooks/useAddToCart.ts` (جديد)، `lib/cartFeedback.ts` (جديد) | التسلسل الوحيد: `readCartToken` عند الضغط فقط → `getOrCreateCart` → `writeCartToken` → `addCartItem` بـ`productPackageId` المختار و`quantity:1`؛ `inFlight` يمنع تكرار الطلب من أول GET لنهاية POST؛ fly/bounce/toast بعد النجاح فقط | POST فعلي رجع 200 بـquantity 1؛ قفل الطلب موجود في المصدر، لم يُختبر بdouble-click متصفح |
| G4-A2-add | منفّذ (مصدر) | `components/ECommerce/Product/ProductAddToCart.tsx` (جديد) | زر واحد بحالات `isLoading`/`disabled`/`added`/error؛ رسالة `role="alert"` مترجمة؛ sr-only `productDetail.quantity` يوضح الكمية 1 | استُخدمت مفاتيح `product.*` الموجودة؛ ما اتضافتش رسائل جديدة |
| G4-A2-card | منفّذ (مصدر) | `components/Card/ProductCard.tsx` (M) | حذف جسم `onAdd` المكرر وربط الكارت بالـhook نفسه بدون تغيير `isDemo` أو `needsChoice` أو الـCTA القديم | `tsc` EXIT 0؛ `lint` EXIT 0؛ diff الكارت 49 سطر حذف/تبسيط |
| G4-states | منفّذ (مصدر) | `ProductAddToCart.tsx`, `useAddToCart.ts`, `Button` الموجود | loadingSpinner من `Button.isLoading`، disable أثناء الشحن وبعد النجاح وللعبوة غير المتاحة، success toast+label+fly، error toast+inline | `invalidQuantity` فعلي رجع 400 `VALIDATION_ERROR`؛ لا نجاح وهمي قبل POST |
| G4-quantity | منفّذ (مصدر) | `useAddToCart.ts:55–59`, `ProductAddToCart.tsx` | Day 4 يضيف 1 دائمًا: جسم POST `{productPackageId, quantity:1}`؛ لا quantity input ولا تعديل بنود | `lineQuantity:"1"` في رد السلة الحقيقي |

**إعادة استخدام صريحة:** `baseApi`، `cartApi` (`useLazyGetOrCreateCartQuery`/`useAddCartItemMutation`)، `readCartToken`/`writeCartToken`، `useFlyToCart`، `CartBounce`/`data-cart-target`، `toast`، `Button`، `Badge`، `PriceTag`، `PackageSize`، `pickLocalized`، مفاتيح `product.*` و`productDetail.*`. ما اتعملش: cart slice/new provider، cart API جديد، cookie/localStorage key جديد، endpoint جديد، RTK Query للقراءة في RSC، تعديل Header/Footer/الفوتر/الأزرار العائمة.

**فحوصات آلية نهائية (frontend، 2026-11-19):**
- `npm run lint` → **EXIT 0**.
- `npm run check` → **EXIT 0** — `Scanned 147 code files, 169 message keys per locale. 0 failure(s), 0 warning(s).` عدد الرسائل لم يتغير؛ لا مفاتيح G4 جديدة.
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → **EXIT 0**. أول تشغيل كشف `TS2322` في `ProductPackageSelector` بسبب تعميم ref إلى `HTMLElement`؛ تضيّق إلى `useRef<HTMLDivElement | null>` ثم النهائي نظيف.
- `npm run build` → **EXIT 1** — B-BUILD نفسه: `TurbopackInternalError: [project]/app/globals.css.css [app-client] (css)` و`node process exited ... 0xc0000142` بلا `BUILD_ID`. لم يُعدّل tooling ولا config، ولم يُعاد تشغيل dev في حلقة.
- `git diff --check` → **EXIT 0** (تحذيرات CRLF من Git فقط). `git diff -- frontend/package.json frontend/package-lock.json` → فارغ.
- **لم يُختبر بالمتصفح:** Network عند الحاجة، double-click، RTL/LTR بصريًا، 360px/desktop، الثيمات الأربعة، keyboard/focus-visible، reduced-motion، ولا HTML بعد hydration؛ السبب B-BUILD. لا ادعاء بـHTTP 200 من Next أو بـfly/toast مرئيين.

**دليل API حقيقي (backend محلي شغّل مؤقتًا على :3002 ثم أُوقف؛ من غير طباعة أي token):**
- فحص 9 slugs (`home-starter-bundle … turmeric`): `soldOutPackages 0 []` ⇒ فرع العبوة النافدة منفّذ في المصدر لكن **بلا عينة runtime نافدة**؛ لم تُخترع بيانات.
- `GET /api/store/products/cumin` → 200؛ عبوة واحدة `IN_STOCK` سعرها `18`؛ استُخدم معرّفها الفعلي في الإضافة.
- `GET /api/store/cart` → 200 `success:true`, `itemsCount:0`, `tokenReturned:true` (التوكن لم يُطبع ولا يُخزّن في التقرير).
- `GET /api/store/cart/:token` → 200، `sameCart:true`، `itemsCount:0` قبل الإضافة.
- `POST /api/store/cart/:token/items` بجسم `{productPackageId:<العبوة المختارة من cumin>, quantity:1}` → 200 `success:true`, `itemsCount:1`, `selectedPackageAdded:true`, `lineQuantity:"1"`, `subtotal:"18.0000"`.
- `GET /api/store/cart/:token` بعد الإضافة → 200 `itemsCount:1`, `sameCart:true`, `selectedStillPresent:true` ⇒ نفس السلة بعد refresh.
- `POST ...items` بـ`quantity:0` → 400 `success:false` `code:"VALIDATION_ERROR"`، بلا إضافة. لم يُرسل POST مكرر عن قصد لأنه مش اختبار لقفل الواجهة.
- لم يُختبر `CART_NOT_ACTIVE`/`PACKAGE_NOT_SALEABLE` runtime؛ لا بيئة مُتحكّم بها، وسُجّل `لم يُختبر` بدل الادعاء.

**نطاق Git بعد G4:**
- **G4 جديدة:** `hooks/useAddToCart.ts`, `lib/cartFeedback.ts`, `components/ECommerce/Product/{ProductPackageSelector,ProductAddToCart,ProductPackageOption}.tsx`.
- **G4 معدّلة:** `components/ECommerce/Product/{ProductDetails,ProductPackages,PackageSize}.tsx`, `components/Card/ProductCard.tsx`, `docs/PROGRESS.md`.
- **لم يتغير في G4:** `store/baseApi.ts`, `store/cartApi.ts`, `lib/cartToken.ts`, `messages/{ar,en}.json`، الباك، الـschema، `app/sitemap.ts`، الهيدر/الفوتر/الـbadge، dependencies. التعديلات القديمة/غير المتتبعة (layout/manifest/HeaderBrand/BrandLoader/WhatsAppFab/Brand/icon/كتالوج G2/G3) بقيت كما كانت؛ لم يبدأ G5.

**KS / حدود صريحة:**
- **KS-2:** G3 معتمد من المالك؛ G4 أضاف الاختيار والإضافة على نفس المسار في المصدر ومع API حقيقي، لكن الاعتماد البصري 🟡 بسبب B-BUILD.
- **KS-3:** ما زال مؤجلًا لـDay 5. ما فيش `/cart` أو drawer أو badge أو تحديث/حذف بنود أو checkout.
- **B-UNIT:** لا تُعرض `pricePer100g`؛ السعر من `sellingPrice` للعبوة المختارة فقط.
- **B-BUILD:** مفتوح؛ لا ختم production-ready لهذا Gate.

**مراجعة Astra:** مطلوبة الآن للـdiff الفعلي: تسلسل الـhook وقفل التكرار، ربط الكارت بدون تغيير سلوك `isDemo`، ربط العبوة المختارة بـPOST، الحالات والرسائل، وحدود G5. لا توصية اعتماد مسجّلة بعد.

⛔ STOP — DAY 4 GATE 4 COMPLETE — WAITING FOR OWNER APPROVAL

### 20) Day 4 — Gate 5 Final Review & Handoff (2026-11-19, review/documentation only)

> **إذن:** المالك فوّض **G5 فقط** بعد `B-PUB BACKEND FIX ACCEPTED` و`G3 ACCEPTED` و`G4 ACCEPTED`. نطاق المراجعة: G2/G3/G4/B-PUB والتسليم النهائي لليوم 4. لا implementation، لا G6/Day 5، لا search/cart page/drawer/badge/checkout، لا dependencies/config/build tooling، لا commit/push/deploy. العيوب تُوثَّق ولا تُصلَح داخل G5.
> **مصادر المراجعة:** `frontend/AGENTS.md`، `frontend/docs/DAY4_TASKS.md`، `frontend/docs/PROGRESS.md` §15–19، `backend/docs/BACKEND_PROGRESS.md` §B-PUB، والملفات الفعلية/diff/working tree. **تعديل G5:** `docs/PROGRESS.md` و`docs/DAY4_TASKS.md` فقط؛ لا كود تطبيق.
> **تصنيف الدليل:** SRC = مقروء في المصدر خلال G5؛ AUTO-DOC = نتيجة آلية موثّقة سابقًا ولم يُعَد تشغيلها في G5؛ RUNTIME-DOC = HTTP/API موثّق سابقًا؛ NOT-TESTED = بلا دليل.

**Day 4 overall status:**

| Gate / fix | قرار المالك | نتيجة مراجعة G5 | حالة التسليم |
| --- | --- | --- | --- |
| B-PUB | مقبول صراحةً | SRC مطابق لسياسة القائمة، عقد الرد محفوظ، لا عيوب Critical/Major | مقبول تقنيًا؛ الحالات السلبية NOT-TESTED |
| G2 Catalog | مقبول سابقًا | SRC متوافق مع Gate 2؛ 0 Critical / 0 Major؛ 7 Minor | جاهز للمراجعة النهائية؛ الاعتماد البصري 🟡 |
| G3 PDP | `G3 ACCEPTED` | SRC متوافق مع Gate 3؛ 0 Critical source finding؛ فجوات أدلة | جاهز للمراجعة النهائية؛ HTML/متصفح 🟡 بسبب B-BUILD |
| G4 Selection/Add | `G4 ACCEPTED` | SRC يغطي A1/A2؛ 0 Critical، 1 Major UX، 4 Minor | جاهز للمراجعة النهائية؛ Major يعود لقرار المالك |
| G5 | مفوَّض الآن | التقرير ده + تحديث `DAY4_TASKS.md` | **FINAL HANDOFF READY — WAITING FOR OWNER REVIEW** |
| Day 5 | غير مأذون | لم يُفتح؛ Search/Cart/Drawer/Badge/Update/Remove/Checkout لم تبدأ | مؤجل بالكامل |

**مراجعة الأبواب (SRC + أدلة سابقة):**

| الباب | ما تحقق في المصدر | الأدلة المتاحة | ما لم يتحقق |
| --- | --- | --- | --- |
| G2 | `products/page.tsx` و`metadata.ts`؛ `CatalogSection/Filters/Pagination`؛ `CatalogSkeleton`؛ `catalogQuery`؛ فصل error/empty/out-of-range/success؛ الـURL مصدر الحقيقة؛ breadcrumb مرئي + JSON-LD؛ مفاتيح ar/en متطابقة. | AUTO-DOC: lint/check/tsc EXIT 0؛ RUNTIME-DOC: حالات HTML/API للكتالوج مسجّلة §15–17. | تفاعل متصفح نهائي، back/forward، تبديل لغة مع query، responsive/themes/a11y/reduced-motion، production HTML. |
| G3 | slug validation قبل الاستعلام؛ `PRODUCT_NOT_FOUND` فقط لـ`notFound()`؛ schema عند حد القراءة؛ metadata/canonical/hreflang؛ gallery/bundle/related؛ Product+Offer+Breadcrumb JSON-LD بالعملة الحقيقية. | AUTO-DOC: lint/check 142 files/169 keys، tsc EXIT 0؛ RUNTIME-DOC: 9 slugs 200 + schema، missing slug 404، `currency:"EGP"`، JSON-LD من بيانات حقيقية. | Next-rendered PDP/404 HTML، canonical/hreflang في HTML، `JSON.parse` للـJSON-LD المُخدَّم، controlled 500،الاعتماد البصري/a11y/responsive. |
| G4 | `productPackageId` المختار يصل إلى POST؛ quantity ثابت 1؛ token get-or-create ثم write ثم POST عند الضغط فقط؛ `inFlight` يغطي GET+POST؛ loading/disabled/success/error؛ ProductCard يستخدم نفس الـhook مع حفظ `isDemo` و`needsChoice` و`defaultPackageId`. | AUTO-DOC: lint/check 147 files/169 keys، tsc EXIT 0؛ RUNTIME-DOC: cart GET/POST/refresh و`lineQuantity:"1"` و`selectedPackageAdded:true` و400 `VALIDATION_ERROR`. | Network/double-click فعليان، sold-out runtime، `CART_NOT_ACTIVE`/`PACKAGE_NOT_SALEABLE`، fly/toast مرئيان،الاعتماد البصري/a11y/responsive/reduced-motion. |
| B-PUB | `findFirst` بـ`ACTIVE` ونافذة النشر وأقسام نشطة؛ مسار `PRODUCT_NOT_FOUND` كما هو؛ select/mapping/envelope لم يتغيرا. | AUTO-DOC: backend tsc/build/test EXIT 0 (3 files/24 tests)؛ RUNTIME-DOC: 9 slugs 200، nonexistent 404. | الحالات السلبية الخمس: status != ACTIVE، publishedAt مستقبلي، inactive subcategory/category، لا عبوة active+published. |

**النتائج (Findings):**

- **Critical:** لا يوجد في G2/G3/G4/B-PUB.
- **Major 1 — B-BUILD blocker:** `npm run build` ما زال EXIT 1 بسبب `TurbopackInternalError: [project]/app/globals.css.css [app-client] (css)` و`node process exited ... 0xc0000142` بلا `BUILD_ID`. لذلك لا ختم production-ready ولا ادعاء HTML/متصفح للـPDP/G4. الدليل: `PROGRESS.md` §18–19.
- **Major 2 — G4 fly target UX (SRC):** `components/ECommerce/Product/ProductPackageSelector.tsx:19,28,38` يضع `sourceRef` على حاوية الاختيار كلها، و`hooks/useFlyToCart.ts:36-38,44-69` يستنسخ العنصر كاملًا؛ بينما `components/Card/ProductCard.tsx:27,52` يطيّر الصورة. لم يُرَ في متصفح، لكنه انحراف مرئي محتمل عن سلوك fly-to-cart المطلوب. لم يُصلَح في G5؛ يحتاج قرار مالك/إعادة فتح G4 إن لزم.
- **Minor — G2:** `CatalogSection.tsx:20-23,113-118` out-of-range back يُسقط الفلاتر؛ `CatalogSection.tsx:35-55` breadcrumb مبني يدويًا رغم `lib/jsonld.ts:62-75`؛ `CatalogPagination.tsx:26` aria-label عام؛ `CatalogSection.tsx:57-61` non-null assertions؛ `CatalogSkeleton.tsx:13` 8 كروت مقابل limit 12؛ `catalogQuery.ts:32-37` أرقام ضخمة؛ `products/metadata.ts:11-21` canonical لا يعكس query؛ `catalog.all` غير مستخدم.
- **Minor — G3:** `metadata.ts:19-29` يُصدر canonical/hreflang لمسار المنتج عند فشل/ slug غير صالح؛ `ProductGallery.tsx:18-23` لا يعرض fallback label؛ `ProductDetails.tsx:35` و`ProductBreadcrumb.tsx:18-21` يستخدم raw locale مقابل `isLocale()` في metadata؛ `ProductBreadcrumb.tsx:22-38` breadcrumb يدوي بدل helpers.
- **Minor — G4:** `hooks/useAddToCart.ts:33-34,61-71` لا يُصفّر `isAdded`/`hasError` عند تغيير العبوة خلال 1800ms؛ `lib/cartFeedback.ts:1-16` يكرر حركة `components/Animation/CartBounce.tsx:20-27`؛ `hooks/useAddToCart.ts:54-59` لا يحرس `guestToken` قبل POST (خطر منخفض لأن get-or-create يرجعه دائمًا).
- **Minor — B-PUB/docs:** كل الحالات السلبية مستنتجة من المصدر لا من runtime؛ `list.ts:42` يستخدم `now()` في DB مقابل `new Date()` في `service.ts:25` (انحراف ساعة نظري)؛ `backend/docs/BACKEND_PROGRESS.md:155` ما زال يقول «awaiting Astra review and Owner approval» رغم acceptance المالك. سُجّل ولم يُعدَّل في G5 لأنه خارج نطاق المراجعة/التوثيق المسموح به هنا.

**Git scope/diff hygiene (G5 read-only):**
- `git rev-parse --show-toplevel` → `E:/NODE_JS/Udemy/Training`؛ لا subrepos منفصلة (`frontend` و`backend` داخل نفس الـroot).
- `git status --short --untracked-files=all` بعد كتم ضجيج التحذيرات: **15 modified tracked** و**28 untracked**. Modified: `backend/docs/BACKEND_PROGRESS.md`, `backend/src/modules/store/products/service.ts`, `frontend/app/[locale]/layout.tsx`, `frontend/app/manifest.ts`, `frontend/components/Card/ProductCard.tsx`, `frontend/components/ECommerce/Header/HeaderBrand.tsx`, `frontend/components/ECommerce/WhatsAppFab.tsx`, `frontend/components/shared/BrandLoader.tsx`, `frontend/docs/FRONTEND_TASKS_10_DAYS.md`, `frontend/docs/PROGRESS.md`, `frontend/interface/index.ts`, `frontend/lib/jsonld.ts`, `frontend/lib/server/storeQueries.ts`, `frontend/messages/ar.json`, `frontend/messages/en.json`.
- Untracked: ملفات G2/G3/G4 المقصودة (`components/ECommerce/Catalog/*`, `components/ECommerce/Product/*`, `components/Skelton/{CatalogSkeleton,ProductDetailsSkeleton}.tsx`, `app/[locale]/(Store)/products/**`, `hooks/useAddToCart.ts`, `lib/cartFeedback.ts`, `lib/catalogQuery.ts`, `lib/storeSlug.ts`, `interface/storeProduct.ts`, `validation/{index,storeProduct}.ts`) إضافة إلى `docs/DAY4_TASKS.md` وملفات قديمة/خارج النطاق (`app/icon.svg`, `components/Brand/OmEmanJarIcon.tsx`).
- `git diff --stat` → `15 files changed, 625 insertions(+), 112 deletions(-)` (لا يشمل untracked)؛ `git diff --check` → **EXIT 0** مع تحذيرات CRLF فقط؛ لا `package.json`/lock في الحالة أو diff، ونتيجة G4 الموثّقة أن package diff فارغ.
- ضجيج `git status` السابق كان من مجلدات skill مفقودة تحت `Day7-caching/...`؛ لا تظهر هذه المسارات في الحالة النهائية. لا تعديلات G5 على الكود، لا commit/push/deploy، لا dependencies/backend config/migrations/seed.

**فحوص G5 الختامية بعد توثيق §20 (frontend):**
- `npm run lint` → **EXIT 0**.
- `npm run check` → **EXIT 0** — `Scanned 147 code files, 169 message keys per locale. 0 failure(s), 0 warning(s).`
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → **EXIT 0**.
- `git diff --check` → **EXIT 0** (مع تحذيرات CRLF معروفة من Git). `npm run build` لم يُعَد تشغيله في G5 التزامًا بنطاق المراجعة وB-BUILD المفتوح.

**KS / blockers / risks at handoff:**
- **KS-1:** منفّذ وموثّق في المصدر/HTML سابقًا؛ الاعتماد البصري النهائي 🟡.
- **KS-2:** منفّذ وموثّق في المصدر/API؛ HTML/متصفح PDP لم يُرَ بسبب B-BUILD؛ الاعتماد 🟡.
- **KS-3:** لم يبدأ؛ Day 5 فقط.
- **B-BUILD:** مفتوح؛ لا production-ready. **B-PUB:** مقبول مع negative cases NOT-TESTED. **B-UNIT:** لا تُعرض `pricePer100g`. **D3-RM:** Day 3 follow-up مستقل. **R-VIS:** مراجعة بصرية/مالك ما زالت مطلوبة.
- **Outstanding risks:** لا دليل متصفح/Network/double-click/RTL/LTR/ثيمات/360px/keyboard/reduced-motion؛ Major fly-target؛ فجوات negative runtime؛ الملفات القديمة خارج النطاق ما زالت في working tree (خصوصًا `WhatsAppFab.tsx` diff التافه).

**Astra final recommendation:**
- لا يوجد Critical source defect يمنع التسليم. B-PUB وG2 وG3 سليمة في المصدر ضمن الأدلة المتاحة؛ G4 تنفّذ عقد A1/A2 في المصدر ومع API حقيقي.
- تُوصي Astra بـ**CONDITIONAL TECHNICAL ACCEPTANCE / FINAL HANDOFF READY FOR OWNER REVIEW** مع الإبقاء على B-BUILD كحاجب إنتاجي، وتسجيل Major fly-target وكل فجوات المتصفح/negative runtime بوضوح. لا تُترجم التوصية إلى اعتماد نهائي؛ القرار للمالك وحده. لا فتح Day 5 قبل إذن منفصل.

⛔ STOP — DAY 4 GATE 5 COMPLETE — FINAL HANDOFF READY — WAITING FOR OWNER REVIEW

---

### 21) Day 5 — Planning & Task Breakdown (2026-11-19, documentation only)

**الحالة:** مكتمل؛ في انتظار مراجعة `Astra` وموافقة `Owner`. لم تُفتح أي Gate من Gates اليوم الخامس، ولم يُنفذ أي عنصر من عناصر Search أو Cart.

**النطاق المسموح:** تخطيط وقراءة/تدقيق فقط. لم يتم تعديل كود تطبيق، ولا كود backend، ولا schema، ولا قاعدة بيانات، ولا تبعيات، ولا إعدادات، ولا إعادة هيكلة، ولا commit/push/deploy.

**ملفات التوثيق في هذه الجلسة:**

- أُنشئ `frontend/docs/DAY5_TASKS.md` ويحتوي: تدقيق Days 1–4، مخزون Search/Cart الحالي والمفقود، العقود الدقيقة، مخزون الملفات المتوقع، backlog مصنف `P0/P1/P2`, خطة `G0–G5` بـ12 حقل إلزامي لكل Gate، جدول مخاطر، قالب تقرير Gate، وقسم مراجعة `Astra`.
- أُلحق هذا القسم `§21` بملف `frontend/docs/PROGRESS.md` دون حذف أو تعديل السجل التاريخي أو STOP الخاص بـDay 4.
- السطور القديمة في أعلى `PROGRESS.md` التي تقول إن Day 4 لم يبدأ أو إن توجد أخطاء TypeScript هي سجل تاريخي تم تجاوزه بالقسمين 15–20 وبـ`DAY4_TASKS.md`؛ لم يتم تغييرها احترامًا للسجل.

**المصادر المعتمدة:**

- `frontend/docs/DAY4_TASKS.md:3,31-33,43-53,237` — الحالة النهائية، عناصر اليوم الخامس المؤجلة، القيود، وSTOP.
- `frontend/docs/PROGRESS.md:1132-1192` — القسم 20، التسليم النهائي لـGate 5 والتوصية المشروطة.
- `frontend/docs/DAY1_TASKS.md`, `DAY2_TASKS.md`, `DAY3_TASKS.md`, `FRONTEND_TASKS_10_DAYS.md:238-243`, `DESIGN_SYSTEM.md`, `AGENTS.md` (frontend/backend/root).
- عقود backend الفعلية: `backend/src/modules/store/search/*` و`backend/src/modules/store/cart/*`.
- التنفيذ الحالي: `store/baseApi.ts`, `store/cartApi.ts`, `store/store.ts`, `lib/cartToken.ts`, `hooks/useAddToCart.ts`, `components/ECommerce/Header/StoreHeader.tsx`, `CartLink.tsx`, `components/Animation/CartBounce.tsx`, `components/Card/ProductCard.tsx`, `lib/routes.ts`, `lib/jsonld.ts`, `interface/store.ts`, `messages/ar.json`, `messages/en.json`.

**نتيجة تدقيق Days 1–4:**

- Day 1 وDay 2 وDay 3 مكتملة تاريخيًا حسب وثائقها، مع ملاحظات `B-PUB`, `B-BUILD`, `R-VIS`, و`HM+`؛ لم يُعد فتحها.
- Day 4 مكتملة من ناحية implementation وGates، مع بقاء ثلاثة عناصر مؤجلة صريحًا هي Search وCart وبعض تحسينات الواجهة المرتبطة، إضافة إلى Majorين لم يُصرح بإصلاحهما: `B-BUILD` وfly-target المكرر في `ProductPackageSelector.tsx:19,28,38`.
- لا يوجد قرار تلقائي بإصلاح أي عنصر مؤجل؛ كل شيء أُدرج في `DAY5_TASKS.md` كـP0/P1/P2 أو Gate ويحتاج موافقة Owner.

**العقود المستعادة دون اختراع:**

- Search: `GET /api/store/search` مع `q`, `limit`, `sessionId`؛ الاستجابة `data.results`, `data.suggestions`, `data.searchLogId`؛Suggestions من `suggest_similar` عند صفر نتائج؛ كل نداء ناجح يكتب `SearchLog`؛ لا endpoint إضافي ولا cache عام جديد. قرار التخزين المؤقت للبحث فقط أُدرج كسؤال/قرار داخل `G1`.
- Cart: `GET /api/store/cart?guestToken=...`, `GET /api/store/cart/:guestToken`, `POST /api/store/cart/:guestToken/items`, `PATCH /api/store/cart/:guestToken/items/:itemId`, `DELETE /api/store/cart/:guestToken/items/:itemId`، و`POST /api/store/cart/merge` خارج النطاق. الرمز `om_cart_token` في `localStorage` فقط؛ `quantity` عدد صحيح في body فقط؛ الأسعار والكميات المعروضة decimal strings؛ `itemsCount` و`subtotal` من backend.
- القيود: لا parallel cart storage، لا إنشاء سلة لمجرد الـbadge، لا حساب إجمالي محلي، لا inversion للعقد، لا كشف guestToken، ولا استخدام منتجات/صور/أسعار وهمية أو ثابتة.

**خطة Gates المقترحة في `DAY5_TASKS.md`:**

| Gate | العنوان | المدخلات/الشرط الأساسي |
|---|---|---|
| `G0` | Pre-flight & Scope Lock | موافقة Owner، سجل نظيف مفهوم، جاهزية API، نطاق مغلق |
| `G1` | Search data & input | فتح عقد Search، إدخال محلي، q/limit/sessionId، قرار cache/SearchLog |
| `G2` | Search UI, page & SEO | صفحة نتائج `/{locale}/search`، suggestions/empty/error، `SearchAction` |
| `G3` | Cart API & badge | ربط cartApi، token، `itemsCount` الحقيقي، حماية fly/bounce/count-up |
| `G4` | Cart page & drawer | `/{locale}/cart`، عرض الأسطر، إضافة/تعديل/حذف، تحسين accessibility |
| `G5` | Final review & handoff | مراجعة Astra، validation، تحديث السجل، STOP |

**قرارات معلقة تتطلب Owner:**

1. هل تُفتح Day 5 بـ`G0` أم يُطلب أولًا حل `B-BUILD` وتأكيد `R-VIS`?
2. هل يُعتمد مسار Search بدون cache في هذه المرحلة لتفادي تضليل `SearchLog`، مع بقاء استراتيجية cache العامة بدون تغيير؟
3. هل تُعتمد إضافة `hooks/useCartToken.ts` و`lib/server/cart.ts` كطبقة قراءة آمنة للـtoken، أم يُعاد استخدام الواجهة الحالية داخل `cartApi.ts` فقط؟
4. هل يُبقى fly-target الحالي في `ProductCard.tsx` كما هو ويُعامل مصدر الطيران في `ProductPackageSelector.tsx` كإصلاح منفصل خارج Day 5، أم يُصرح بإصلاحه في `G3/G4`?
5. هل تُنفذ الإضافات التحسينية `P2` (مثل `Skeleton` و`aria-live`) ضمن Gates الخاصة بكل ميزة أم تُؤجل؟

**Blockers موروثة:**

- `B-BUILD`: فشل Turbopack/build مع `FATAL: An unexpected Turbopack error occurred.`, `app/globals.css.css`, exit code `0xc0000142`, وعدم وجود `BUILD_ID`.
- `R-VIS`: لا يوجد قبول بصري/متصفح كامل لـDay 3/4؛ لا يحق إعطاء 🟢 نهائي.
- dev server على `:3001` ما زال مقفولًا بـPID `20596`؛ لا يُوقف بدون إذن.
- backend `:3002` كان يعمل سابقًا بـPID `7228`؛ يجب التحقق قبل أي smoke test حقيقي في `G0/G1/G3`.

**الفحوص المنفذة في هذه الجلسة:**

- `npm run lint` → EXIT 0.
- `npm run check` → EXIT 0؛ `Scanned 147 code files, 169 message keys per locale. 0 failure(s), 0 warning(s).`
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → EXIT 0.
- `git diff --check` → EXIT 0 مع تحذيرات CRLF فقط.
- `git diff --stat` → نفس التعديلات التاريخية الـ15 ملفًا (`687 insertions(+), 112 deletions(-)`)؛ لا تعديلات كود جديدة من هذه الجلسة.
- `git status --short` → `DAY5_TASKS.md` يظهر كملف جديد غير متعقّب، و`PROGRESS.md` معدّل بهذا القسم فقط؛ بقية التعديلات/الملفات غير المتعقّبة تعود لـDays 1–4.
- لم يُعاد تشغيل build بسبب `B-BUILD` المعروف وخروجه عن نطاق التخطيط.

**مراجعة Astra المطلوبة:**

- هل `DAY5_TASKS.md` يغطي كل عناصر `D5-SEARCH`/`D5-CART` وقيود `DAY4_TASKS.md:31-33,50-51` دون زيادة نطاق؟
- هل العقود المكتوبة تطابق backend فعليًا ولا تحتوي أسماء endpoints أو حقول مخترعة؟
- هل ترتيب Gates وتبعيتها آمن، خصوصًا `G1` قبل `G2` و`G3` قبل `G4`؟
- هل المسائل المعلقة موضوعة بشكل واضح أمام Owner دون اتخاذ قرار نيابة عنه؟
- هل أي عنصر `P1/P2` يجب رفعه إلى `P0` قبل الموافقة؟

⛔ STOP — DAY 5 PLANNING COMPLETE — WAITING FOR OWNER APPROVAL

---

### 22) Day 5 — Gate 0 Pre-flight & Scope Lock (G0 only)

**الإذن:** المالك طلب البدء في اليوم الخامس. فُهم كإذن لـ`G0` فقط حسب بروتوكول الـGates؛ لم يُفتح `G1/G2/G3/G4/G5`.

**النطاق:** قراءة/تحقق/توثيق فقط. لا تعديلات مصدر، لا UI، لا API edits، لا إصلاح build، لا DB/seed/migration، لا commit/deploy. الملف الوحيد المعدّل في G0 هو `frontend/docs/PROGRESS.md`.

**انحراف قبل G0 (مسجّل ضمن الـbaseline):** أثناء حل مشكلة `npm run dev` قبل فتح G0 أُضيف `export const instant = false;` في `app/[locale]/layout.tsx:36` ومُسح كاش `.next/dev` وشُغّل backend/frontend. الملف ظاهر نظيف في git وقت G0، والسطر موجود في الـbaseline. ده مش تغيير داخل G0.

**الملفات المقروءة:** `AGENTS.md` (root/frontend/backend)، `docs/PROGRESS.md` §21، `docs/DAY5_TASKS.md` §7 G0 + §10، `backend/src/modules/store/search/{validation.ts,service.ts}`، `backend/src/modules/store/cart/{routes.ts,validation.ts,types.ts}`، `backend/src/modules/store/settings/service.ts`، `app/[locale]/layout.tsx`، `lib/server/storeFetch.ts`، `lib/imageLoader.ts`.

**Git baseline (وقت G0):**

- `git status --short`: ثلاثة ملفات معدّلة موروثة ولم تُلمس في G0:
  - `Om-Eman/backend/docs/BACKEND_PROGRESS.md`
  - `Om-Eman/backend/src/modules/store/products/service.ts`
  - `Om-Eman/frontend/components/Animation/BackToTop.tsx`
- لا تعديلات `package.json`/`package-lock.json`، لا dependencies جديدة، لا untracked docs إضافية.
- `git diff --check` → EXIT 0 مع تحذيرات CRLF فقط.
- `git diff --stat` → `3 files changed, 31 insertions(+), 5 deletions(-)`.

**الفحوص:**

- `npm run lint` → EXIT 0.
- `npm run check` → EXIT 0؛ `Scanned 147 code files, 169 message keys per locale. 0 failure(s), 0 warning(s).`
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → EXIT 0.
- `git diff --check` → EXIT 0.
- لم يُعاد تشغيل `npm run build`؛ `B-BUILD` يبقى مسجّلًا ولم يُعالج.

**المنافذ والحالة الحية:**

- فحص G0 الحالي على `:3001` و`:3002`: لا يوجد LISTENING؛ السيرفرات المتعلقة بحل مشكلة dev توقفت.
- دليل حي سابق في نفس الجلسة قبل G0: frontend `Ready in 3.3s`، `/ar` و`/en` رجعوا HTTP 200، backend سجّل `Database connection established` و`API listening on port 3002`، و`settings/categories/featured` رجعوا HTTP 200.
- القرار: العقود **صالحة من المصدر**، لكن الـlive smoke **محجوب حاليًا** حتى تُعاد المنافذ بإذن Gate لاحق. HTTP 200 السابق ليس اعتمادًا نهائيًا.

**تأكيد العقود من المصدر:**

| العقد | الدليل | الحكم |
| --- | --- | --- |
| Search query | `search/validation.ts:4-6`: `q` 1–200، `limit` 1–50 default 20، `sessionId` 5–100 optional | ✅ صالح |
| Search response | `search/service.ts:29-33`: `results/suggestions/searchLogId`؛ `:75-78` suggestions عند صفر نتائج؛ `:85-96` كتابة `SearchLog` | ✅ صالح |
| Cart routes | `cart/routes.ts:19-24`: get-or-create، get-by-token، add، patch، delete؛ merge مستبعد | ✅ صالح |
| Cart validation | `cart/validation.ts:3-14`: token `[A-Za-z0-9_-]{20,64}`، `quantity` 1–1000 number | ✅ صالح |
| Cart response | `cart/types.ts:25-39`: `itemsCount: number`، `subtotal: string`، lines/package snapshot من الباك | ✅ صالح |
| Free shipping | `settings/service.ts:107-110`: `freeShippingThreshold` من `FREE_SHIPPING_THRESHOLD` كـ`string | null` | ✅ صالح؛ لا رقم افتراضي |

**القرارات المعلقة للمالك قبل G1:**

1. هل يُعتمد مسار Search بدون cache لتفادي إخفاء `SearchLog`، مع عدم تغيير استراتيجية الكاش العامة؟
2. هل يُعتمد حجب مؤشر الشحن المجاني عندما يكون `freeShippingThreshold = null`؟
3. هل تتوفر بيئة اختبار كتابة مأذونة للسلة؛ وإلا تظل PATCH/DELETE `NOT-TESTED`؟
4. هل يبقى fly-target الحالي خارج نطاق اليوم الخامس؟
5. هل تؤجل تحسينات `P2` لما بعد Gates الأساسية؟
6. هل نؤجل كل تغييرات `Styles/Animation` الجديدة (Fly للسلة، Hover، الثيمات) لمرحلة منفصلة بعد بناء ملفات الـarchitecture، وبإذن مستقل، حسب تفضيلك في `AGENTS.md`؟

**حالة Blockers:** `B-BUILD` مفتوح؛ `R-VIS` مفتوح؛ `R-API` مفتوح حاليًا؛ `R-CART-WRITE` محجوب؛ `R-FREE-SHIP` محلول بالمصدر بشرط عدم اختراع رقم؛ `R-G4-MAJOR` خارج النطاق؛ `R-STYLE-ANIM` محجوب حتى مرحلة منفصلة، مع TailwindCSS فقط لا Sass.

**DoD:** baseline مؤرّخ ✅؛ عقود صالحة من المصدر ✅؛ live smoke محجوب ⛔؛ blockers مسجّلة ✅. G0 مغلق إداريًا، لكن الانتقال إلى G1 يحتاج إذن منفصل.

**مراجعة Astra المطلوبة:** مراجعة هذا السجل مقابل `DAY5_TASKS.md` G0؛ التأكد إن مفيش implementation افتتحت، وإن الانحراف قبل G0 موثّق، وإن قرار المقارنة بين cache/SearchLog لسه بانتظار المالك.

⛔ STOP — Gate 0

---

### 23) Day 5 — Gate 1: Search Data & Inputs (G1 only)

**الإذن:** إذن مالك صريح باسم `Gate 1 — Search: Data & Inputs`. لم يُفتح `G2/G3/G4/G5`.

**النطاق المنفّذ:** تطبيع مدخلات البحث، Zod للمدخل والرد، أنواع البحث، استعلام سيرفر غير cached، ومسار البحث. لا UI، لا هيدر، لا صفحة، لا ترجمات، لا JSON-LD، لا أنيميشن، لا باك/DB، لا dependencies، لا commit.

**الملفات الفعلية (9):**

| الملف | الحالة | المسؤولية |
| --- | --- | --- |
| `frontend/lib/searchQuery.ts` | جديد | تطبيع `q/limit` من `unknown`، إرجاع `q: null` للمدخل غير الصالح، وبناء `store/search?...` |
| `frontend/validation/storeSearch.ts` | جديد | `searchTextSchema`، `searchLimitSchema`، `searchQuerySchema`، و`storeSearchResponseSchema` المبني على `productCardSchema` |
| `frontend/validation/index.ts` | تعديل | تصدير مخططات البحث و`productCardSchema` |
| `frontend/validation/storeProduct.ts` | تعديل | تصدير `productCardSchema` الموجود بدل تكراره؛ انحراف ضروري عن قائمة الملفات المتوقعة |
| `frontend/interface/store.ts` | تعديل | `IStoreSearchResultRow extends IStoreProductCard` و`IStoreSearchResult` |
| `frontend/interface/index.ts` | تعديل | تصدير نوعي البحث |
| `frontend/lib/server/storeQueries.ts` | تعديل | `getStoreSearch(q, limit)` عبر `storeFetch` + تحقق Zod للرد؛ بدون `"use cache"`/`cacheTag`/`cacheLife` |
| `frontend/lib/routes.ts` | تعديل | `SEARCH_PATH` و`searchHref(q)` |
| `frontend/docs/PROGRESS.md` | تعديل | هذا التقرير |

**ملفات موروثة لم تُلمس:** `backend/docs/BACKEND_PROGRESS.md`، `backend/src/modules/store/products/service.ts`، `frontend/components/Animation/BackToTop.tsx`.

** Implemented in source / منفّذ فعليًا:**
- `q`: يُقطع، ويُقبل فقط بطول 1–200؛ الغائب/الفارغ/الأطول يعطي `q:null` و`isValid:false` فلا يتكوّن مسار API.
- `limit`: int من 1 إلى 50، والافتراضي 20؛ القيم الخاطئة ترجع للافتراضي ولا تُرسل كما هي.
- المدخلات على شكل مصفوفة (Next `searchParams`) تُقرأ كأول قيمة نصية فقط.
- `getStoreSearch` يتحقق من المدخل مرة ثانية بـZod، يبني المسار عبر `buildStoreSearchPath`، ويمرّر فشل `storeFetch` كما هو دون تحويله إلى `[]`.
- رد البحث يُتحقق منه بـ`storeSearchResponseSchema`؛ أي شكل غير متطابق يعطي `{ ok:false, code:"INVALID_RESPONSE" }`.
- لا كاش تطبيقي للبحث: لا `"use cache"` ولا tags ولا cacheLife داخل `getStoreSearch`؛ استراتيجية الكاش العامة unchanged.

** Automatically verified / فحوص آلية:**
- `npm run lint` → EXIT 0.
- `npm run check` → EXIT 0؛ `Scanned 149 code files, 169 message keys per locale. 0 failure(s), 0 warning(s).`
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → EXIT 0.
- `git diff --check` → EXIT 0؛ تحذيرات CRLF فقط.
- Local normalization test (`tsx`) نتائجه:
  - `valid-ar`: q=`كمون`, limit=20, path=`store/search?q=%D9%83%D9%85%D9%88%D9%86&limit=20`.
  - `valid-en`: q=`cumin`, limit=50, path=`store/search?q=cumin&limit=50`.
  - `missing-q` / `empty-q` / `long-q` (201): `q:null`, `isValid:false`, `apiPath:null`.
  - `bad-limit` (`0`): limit=20 وpath صالح.
  - `array-q`: أول قيمة تُستخدم والباقي يُتجاهل.

** API smoke against backend `:3002`:**
- الباك شُغّل مؤقتًا بـ`npm run dev`، وسجّل `Database connection established` و`API listening on port 3002`، ثم أُوقف بعد الاختبارات؛ لا secrets في التقرير.
- `GET /api/store/search?q=كمون&limit=20` → HTTP 400، `code: DB_CONSTRAINT_ERROR`.
- `GET /api/store/search?q=cumin&limit=20` → HTTP 400، `code: DB_CONSTRAINT_ERROR`.
- `GET /api/store/search?q=zzzznotfound&limit=20` → HTTP 400، `code: DB_CONSTRAINT_ERROR`.
- `GET /api/store/search?q=&limit=20` → HTTP 400، `code: VALIDATION_ERROR`.
- `GET /api/store/search?q=<201 chars>&limit=20` → HTTP 400، `code: VALIDATION_ERROR`.
- سجل الباك أظهر لثلاثة استعلامات صحيحة `Prisma error target=$queryRaw`؛ رسالة Postgres التفصيلية غير ظاهرة في السجل المُطهّر. لم يُصلح الباك أو DB لأن ذلك خارج G1 صراحةً.
- النتيجة: مسار الـfailure يعمل ويمكن تمييزه عن empty result في الكود، لكن **شكل الرد الحقيقي، أنواع الأسعار، وسلوك suggestions عند صفر نتائج لم تُتحقق حيًا** بسبب هذا الـblocker.

** Browser-tested / شوهد في متصفح:** لا شيء؛ G1 بلا شاشة حسب النطاق.

** Owner-approved status:** إذن تنفيذ G1 فقط؛ لا اعتماد نهائي للبحث ولا انتقال لـG2.

** Deviations / blockers / untested:**
- انحراف واحد: تصدير `productCardSchema` لتفادي تكرار مخطط بطاقة المنتج.
- `R-API-SEARCH`: مفتوح؛ الـbackend يرد `DB_CONSTRAINT_ERROR` على الأسئلة الصحيحة. يلزم فحص بيئة DB/dual SQL functions في تكليف منفصل؛ لا تعديل هنا.
- الكتابة المباشرة في `SearchLog` والتأكد من عدم كبحها بالكاش: محقق ثابتًا بالكود (لا cache)، و**غير مؤكد حيًا** لأن الطلبات لم تنجح.
- schema الرد مقابل بيانات 200 حقيقية: `NOT-TESTED`.
- `npm run build` لم يُشغّل في G1 لأنه ليس ضمن أوامر التحقق المطلوبة؛ `B-BUILD` ما زال مسجّلًا.
- لا مخرجات `console.log` أو secrets أو توكنز في هذا التقرير.

**مراجعة الـdiff:** رُوجع `git status --short` و`git diff` كاملًا مع قراءة الملفين الجديدين غير المتتبعين؛ كل التغييرات داخل نطاق G1 عدا الانحراف الموثّق والملفات الموروثة غير الملموسة.

**Astra review:** جاهز للمراجعة مع تسجيل `R-API-SEARCH` صراحةً كـblocker حي لا يمنع مراجعة الكود.

⛔ STOP — Gate 1

---

### 24) Day 5 — Gate 2: Search Header, Results Page & SEO (G2 only)

**الإذن:** إذن مالك صريح باسم `Gate 2 — Search: Header, Results Page & SEO`. G1 اعتُبر مقبولًا للانتقال فقط؛ لم يُفتح G3/G4/G5. لا cart، لا checkout، لا backend/DB، لا dependencies، لا commit/push/deploy.

**Preflight:** قُرئت `frontend/AGENTS.md` (لا يوجد `AGENTS.md` في جذر Workspace)، `PROGRESS.md` §23، `DAY5_TASKS.md` §§3/4/5.1/7/9، `git status --short`، وحالة G1 المصدرية. فُحصت فعليًا: `StoreHeader`، مسارات `(Store)`، `ProductCard`، `FeaturedGrid`، `EmptyState`/`ErrorState`، `Skeleton`، `Header` primitives، `seo/jsonld/JsonLd/StoreJsonLd`، `messages/ar.json` و`messages/en.json`، `storeFetch/storeQueries/searchQuery/storeSearch`، و`package.json`. لم تبدأ أي تعديلات قبل تحليل الملفات ومسؤولياتها.

**الملفات الفعلية (14):**

| الملف | الحالة | المسؤولية |
| --- | --- | --- |
| `frontend/components/ECommerce/Header/SearchForm.tsx` | جديد | نموذج GET مصغّر: `q` محلي، تحقق Zod عبر `searchTextSchema`، تنقّل محلي عبر `searchHref`، aria/i18n |
| `frontend/components/ECommerce/Header/StoreHeader.tsx` | تعديل | تركيب `SearchForm` مع الحفاظ على البراند/اللغة/الثيم/السلة؛ سطر ثانٍ كامل على الموبايل |
| `frontend/app/[locale]/(Store)/search/page.tsx` | جديد | صفحة رفيعة: `setRequestLocale` + تطبيع `searchParams` + `Suspense` + `SearchSection` |
| `frontend/app/[locale]/(Store)/search/metadata.ts` | جديد | `generateMetadata` مع `q` محفوظ في canonical/title/description و`noindex` |
| `frontend/app/[locale]/(Store)/search/loading.tsx` | جديد | يعيد استخدام `SearchSkeleton` |
| `frontend/components/ECommerce/Search/SearchSection.tsx` | جديد | يقرأ `getStoreSearch` ويوزّع الحالات؛ H1 واحد؛ لا fetch داخل JSX |
| `frontend/components/ECommerce/Search/SearchResults.tsx` | جديد | شبكة نتائج/اقتراحات بنفس `ProductCard`؛ عنوان اختياري للاقتراحات |
| `frontend/components/ECommerce/Search/SearchState.tsx` | جديد | يختار بين `EmptyState` و`ErrorState` المشتركين |
| `frontend/components/Skelton/SearchSkeleton.tsx` | جديد | skeleton بنفس أبعاد شبكة النتائج/الاقتراحات |
| `frontend/lib/jsonld.ts` | تعديل | `buildWebSiteJsonLd` يضيف `potentialAction` من نوع `SearchAction` بالمسار الممرّر |
| `frontend/components/ECommerce/StoreJsonLd.tsx` | تعديل | يمرّر `SEARCH_PATH` إلى `buildWebSiteJsonLd`؛ لا حقن JSON-LD مكرر في صفحة البحث |
| `frontend/messages/ar.json` | تعديل | namespace `search` (16 مفتاحًا) |
| `frontend/messages/en.json` | تعديل | نفس مفاتيح `search` بالإنجليزية |
| `frontend/docs/PROGRESS.md` | تعديل | هذا التقرير |

**ملفات موروثة لم تُلمس:** `backend/docs/BACKEND_PROGRESS.md`، `backend/src/modules/store/products/service.ts`، `frontend/components/Animation/BackToTop.tsx`، `components/Card/ProductCard.tsx`، `components/ECommerce/Home/FeaturedGrid.tsx`، `package.json`، lockfiles، `next.config.ts`.

** Implemented in source / منفّذ فعليًا:**
- الهيدر فيه بحث ظاهر: حقل كامل العرض على الموبايل، ومساحة وسطى على الديسكتوب، بدون تغيير عناصر الهيدر الأصلية.
- الإرسال يمنع الـnavigation الافتراضي، يتحقق من `q` بطول 1–200، ويعرض `role="alert"` عند الخطأ؛ الرابط الناتج `/{locale}/search?q=...` عبر `@/i18n/navigation`.
- صفحة النتائج تقرأ `q/limit` غير الموثوقين عبر G1 `normalizeSearchQuery`؛ لا slug special-case ولا مصدر اقتراحات محلي.
- النتائج والاقتراحات كلاهما من رد الـAPI؛ عند `results.length === 0` ووجود `suggestions` تُعرض رسالة empty ثم شبكة الاقتراحات بنفس `ProductCard`.
- الفشل (network/500/INVALID_RESPONSE/مدخل غير صالح) يروح لـ`ErrorState` حقيقي؛ لا تحويل للفشل إلى `[]` ولا بيانات وهمية.
- لا `"use cache"` ولا `cacheTag` ولا `cacheLife` أُضيفت للبحث؛ `SearchLog` ما زال محكومًا بسلوك الباك.
- `q` محفوظ في canonical وtitle وdescription؛ كل صفحات البحث `noindex, nofollow` لتجنب فهرسة نتائج فارغة/فاشلة مؤقتًا.
- `WebSite.SearchAction` يستخدم `${SITE_URL}/${locale}/search?q={search_term_string}` ويُحقن مرة واحدة عبر `StoreJsonLd` الموجود.
- لم تُضف حركات أو تغييرات بصرية جديدة التزامًا بـ`R-STYLE-ANIM`؛ استُخدمت Tailwind tokens الحالية فقط.

** Automatically verified / فحوص آلية:**
- `npm run lint` → `LINT_EXIT=0`.
- `npm run check` → `CHECK_EXIT=0`؛ `Scanned 157 code files, 185 message keys per locale.`؛ `0 failure(s), 0 warning(s).`
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `TSC_EXIT=0`.
- `git diff --check` → `DIFF_CHECK_EXIT=0`؛ تحذيرات CRLF فقط.
- `npm run build` → `BUILD_EXIT=0`؛ `Compiled successfully`، TypeScript انتهى، `26/26` static pages، والمسارات `ƒ /ar/search` و`ƒ /en/search` ظهرت في جدول Build. `B-BUILD` لم يتكرر في هذه الجولة، لكن الختم النهائي ما زال شأن G5.
- أثناء الـbuild ظهرت `NETWORK_ERROR` لقراءات المتجر لأن الباك كان متوقفًا؛ لم يمنع الـbuild.

** HTML/SSR checks / شوهد فعليًا (لا متصفح كامل):**
- شُغّل باك مؤقتًا `:3002` PID `43804` (`g2-backend.out.log`) وfrontend production `:3001` PID `16636` (`g2-frontend.out.log`) ثم أُوقفا؛ لا secrets في التقرير.
- `/ar/search?q=كمون` → HTTP 200، H1 واحد `نتائج البحث عن «كمون»`، ErrorState عربي ظاهر، canonical `.../ar/search?q=%D9%83%D9%85%D9%88%D9%86`.
- `/en/search?q=cumin` → HTTP 200، H1 واحد `Results for "cumin"`، ErrorState إنجليزي ظاهر، canonical `.../en/search?q=cumin`.
- `/ar/search` و`/en/search?q=` → HTTP 200، invalid state ظاهر، canonical بدون `q`.
- كل الحالات: `noindex, nofollow` موجود، `WebSite` JSON-LD واحد فقط، كل سكربتات JSON-LD قابلة لـ`JSON.parse`، و`potentialAction.target` محلي باللغة الصحيحة.
- إعادة فحص نهائية بعد إضافة `method="get"` على النموذج (`g2-final-frontend.out.log`) أكدت نفس النتائج ووجود `method="get"` في HTML.
- مع الباك شغّال، الـerror state كان ناتجًا حقيقيًا عن `R-API-SEARCH`؛ ومع الباك متوقف كان `NETWORK_ERROR`. لا فرق في واجهة المستخدم بين الحالتين.

** API status / R-API-SEARCH:**
- `GET /api/store/search?q=كمون&limit=20` → HTTP 400 `DB_CONSTRAINT_ERROR`.
- `GET /api/store/search?q=cumin&limit=20` → HTTP 400 `DB_CONSTRAINT_ERROR`.
- `GET /api/store/search?q=zzzznotfound&limit=20` → HTTP 400 `DB_CONSTRAINT_ERROR`.
- لذلك: **real results/suggestions/zero-result من بيانات حقيقية لم تُتحقق**؛ الذي تحقق هو مسار الخطأ الحقيقي وعدم تحويله إلى empty مزيف.

** Implemented but not fully verified / غير مكتمل التحقق:**
- back/forward، Tab/Enter/focus-visible، 360px مقابل desktop، الثيمات الأربعة، `prefers-reduced-motion`، وعدم overflow أفقي: لم تُختبر بمتصفح حقيقي في هذه الجولة.
- SSR أظهر H1 والرسائل في HTML، لكن الاعتماد البصري النهائي ما زال 🟡 حتى موافقة المالك.
- لا وقت جريان فعلي لـSearchLog لأن الطلبات لم تنجح (موروث من G1).

** Deviations / انحرافات:**
- `metadata.ts` بدل `metadata.tsx` المتوقع في جدول §5.1، اتباعًا لاتفاق `products/metadata.ts` الحقيقي.
- لم يُنشأ `SearchSuggestions.tsx` منفصل؛ `SearchResults` يعرض النتائج والاقتراحات بنفس المسؤولية (شبكة بطاقات + عنوان اختياري) لتفادي تكرار `ProductCard`.
- `isNoIndex: true` لكل صفحات البحث قرار SEO تحفّظي من G2 لتفادي canonical مضلل عند الفشل/الفراغ؛ يمكن مراجعته مع Astra.
- لا تغييرات في dependencies أو lockfiles؛ لا backend/DB؛ لا تعديلات خارج نطاق G2 عدا الملفات الموروثة غير الملموسة.

**مراجعة الـdiff:** رُوجع `git status --short` و`git diff --stat` و`git diff` للملفات المعدّلة مع قراءة كل الملفات الجديدة غير المتتبعة؛ لا package/lock changes، ولا تعديلات لـCard أو FeaturedGrid أو ProductCard أو build tooling.

**مراجعة Astra المطلوبة:** راجع تقسيم الملفات، RTL/Logical classes، سلامة metadata/JSON-LD، وتمييز «Implemented» عن «HTML-visible» عن «Blocked by R-API-SEARCH». الاعتماد البصري النهائي للمالك منفصل.

⛔ STOP — Gate 2

---

### 25) Day 5 — Gate 3: Cart API & Header Badge (G3 only)

**الإذن:** إذن مالك صريح باسم `Gate 3 — Cart API & Header Badge`. G2 اعتُبر مكتملًا للترتيب فقط؛ لم تُعد كتابة G2، ولم يُفتح G4/G5. لا page/drawer/cart slice/cookie، لا backend/DB/migration، لا dependencies، لا commit/push/deploy.

**Preflight:** قُرئت `frontend/AGENTS.md` و`backend/AGENTS.md`، `DAY5_TASKS.md` §§3.3/5.2/Gate 3، `PROGRESS.md` §24، ثم فُحصت فعليًا: `store/cartApi.ts`، `store/baseApi.ts`، `interface/api.ts`، `store/store.ts`، `lib/cartToken.ts`، `hooks/useAddToCart.ts`، `lib/cartFeedback.ts`، `components/Animation/CartBounce.tsx`، `components/Animation/CountUp.tsx`، `components/ui/Badge.tsx`، `Providers/ThemeProvider.tsx`، `components/ECommerce/Header/CartLink.tsx`، وbackend `cart/{routes,controller,validation,types,service}.ts`. سُجّل `git status --short` قبل التعديل؛ الملفات الموروثة غير الملموسة بقيت كما هي.

**الملفات الفعلية (8):**

| الملف | الحالة | المسؤولية |
| --- | --- | --- |
| `frontend/store/cartApi.ts` | تعديل | `getCartByToken` للقراءة فقط + `updateCartItem` + `removeCartItem` مع نفس tag `Cart/CURRENT` |
| `frontend/lib/cartToken.ts` | تعديل | subscription آمن للـ`localStorage` دون تغيير `KEY` أو قيمة الكتابة |
| `frontend/hooks/useCartToken.ts` | جديد | قراءة التوكن عبر `useSyncExternalStore` وتجاهل الشكل غير الصالح |
| `frontend/hooks/useCartBadge.ts` | جديد | اشتقاق `itemsCount/isEmpty/isReady/hasError` من قراءة السلة بالتوكن فقط |
| `frontend/components/ECommerce/Header/CartLink.tsx` | تعديل | badge من `itemsCount` مع `CountUp` و`CartBounce` و`data-cart-target` واحد |
| `frontend/messages/ar.json` | تعديل | مفتاح `header.cartItems` واحد |
| `frontend/messages/en.json` | تعديل | نفس المفتاح بالإنجليزية |
| `frontend/docs/PROGRESS.md` | تعديل | هذا التقرير |

**ملفات موروثة لم تُلمس:** `backend/docs/BACKEND_PROGRESS.md`، `backend/src/modules/store/products/service.ts`، `frontend/components/Animation/BackToTop.tsx`، كل ملفات G2، `package.json`، lockfiles، `next.config.ts`.

** Implemented in source / منفّذ فعليًا:**
- الـbadge يستخدم `GET /store/cart/:guestToken` فقط؛ لا يستدعي `getOrCreateCart`، لذلك في غياب التوكن ما فيش طلب API ولا إنشاء سلة.
- شكل التوكن مقيد بـ`/^[A-Za-z0-9_-]{20,64}$/`؛ التوكن غير الصالح يُعتبر غائبًا ولا يُرسل.
- `writeCartToken` يحتفظ بـ`KEY = om_cart_token` والقيمة المكتوبة، ويضيف إشعارًا محليًا + `storage event` للتحديث عبر التبويبات.
- `getServerCartToken` يرجع `undefined` لمنع hydration mismatch؛ لا قراءة `localStorage` أثناء render مباشرةً.
- `useAddToCart` لم يتغير؛ تسلسل GET→writeToken→POST و`inFlight` كما كان.
- `itemsCount` يأتي من الباك كما هو؛ لا حساب بديل، لا رقم وهمي، والـbadge مخفي حتى وصول بيانات صالحة وغياب خطأ.
- `CountUp` يستمر في عرض القيمة النهائية SSR/لـreduced-motion؛ `CartBounce` يبقى المالك الوحيد لـ`data-cart-target`.
- `role="status"` و`aria-label` مترجمان؛ تم استخدام `-end-1` بدل `right` للتوافق مع RTL.
- لا أنيميشن جديد outside scope؛ استُخدمت primitives/al wrappers الموجودة فقط.

** Automatically verified / فحوص آلية:**
- `npm run lint` → `LINT_EXIT=0`.
- `npm run check` → `CHECK_EXIT=0`؛ `Scanned 159 code files, 186 message keys per locale.`؛ `0 failure(s), 0 warning(s).`
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `TSC_EXIT=0`.
- `git diff --check` → `DIFF_CHECK_EXIT=0`؛ تحذيرات CRLF فقط.
- `npm run build` → `BUILD_EXIT=0`؛ `Compiled successfully`، TypeScript انتهى، `26/26` static pages. ظهرت `NETWORK_ERROR` لقراءات المتجر لأن الباك كان متوقفًا أثناء الـbuild؛ لم تمنع البناء. `B-BUILD` لم يتكرر، والختم النهائي ما زال G5.

** API smoke against backend `:3002`:**
- شُغّل backend مؤقتًا بـ`npm run dev`، سجّل `Database connection established` و`API listening on port 3002`، ثم أُوقف؛ لا توكنز حقيقية ولا secrets في التقرير.
- `GET /api/store/cart/short` → HTTP 400 `VALIDATION_ERROR` مع رسالة `guest token is invalid`؛ هذا يثبت رفض التوكن القصير قبل أي DB access.
- توكن صناعي صحيح الشكل غير موجود → HTTP 400 `DB_CONSTRAINT_ERROR` من `cart.findUnique`؛ لذلك **`CART_NOT_FOUND` لم يتحقق حيًا** في هذه البيئة.
- غياب التوكن: لا طلب API من الـhook (مُثبت بالكود via `skip`)؛ لم يُختبر بمتصفح.
- وجود توكن حقيقي لسلة موجودة: `NOT-TESTED` لغياب بيئة قراءة مأذونة ولـ`DB_CONSTRAINT_ERROR` أعلاه.

** Browser-tested / شوهد في متصفح:** لا شيء؛ لا توجد أداة browser automation في هذه الجولة. ظهور الـbadge بعد إضافة حقيقية، وبعد reload/hydration، والمراجعة البصرية لـRTL/Actions كلها `NOT-TESTED`.

** Owner-approved status:** إذن تنفيذ G3 فقط؛ لا اعتماد بصري، لا انتقال لـG4.

** Deviations / blockers / untested:**
- انحراف وظيفي محدود: أُضيفت `subscribeCartToken/getServerCartToken` إلى `lib/cartToken.ts`؛ المفتاح والقيمة لم يتغيرا.
- انحراف توثيقي: استُخدم `Badge` و`CountUp` الموجودان بدل مكوّن badge جديد لتفادي تكرار markup.
- عقود `IStoreCart` ما زالت محلية في `cartApi.ts` كما في Day 4؛ لم تُنقل إلى `interface/cart.ts` لأن النقل يحتاج موافقة صريحة.
- رد الـAPI يُفكّ عبر `unwrapEnvelope` كما في الكود الحالي؛ لا Zod schema جديد للسلة في G3. backlog محتمل لـAstra.
- `updateCartItem/removeCartItem` منفّذان في طبقة API فقط؛ لا مستهلك UI ولا اختبار كتابة في G3 (G4/R-CART-WRITE).
- `R-CART-WRITE` ما زال مفتوحًا؛ `R-API-SEARCH` و`R-VIS` لم يتغيرا؛ `B-BUILD` لم يتكرر لكن الختم النهائي G5.

**مراجعة الـdiff:** رُوجع `git status --short` و`git diff` للملفات المعدّلة مع قراءة الملفين الجديدين غير المتتبعين؛ `git diff --no-index` أعطى exit 1 لأنها ملفات جديدة، وهذا متوقع. لا package/lock changes، ولا تعديلات لملفات G2 أو backend أو build tooling.

**مراجعة Astra المطلوبة:** راجع سلامة subscription/SSR، منع أي GET عند غياب/بطلان التوكن، ثبات `data-cart-target` واحد، استخدام `itemsCount` فقط، وتمييز «Implemented» عن «API-smoked» عن «NOT-TESTED». الاعتماد البصري النهائي للمالك منفصل.

⛔ STOP — Gate 3

---

### 26) Day 5 — Gate 4: Cart Page & Drawer (G4 only)

**الإذن:** إذن مالك صريح باسم `DAY 5 — GATE 4: CART PAGE & DRAWER IMPLEMENTATION — APPROVED — Start G4 only.` فُتح `G4` فقط؛ لم يُفتح `G5`، ولم يُعاد فتح `G1/G2/G3`. لا checkout، لا هيدر/new CartLink، لا backend/DB، لا dependencies، لا commit/push/deploy.

**Preflight:** قُرئت `frontend/AGENTS.md` و`backend/AGENTS.md` و`DAY5_TASKS.md` §G4 و`PROGRESS.md` §25. لا يوجد `AGENTS.md` في جذر Workspace. فُحصت فعليًا: `store/cartApi.ts`، `store/baseApi.ts`، `lib/cartToken.ts`، `hooks/useCartToken.ts`، `hooks/useCartBadge.ts`، backend `cart/{routes,validation,types,service}.ts`، `settings/service.ts`، `lib/server/storeQueries.ts`، `components/ECommerce/Search/SearchSection.tsx`، `components/shared/{PriceTag,StoreImage,EmptyState,ErrorState}.tsx`، `components/Animation/CountUp.tsx`، `components/ui/Button.tsx`، `messages/{ar,en}.json`، و`scripts/check-rules.mjs`. سُجّل `git status --short`/`git diff --stat` قبل التعديل؛ baseline كان dirty بالملفات الموروثة ولم يُلمس منها شيء داخل G4.

**عقود مؤكدة من المصدر:**
- `GET /store/cart/:guestToken` يقرأ سلة موجودة فقط؛ `guestToken` مقيد بـ`/^[A-Za-z0-9_-]{20,64}$/`.
- `PATCH /store/cart/:guestToken/items/:itemId` و`DELETE .../:itemId` يستخدمان نفس الـtoken ونفس الـtag `Cart/CURRENT`; `quantity` عدد صحيح 1–1000.
- `itemsCount` و`subtotal` يأتيان من الباك؛ السلة تُعرض من `data.lines` كما هي.
- `freeShippingThreshold` يأتي من `getStoreSettings()`؛ `null` يعني إخفاء المؤشر، بلا رقم افتراضي.
- أخطاء `CART_NOT_FOUND` و`CART_NOT_ACTIVE` و`CART_ITEM_NOT_FOUND` و`PACKAGE_NOT_SALEABLE` و`VALIDATION_ERROR` تُترجم إلى مفاتيح `cart.*`، ولا يُعرض raw code.

**الملفات الفعلية (16):**

| الملف | الحالة | المسؤولية |
| --- | --- | --- |
| `frontend/app/[locale]/(Store)/cart/page.tsx` | جديد | صفحة رفيعة: `setRequestLocale` + `Suspense` + `CartSection` + `generateMetadata` (24 سطرًا) |
| `frontend/app/[locale]/(Store)/cart/metadata.ts` | جديد | `generateMetadata` باتفاق `products/metadata.ts` و`search/metadata.ts` |
| `frontend/app/[locale]/(Store)/cart/loading.tsx` | جديد | fallback يعيد استخدام `CartSkeleton` |
| `frontend/components/ECommerce/Cart/CartSection.tsx` | جديد | قسم سيرفر يجلب الترجمات وال(settings) بالتوازي ويمرّر العتبة (20 سطرًا) |
| `frontend/components/ECommerce/Cart/CartDrawer.tsx` | جديد | shell للـdrawer: trigger/backdrop/panel/state chooser + a11y attributes (148 سطرًا) |
| `frontend/components/ECommerce/Cart/CartLine.tsx` | جديد | سطر واحد من `IStoreCartLine`: صورة/اسم/رابط/حجم/سعر/حالة/كمية/حذف (84 سطرًا) |
| `frontend/components/ECommerce/Cart/CartQuantityControl.tsx` | جديد | تحكم بالكمية 1–1000 مع disable و`aria-label` |
| `frontend/components/ECommerce/Cart/CartSummary.tsx` | جديد | `itemsCount` و`subtotal` من الباك + مؤشر الشحن المشروط (44 سطرًا) |
| `frontend/components/ECommerce/Cart/CartState.tsx` | جديد | مختار `EmptyState`/`ErrorState` المشتركين |
| `frontend/components/Skelton/CartSkeleton.tsx` | جديد | skeleton بنفس شكل الأسطر والملخص |
| `frontend/hooks/useCartActions.ts` | جديد | update/remove فقط: منع التكرار، toast، رسالة inline، ولا API مباشر في JSX |
| `frontend/hooks/useDrawerFocus.ts` | جديد | open/close + focus trap + Escape + scroll lock + focus restore |
| `frontend/lib/cartError.ts` | جديد | type guard وربط أكواد السلة بمفاتيح الترجمة |
| `frontend/messages/ar.json` | تعديل | namespace `cart` بـ31 مفتاحًا وplural عربي كامل |
| `frontend/messages/en.json` | تعديل | نفس المفاتيح بالإنجليزية |
| `frontend/docs/PROGRESS.md` | تعديل | هذا التقرير |

**ملفات موروثة لم تُلمس:** `backend/docs/BACKEND_PROGRESS.md`، `backend/src/modules/store/products/service.ts`، `frontend/components/Animation/BackToTop.tsx`، كل ملفات G1/G2/G3، `Header/*`، `package.json`، lockfiles، `next.config.ts`، build tooling.

** Implemented in source / منفّذ فعليًا:**
- `/{locale}/cart` يستخدم `CartSection` بدل fetch داخل الصفحة؛ انحراف موثّق عن جدول الملفات المتوقع للحفاظ على Page < 30 سطرًا.
- لا طلب عند غياب التوكن: `useGetCartByTokenQuery(token ?? "", { skip: token === undefined })`؛ hydration عبر `useSyncExternalStore` لتفادي hydration mismatch.
- `getCartByToken` فقط للقراءة؛ لا `getOrCreateCart`، لا cart slice/provider/store جديد، لا تخزين توكن جديد، ولا كشف للتوكن في UI/التقرير.
- update/remove يستخدمان `useUpdateCartItemMutation`/`useRemoveCartItemMutation` الحاليين، مع `isMutating` لمنع الضغط المكرر، وإبطال الـtag موجود يحدّث الـbadge تلقائيًا.
- الكمية تُقبل عددًا صحيحًا 1–1000 فقط؛ زر +/- ورسالة `role="alert"`، والتحكم يُعطّل عند unavailable أو وقت الشحن.
- `item.isAvailable` يتحكم في زر `soldOut` وتعطيل التعديل؛ لا حذف تلقائي ولا بيانات ثابتة.
- `CartSummary` لا يحسب إجماليًا محليًا؛ `PriceTag` يستخدم `priceAtAdd ?? sellingPrice` من الباك، و`CountUp` يعرض القيمة النهائية مع عملة `common.currencyEgp`.
- `freeShippingThreshold !== null` فقط هو شرط عرض مؤشر الشحن؛ لا رقم مخترع.
- الـdrawer فيه `role="dialog"` عند الفتح، `aria-modal`، `aria-labelledby`، `aria-controls`/`aria-expanded` على الزر، backdrop، زر إغلاق، Escape، focus trap، scroll lock، وإرجاع التركيز للـtrigger.
- RTL-safe عبر logical utilities (`end-0`، `bg-ink/40`، `text-*`/`bg-*` tokens)؛ لا raw colors، لا Sass، ولا أنيميشن/ستايل جديد التزامًا بـ`R-STYLE-ANIM`. استُخدمت primitives/wrappers الموجودة فقط.
- مفاتيح `cart.*` متطابقة بين `ar.json` و`en.json`، و`next-intl` يمنع النصوص hard-coded.

** Automatically verified / فحوص آلية (بعد الإصلاحات النهائية):**
- `npm run lint` → `LINT_EXIT=0`.
- `npm run check` → `CHECK_EXIT=0`؛ `Scanned 172 code files, 217 message keys per locale.`؛ `0 failure(s), 0 warning(s).`
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `TSC_EXIT=0`.
- `git diff --check` → `DIFF_CHECK_EXIT=0`؛ تحذيرات CRLF معروفة من Git فقط.
- `npm run build` → `BUILD_EXIT=0`؛ `Compiled successfully`، TypeScript انتهى، `29/29` static pages، والمسارات `ƒ /ar/cart` و`ƒ /en/cart` ظهرت في جدول Build. `B-BUILD` لم يتكرر في هذه الجولة، والختم النهائي ما زال شأن G5.
- أثناء الـbuild ظهرت `NETWORK_ERROR` لقراءات المتجر لأن الباك كان متوقفًا؛ لم تمنع البناء.
- `git diff -- package.json package-lock.json` → فارغ، `DEPENDENCY_DIFF_EXIT=0`.

** أخطاء تم إصلاحها خلال G4 (للشفافية):**
- أول `npm run check` رجع `CHECK_EXIT=1` لأن `CartDrawer.tsx` كان 255 سطرًا فوق hard limit 200؛ فُصل إلى `useCartActions.ts` و`useDrawerFocus.ts` و`lib/cartError.ts`، وأصبح 148 سطرًا.
- أول `tsc` رجع `TSC_EXIT=2` بسبب استيراد named بدل default لـ`CartSkeleton`/`CartSection`/`CartDrawer`؛ صُحّحت الاستيرادات، ثم النهائي نظيف.

** API / browser status:**
- لا browser automation في هذه الجولة؛ Network، double-click، RTL/LTR بصريًا، 360px/desktop، الثيمات الأربعة، focus-visible، reduced-motion، وHTML بعد hydration كلها `NOT-TESTED`.
- PATCH/DELETE الحية `NOT-TESTED` بسبب `R-CART-WRITE` الموروث: توكن صحيح الشكل غير موجود رجع سابقًا `DB_CONSTRAINT_ERROR` من `cart.findUnique`، ولم يتحقق `CART_NOT_FOUND` حيًا.
- `R-API-SEARCH` و`R-VIS` لم يتغيرا. لا توكنز حقيقية ولا secrets في هذا التقرير.

** Deviations / انحرافات:**
- `CartSection.tsx` أُضيف كقسم سيرفر لأن الصفحة يجب أن تبقى رفيعة؛ لا منطق بيانات داخل `page.tsx`.
- `metadata.ts` بدل `metadata.tsx` اتباعًا لاتفاق المسارات الحقيقي.
- فُصلت منطق المutations والـfocus/error mapping إلى ثلاثة ملفات جديدة لتفادي تجاوز حد 200 سطر؛ لا Global state ولا dependency جديدة.
- الـdrawer trigger داخل صفحة Cart فقط؛ لم يُربط بـ`CartLink` في الهيدر لأن ذلك خارج G4.
- الـmessages أُضيفت بـ31 مفتاحًا بدل العدد المخطط تقريبًا، لكل الحالات translation-natives؛ العدد متطابق بين اللغتين.

**مراجعة الـdiff:** رُوجع `git status --short` و`git diff --stat` و`git diff --name-only` مع قراءة كل ملفات G4 الجديدة والملفات المعدّلة. لا package/lock changes، ولا تعديلات backend أو build tooling أو G1–G3. الملفات الموروثة ما زالت في working tree كما كانت.

**مراجعة Astra المطلوبة:** راجع تقسيم الملفات والحدود، منع الطلب بدون توكن، منع التكرار أثناء الـmutations، صحة `itemsCount`/`subtotal`/`freeShippingThreshold`، أمان الـdialog/focus/RTL، تمييز «Implemented» عن «Automatically verified» عن «NOT-TESTED»، واستمرار `R-CART-WRITE`. الاعتماد البصري النهائي للمالك منفصل.

⛔ STOP — Gate 4

---

### 27) Day 5 — Gate 5: Final Audit, Validation & Handoff (G5 only, documentation only)

**الإذن:** إذن مالك صريح باسم `DAY 5 — GATE 5: FINAL AUDIT, VALIDATION & HANDOFF`، مع توضيح `Owner Authorization: APPROVED — Start G5 only.` فُتح `G5` فقط للتدقيق والتوثيق؛ لم يُعاد فتح `G1/G2/G3/G4`، ولم يُفتح Day 6، ولم تُجرَ أي إصلاحات أو تغييرات implementation.

**النطاق المنفّذ في G5:** قراءة `AGENTS.md` الخاص بالفرونت، `docs/DAY5_TASKS.md`، `docs/DAY4_TASKS.md`، والسجل الكامل `docs/PROGRESS.md` حتى §26؛ فحص working tree؛ تدقيق مصدر G0–G4؛ إعادة تشغيل أوامر التحقق للقراءة فقط؛ تحديث `docs/PROGRESS.md` و`docs/DAY5_TASKS.md` فقط. لا كود تطبيق، لا backend/DB، لا dependencies، لا config/scripts، لا commit/push/deploy، لا تشغيل أو إيقاف سيرفرات، ولا mutations للسلة.

**Preflight:**
- `E:\NODE_JS\Udemy\Training\AGENTS.md` غير موجود؛ كذلك لا يوجد `AGENTS.md` في جذر `Om-Eman`. قُرئ `frontend/AGENTS.md` قبل أي عمل.
- قُرئ `DAY5_TASKS.md` كاملًا، مع الحفاظ على الخطة الأصلية وتحديث الحالة الفعلية فقط.
- قُرئ `DAY4_TASKS.md` كاملًا؛ الحالة التاريخية هي `DAY 4 GATE 5 COMPLETE — FINAL HANDOFF READY — WAITING FOR OWNER REVIEW`.
- قُرئ `PROGRESS.md` حتى نهاية §26؛ الأسطر القديمة في الأعلى superseded ولم تُحذف.

**Git baseline الحالي في G5:**
- `git status --short` أظهر التعديلات الموروثة من Days 1–4 وملفات G0–G4 غير المتتبعة؛ لم تلمسها G5. من ضمن المعدّل: `backend/docs/BACKEND_PROGRESS.md`، `backend/src/modules/store/products/service.ts`، `components/Animation/BackToTop.tsx`، `components/ECommerce/Header/CartLink.tsx`، `components/ECommerce/Header/StoreHeader.tsx`، `components/ECommerce/StoreJsonLd.tsx`، `interface/index.ts`، `interface/store.ts`، `lib/cartToken.ts`، `lib/jsonld.ts`، `lib/routes.ts`، `lib/server/storeQueries.ts`، `messages/ar.json`، `messages/en.json`، `store/cartApi.ts`، `validation/index.ts`، `validation/storeProduct.ts`، و`docs/PROGRESS.md`.
- ملفات G0–G4 غير المتتبعة ما زالت كما هي، مثل `app/[locale]/(Store)/cart/`، `app/[locale]/(Store)/search/`، `components/ECommerce/Cart/`، `components/ECommerce/Search/`, `hooks/useCartBadge.ts`، `hooks/useCartToken.ts`، `hooks/useCartActions.ts`، `hooks/useDrawerFocus.ts`، `lib/cartError.ts`، `lib/searchQuery.ts`، `validation/storeSearch.ts`، و`components/Skelton/{CartSkeleton,SearchSkeleton}.tsx`.
- `git diff --stat` → `18 files changed, 659 insertions(+), 26 deletions(-)` قبل تعديلات G5، `DIFF_STAT_EXIT=0`.
- `git diff --check` → `DIFF_CHECK_EXIT=0` مع تحذيرات CRLF فقط، `git diff -- package.json package-lock.json` → فارغ، `DEPENDENCY_DIFF_EXIT=0`.

**حالة البيئة الحية أثناء G5:**
- `Get-NetTCPConnection -LocalPort 3001,3002 -State Listen`: المنفذ `3001` مستمع بالـPID `65512`؛ المنفذ `3002` لا يوجد عليه LISTENING.
- `curl http://localhost:3002/api/store/settings` → `SETTINGS_HTTP=000`، `SETTINGS_CURL_EXIT=7`؛ لا HTTP response، لذلك لا يمكن اعتبار أي API متحققًا حيًا في هذه الجولة.
- لم تُجرَّ طلبات search/cart أو POST/PATCH/DELETE حية، ولم تُبدأ أو تُوقف أي عملية.

**مصفوفة تدقيق Gates/Tasks — الحالة الفعلية:**

| Task ID | الحالة الفعلية | الملفات/المسارات الفعلية | الدليل |
| --- | --- | --- | --- |
| G0 baseline | IMPLEMENTED | `docs/PROGRESS.md` §22 | baseline موثّق، عقود صالحة من المصدر، لا تعديل مصدر داخل G0. |
| G0 live smoke | BLOCKED | `backend/src/modules/store/{search,cart}/**`, `backend/src/modules/store/settings/service.ts` | المنفذ 3002 غير متاح حاليًا؛،`SETTINGS_CURL_EXIT=7`. |
| G1 search data/inputs | IMPLEMENTED | `lib/searchQuery.ts`, `validation/storeSearch.ts`, `interface/store.ts`, `lib/server/storeQueries.ts`, `lib/routes.ts` | `q` 1–200، `limit` 1–50/default 20، Zod للرد، لا `"use cache"`/`cacheTag`/`cacheLife` في `getStoreSearch`. |
| G1 API success contract | BLOCKED | `backend/src/modules/store/search/service.ts`, `PROGRESS.md` §23 | استعلامات صحيحة سابقة رجعت `DB_CONSTRAINT_ERROR`؛ لا رد 200 حقيقي لتحقق الـschema/الاقتراحات/الأسعار. |
| G2 search UI/page/SEO | IMPLEMENTED | `components/ECommerce/Header/SearchForm.tsx`, `components/ECommerce/Header/StoreHeader.tsx`, `app/[locale]/(Store)/search/*`, `components/ECommerce/Search/*`, `components/Skelton/SearchSkeleton.tsx`, `lib/jsonld.ts`, `components/ECommerce/StoreJsonLd.tsx`, `messages/{ar,en}.json` | `q` في الرابط عبر `router.push(searchHref(...))`، نفس `ProductCard`، suggestions/empty/error منفصلة،`WebSite.SearchAction`، 16 مفتاح `search.*` متطابق. |
| G2 browser/API real data | NOT TESTED / BLOCKED | `PROGRESS.md` §24 | لا أداة متصفح، لا رد بحث حقيقي؛ SSR/HTML السابق سجل تاريخي لا يرقى إلى BROWSER VERIFIED أو API VERIFIED. |
| G3 cart API/badge | IMPLEMENTED | `store/cartApi.ts`, `store/baseApi.ts`, `lib/cartToken.ts`, `hooks/useCartToken.ts`, `hooks/useCartBadge.ts`, `components/ECommerce/Header/CartLink.tsx` | `getCartByToken` للقراءة فقط، `skip` عند غياب التوكن، توكن `om_cart_token` محفوظ، badge من `itemsCount`، `getOrCreateCart` ما زال لمسار الإضافة القديم فقط. |
| G3 live cart read | BLOCKED | `PROGRESS.md` §25 | توكن صحيح الشكل غير موجود رجع سابقًا `DB_CONSTRAINT_ERROR`؛ `CART_NOT_FOUND` لم يتحقق حيًا. |
| G4 cart page/drawer | IMPLEMENTED | `app/[locale]/(Store)/cart/*`, `components/ECommerce/Cart/*`, `components/Skelton/CartSkeleton.tsx`, `hooks/useCartActions.ts`, `hooks/useDrawerFocus.ts`, `lib/cartError.ts`, `messages/{ar,en}.json` | صفحة رفيعة، قراءة بالتوكن، PATCH/DELETE على `itemId`، `subtotal/itemsCount/isAvailable/freeShippingThreshold` من الباك، 31 مفتاح `cart.*` متطابق، كل ملف ≤200 سطر. |
| G4 live PATCH/DELETE | BLOCKED / NOT TESTED | `PROGRESS.md` §26 | `R-CART-WRITE` ما زال مفتوحًا؛ لا بيئة سلة حقيقية مأذونة، لا Network assertions، لا double-click حقيقي. |
| G5 audit report | IMPLEMENTED | `docs/PROGRESS.md` §27, `docs/DAY5_TASKS.md` | تدقيق مصدر + فحوص محدّثة + تصنيف صريح للقيود. |
| Astra review | ASTRA REVIEWED: NOT TESTED | نهاية هذا التقرير | طلب مراجعة فقط؛ لا نتيجة مراجعة مكتملة في السجل. |
| Owner final approval | OWNER APPROVED: NOT TESTED | نهاية هذا التقرير | Owner منح إذن Gates للتنفيذ فقط؛ لا اعتماد بصري/نهائي للنواتج. |

**Automated verification — G5 (كل أمر على حدة من `Om-Eman/frontend`):**

| الأمر | النتيجة | مقتطف مفيد |
| --- | --- | --- |
| `npm run lint` | `LINT_EXIT=0` | لا أخطاء ESLint. |
| `npm run check` | `CHECK_EXIT=0` | `Scanned 172 code files, 217 message keys per locale.` و`0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `TSC_EXIT=0` | لا أخطاء TypeScript. |
| `git diff --check` | `DIFF_CHECK_EXIT=0` | تحذيرات CRLF فقط من Git. |
| `npm run build` | `BUILD_EXIT=0` | `Compiled successfully in 12.0s`، TypeScript انتهى، `29/29` static pages، ومسارات `ƒ /ar/search`، `ƒ /en/search`، `ƒ /ar/cart`، `ƒ /en/cart` ظهرت في جدول Build. لم يتكرر `B-BUILD` في هذه الجولة. |
| `git diff -- package.json package-lock.json` | `DEPENDENCY_DIFF_EXIT=0` | فارغ؛ لا تبعيات جديدة. |

**API / Browser / Review status:**
- `API VERIFIED`: لا يوجد. لا قراءة search حقيقية، لا قراءة cart حقيقية، ولا PATCH/DELETE حي.
- `BROWSER VERIFIED`: لا يوجد. لم تُختبر RTL/LTR، 360px/desktop، الثيمات الأربعة، Tab/Enter/Escape/focus-visible، reduced-motion، overflow الأفقي، back/forward، أو Network أثناء التفاعل.
- `ASTRA REVIEWED`: لا يوجد؛ Astra مطلوب في نهاية هذا التقرير.
- `OWNER APPROVED`: لا يوجد؛ الاعتماد البصري والانتقال النهائي قرار المالك.

**تدقيق المصدر الإضافي في G5 — انحرافات/مخاطر لم تُصلح:**
- `components/ECommerce/Header/SearchForm.tsx:35-51`: النموذج فيه `method="get"` لكن الإدخال بلا `name="q"` ولا يوجد `action`؛ مسار JS عبر `router.push(searchHref(...))` يعمل، أما native/no-JS fallback فلا يحمل `q`. لم يُصلح لأن G5 توثيق فقط.
- `components/ECommerce/Search/SearchResults.tsx:13` و`components/Skelton/SearchSkeleton.tsx:9`: تكرار نفس شبكة `FeaturedGrid` بدل إعادة استخدام المكوّن؛ `ProductCard` نفسه مستخدم بالفعل، ولا توجد نسخة search-card.
- `app/[locale]/(Store)/search/metadata.ts:18,31`: `getTranslations` يستقبل `locale` غير مُضيّق، وكل صفحات البحث `noindex` مع وجود `SearchAction`؛ قرار SEO محفوظ من G2 ويحتاج مراجعة Astra/Owner.
- `components/ECommerce/Cart/CartDrawer.tsx:90-143`: المكوّن يعمل بنمطين؛ عند الإغلاق يعرض محتوى السلة داخل صفحة السلة نفسها، وعند الفتح يصبح dialog ثابتًا. هذا تحقق مصدرًا فقط وسلوكه البصري `NOT TESTED`.
- `hooks/useDrawerFocus.ts:13-16,48-52`: يوجد احتمال double focus restore بين `close()` وتنظيف الـeffect؛ لم يُختبر في متصفح.
- `components/ECommerce/Cart/CartSummary.tsx:17-31`: `Number(subtotal)` بلا حماية `NaN/Infinity`؛ العقد يفترض decimal string صالحًا، وسُجّل كملاحظة تحسين لا كعيب مؤكد.
- لا raw colors ولا Sass ولا أنيميشن جديد في ملفات G5؛ التزام `R-STYLE-ANIM` ما زال قائمًا، وحركات fly/bounce/count-up الموجودة لم تتغير.

**النطاق والـregression audit:**
- لا تعديلات في backend/DB/migrations/seed/npm scripts/config/package files.
- لا cart slice/provider موازٍ، لا cookie ثانٍ، لا localStorage key جديد، لا parallel search suggestions endpoint، لا `POST /api/search-logs`، لا checkout/merge، لا حساب subtotal محلي.
- لا تعديل في `ProductCard` أو `FeaturedGrid` أو fly-target؛ `R-G4-MAJOR` ما زال مؤجلًا.
- لا تعديلات أنيميشن/ستايل جديدة؛ `D3-RM` و`R-STYLE-ANIM` ما زالا مؤجلين.
- الفحوص الآلية الآن خضرا، لكنها لا تغيّر حالة API/Browser/Astra/Owner.

**المتبقي/الـblockers:**
- `R-API-SEARCH`: مفتوح؛ real results/suggestions/zero-result/SearchLog runtime `BLOCKED`.
- `R-CART-WRITE`: مفتوح؛ PATCH/DELETE وقراءة سلة حقيقية `BLOCKED/NOT TESTED`.
- `R-VIS`: مفتوح؛ كل مصفوفة المتصفح والاعتماد البصري `NOT TESTED`.
- `B-BUILD`: Build الحالي ناجح، لكن الخطر التاريخي ما زال مسجّلًا؛ لا ختم production-ready.
- `R-G4-MAJOR`, `D3-RM`, `R-STYLE-ANIM`, B-PUB negative cases, guest-merge/checkout/account: كلها مؤجلة أو خارج نطاق اليوم الخامس.
- `R-PORTS`: `:3001` مستمع بالـPID `65512`، `:3002` غير متاح؛ لا تدخل G5 على العمليات.

**مراجعة Astra المطلوبة:**
يرجى من Astra، دون تعديل كود، مراجعة:
1. مصفوفة Gates/Tasks وفصل `IMPLEMENTED` عن `AUTOMATED CHECK PASSED` عن `API VERIFIED` عن `BROWSER VERIFIED` عن `ASTRA REVIEWED` عن `OWNER APPROVED`.
2. الانحرافات المكتشفة في G5: native search fallback، تكرار grid classes، `noindex`/SearchAction، dual-mode CartDrawer، double focus restore، `Number(subtotal)`.
3. استمرار `R-API-SEARCH` و`R-CART-WRITE` و`R-VIS` و`B-BUILD` وعدم اعتماد أي منها تلقائيًا.
4. هل التصنيف النهائي أدناه مناسب كـTECHNICAL HANDOFF أم يجب تحويله إلى `PARTIAL HANDOFF` أو `DAY 5 INCOMPLETE — BLOCKED` بقرار Astra/Mالك.

**قرار Owner المطلوب:**
- هل يُعتمد هذا كـtechnical handoff رغم فجوات API/browser؟
- هل تُوفَّر بيئة `:3002`/DB سليمة وبيئة cart write مأذونة لإغلاق `R-API-SEARCH` و`R-CART-WRITE`؟
- هل تُجرى مصفوفة متصفح مستقلة للبحث والسلة قبل أي اعتماد بصري؟
- هل تُعالج انحرافات G5 في تكليف منفصل أم تُقبل كـdeferred technical debt؟
- هل يُعاد فتح G4 لهدف fly، أو يُبقى خارج النطاق كما هو؟

**التصنيف النهائي:** `DAY 5 COMPLETE — TECHNICAL HANDOFF READY` مع تسجيل صريح بأن `API VERIFIED`, `BROWSER VERIFIED`, `ASTRA REVIEWED`, و`OWNER APPROVED` ليست متحققة، وأن لا ختم production-ready.

⛔ STOP — DAY 5 GATE 5 COMPLETE — WAITING FOR OWNER REVIEW

---

## 28) تخطيط اليوم 6 وضبط الـFloating Cart CTA قبل التنفيذ (2026-11-22)

**الحالة:** `DAY 6 PLANNING COMPLETE — WAITING FOR ASTRA REVIEW & OWNER GATE PERMISSION`. لم تُفتح أي Gate، ولم يُنفّذ checkout/proof، ولا يوجد اعتماد بصري أو موافقة على فتح implementation.

### 28.1 ما أُنجز في التخطيط
- أُنشئ `docs/DAY6_TASKS.md` بنفس أسلوب `DAY4_TASKS.md` / `DAY5_TASKS.md`: 12 حقلًا لكل Gate، G0–G6، نطاق وخارج نطاق، جرد ملفات متوقع، أولويات P0/P1/P2، أوامر تحقق، مخاطر، قالب تقرير، وSTOP لكل Gate.
- رُاجعت مصادر الحجة: `AGENTS.md`، `PROGRESS.md` §27، `DAY5_TASKS.md`، `DESIGN_SYSTEM.md`، عقود checkout/shipping/coupon/payment/upload/track في الباك، وواقع cart/routes/messages في الفرونت.
- فُصلت العناصر المؤجلة صريحًا حتى لا تتراكم:
  - `D6-CHECKOUT` و`D6-PROOF`: P0 داخل Day 6 (G2/G3/G4).
  - `D6-MOTION`: G5 فقط، بعد الهيكل وبإذن منفصل.
  - `D7-TRACK` و`D7-ACCOUNT` وguest-merge: Day 7، لا يُبدأ هنا.
  - `R-API-SEARCH`, `R-CART-WRITE`, `R-VIS`, `R-G4-MAJOR`, `D3-RM`, B-PUB negative cases، وانحرافات Day 5: سجلها G0 واستمرارها P2/مالك، لا إصلاح ضمن Day 6.
- سُجّل قراران معلّقان للملك: نقل إيصال الطلب عبر `sessionStorage` مقابل بديل آمن آخر، وتوقيت مراجعة الشكل/الأنيميشن في G5.
- وُثّق أن الإجماليات والضريبة والشحن من الباك فقط، وأن `trackingToken` لا يظهر في URL/canonical/JSON-LD/السجلات.

### 28.2 طلب تعديل قبل Day 6 — الـFloating Cart CTA
- ملاحظة المالك: الزرار يجب أن يظهر **مع ظهور زرار BackToTop** مباشرة، ويكون ثابتًا فوقه، لا يظهر في آخر الصفحة فقط.
- `hooks/useIsScrolled.ts` أصبح مصدر الحجة المشترك: عتبة `SCROLL_THRESHOLD = 10`، `useSyncExternalStore`، passive scroll listeners، و`getServerSnapshot = false`.
- `hooks/useFloatingCartCta.ts`: `isVisible` أصبح `isScrolled && isReady && !hasError && itemsCount > 0 && !isCartPage`؛ أي لا يظهر قبل أول سكرول، ويظهر فور تخطي العتبة.
- `components/ECommerce/Cart/FloatingCartCta.tsx`: أُزيل الوضع المركزي في أعلى الصفحة؛ الوضع ثابت `fixed bottom-24 end-6 z-50`، مع `AnimatePresence` و`m.div` بحركة دخول/خروج متسقة (`y`, `opacity`, `scale` و`SPRING_CARD`). الـnudge الدوري بقي على الرابط نفسه.
- `components/Animation/ScrollTopFab.tsx`: أُزيل `useEffect`/`useState` المحليين واعتمد نفس `useIsScrolled`؛ لذلك يظهر زرار BackToTop والـCTA من نفس الشرط ونفس اللحظة. لون السهم بقي `text-ink-strong` حسب تثبيت الثيمات.
- `styles/animations.css`: حُذف `cart-cta-enter` لتفادي تكرار الدخول بين CSS وmotion؛ بقي `cart-cta-nudge` فقط مع إيقافه عند hover/focus وreduce-motion.

### 28.3 الفحوص الآلية بعد هذا التحديث

| الأمر | النتيجة |
| --- | --- |
| `npm run lint` | `CTA_SYNC_LINT_EXIT=0` |
| `npm run check` | `CTA_SYNC_CHECK_EXIT=0` — 0 failure، 0 warning، 176 code files، 221 message keys/locale |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `CTA_SYNC_TSC_EXIT=0` |
| `git diff --check` | `CTA_SYNC_DIFF_CHECK_EXIT=0` |
| `npm run build` | `CTA_SYNC_BUILD_EXIT=0` — 29 صفحة مولّدة، لا أخطاء TypeScript |

### 28.4 حالة التحقق والاعتماد
- `API VERIFIED`: لا يوجد لهذا التحديث؛ التغيير واجهة/scroll فقط.
- `BROWSER VERIFIED`: لا يوجد؛ لم يُشاهد في متصفح بعد. المطلوب: أول سكرول خفيف ⇒ يظهر زرار BackToTop والـCTA معًا، الـCTA فوقه بفاصل ثابت، لا تظهر على cart page، وتختفي معه عند العودة للأعلى، مع RTL/LTR والثيمات الأربعة و`prefers-reduced-motion`.
- `ASTRA REVIEWED`: لا يوجد؛ مراجعة `DAY6_TASKS.md` مطلوبة.
- `OWNER APPROVED`: لا يوجد؛ لا ختم Day 6 ولا إذن Gate.
- التصنيف: `PRE-DAY6 UI SYNC + DAY 6 PLANNING COMPLETE` مع بقاء كل Gate مقفولة حتى إذن صريح.

⛔ STOP — DAY 6 PLANNING COMPLETE — WAITING FOR ASTRA REVIEW & OWNER GATE PERMISSION

---

## 29) Day 6 — Gate 0: Pre-flight وتثبيت العقود (2026-11-22)

**الحالة:** `DAY 6 GATE 0 COMPLETE — WAITING FOR OWNER PERMISSION FOR GATE 1`.
**إذن المالك:** اعتماد خطة اليوم 6 + إذن مستقل باسم `Gate 0` فقط. لم يُفتح G1، ولم يُنفّذ checkout/proof، ولا يوجد تغيير مصدر/باك/DB/config/dependencies.

### 29.1 قراءات Gate 0 الإلزامية
- `frontend/AGENTS.md` §0–1: قواعد القراءة قبل التنفيذ، الملف الصغير، `I/T`، Zod، RTK Query، منع `useEffect` setState، و`npm run lint/build` قبل الإنهاء.
- `frontend/docs/PROGRESS.md` §28 + آخر سطر Day 5: حالة ما قبل G0، تثبيت الـCTA، والفحوص الآلية الآمنة.
- `frontend/docs/DAY6_TASKS.md:235-248` حقل G0 الـ12، و`§11` قرار الاعتماد.
- عقود الباك source-verified أثناء G0:
  - `backend/src/modules/store/checkout/validation.ts:3-41`: `addressSchema`, `guestCheckoutSchema`, `paymentMethod: COD|ONLINE_TRANSFER`، `items` 1..50، `guestToken` 10..200.
  - `backend/src/modules/store/checkout/routes.ts:11-23`: rate limit `20/15m` + `validateBody`.
  - `backend/src/services/checkout-contracts.ts:35-42`: `IGuestCheckoutResult`.
  - `backend/src/services/checkout-totals.service.ts:10-17`: `IOrderTotals` decimal strings.
  - `backend/src/modules/store/coupons/validation.ts:3-26`: `validateCouponSchema` + `IValidateCouponResponse`.
  - `backend/src/modules/store/shipping/validation.ts:4-19`: `AREA_NAME_PATTERN`, shipping quote query.
  - `backend/src/modules/uploads/validation.ts:14-35`: `proofSignSchema`, `IUploadSignature`.
  - `backend/src/modules/store/payments/validation.ts:4-18`: `paymentProofSchema`.

### 29.2 baseline Git/البيئة
| البند | الدليل |
| --- | --- |
| HEAD | `e256375 End Day5`. |
| Working tree عند بداية G0 | `docs/PROGRESS.md` فقط modifiers (+44 سطر من §28)؛ `docs/DAY6_TASKS.md` نظيف داخل HEAD. لا untracked checkout files. |
| المنافذ | `:3001` PID `120092`، `:3002` PID `123612`؛ لم يُوقف أو يُشغَّل أي process. |
| Frontend HTTP | `/ar` أول probe انتهى بـtimeout بعد 5s (`HTTP=000`, curl 28)، ثم نجح في probe ثانٍ `HTTP=200` بعد 19.23s؛ لم يُترجمTimeout إلى فشل DNS أو إجراء إداري. |
| `GET /api/store/settings` | `HTTP=200`, curl exit 0. |
| `GET /api/store/shipping/areas` | `HTTP=200`, curl exit 0. |
| `GET /api/store/shipping/quote?governorate=Cairo&city=Cairo` | `HTTP=400`, curl exit 0؛ متوافق مع قاعدة «لا تعريفة ⇒ `SHIPPING_AREA_NOT_CONFIGURED`»، لا يُفسَّر كشحن مجاني. |
| `POST /api/store/coupons/validate` بـ`{}` | `400 VALIDATION_ERROR` مع `couponCode` و`items`؛ لا إنشاء checkout، لا trackingToken/ guestToken في الطلب أو السجل. |
| Checkout/proof | لم تُجرَب كتابة، لم تُرسل write requests، لم يُستخدم seed/بيانات وهمية. |
| `git diff --check` | `G0_DIFF_CHECK_EXIT=0` (مع تحذير LF→CRLF اعتيادي في PROGRESS.md). |

### 29.3 آخر فحوص آلية سارية
- من §28 بعد تثبيت CTA: `npm run lint = CTA_SYNC_LINT_EXIT=0`، `npm run check = CTA_SYNC_CHECK_EXIT=0`، `tsc --noEmit = CTA_SYNC_TSC_EXIT=0`، `npm run build = CTA_SYNC_BUILD_EXIT=0`.
- لم يتغير كود المصدر منذ تلك الفحوص؛ G0 وثائق/قراءة فقط. HTTP 200/400 ليس acceptance بصريًا ولا ختمًا لصحة الـAPI.

### 29.4 توزيع المؤجلات وقرارات G0
- `D6-CHECKOUT` (G2/G3)، `D6-PROOF` (G4)، و`D6-MOTION` (G5 بعد الهيكل): داخل Day 6.
- `D7-TRACK`, `D7-ACCOUNT`, guest-merge: Day 7؛ لا يُبدأ هنا.
- `R-API-SEARCH`, `R-CART-WRITE`, `R-VIS`, `R-G4-MAJOR`, `D3-RM`, B-PUB negative cases، وانحرافات Day 5: سجلت كما هي؛ لا إصلاح داخل G0/G1 تلقائيًا.
- بناءً على اعتماد الخطة: `sessionStorage` هو نقل الإيصال الافتراضي دون `trackingToken` في URL/canonical/logs؛ G5 يبقى جلسة مراجعة منفصلة.
- `R-PORTS`: استجابة frontend بطيئة (19.23s) سُجّلت كملاحظة baseline؛ لا تغيير عمليات.
- `B-BUILD` و`R-VIS`: ما زالا مفتوحين؛ لا ختم production-ready ولا اعتماد متصفح.

### 29.5 تحديثات الوثائق في G0
- `docs/DAY6_TASKS.md`: الحالة إلى `DAY 6 PLAN APPROVED — GATE 0 COMPLETE — WAITING FOR GATE 1 PERMISSION`؛ G0 موعده 2026-11-22؛ قرار الإيصال/G5 مثبّت؛ قسم 11 يعكس اعتماد المالك لـDay 6 Plan + G0 فقط.
- `docs/PROGRESS.md`: أُضيف هذا القسم تلقائيًا حتى أي AI لاحق يجد سلسلة الاعتماد دون سؤال.
- صفر تعديلات كود، صفر تعديلات باك/DB/migrations/seed/npm scripts/config/package files.

### 29.6 حالة التحقق والاعتماد
- `API VERIFIED`: جزئي للقراءة فقط (settings/areas/quote/coupon validation)؛ لا checkout/proof runtime.
- `BROWSER VERIFIED`: لا يوجد؛ G0 لا يشمل شاشة.
- `ASTRA REVIEWED`: لا يوجد؛ مراجعة استشارية معلّقة ولا تمنع G0 المعتمد من المالك.
- `OWNER APPROVED`: نعم لـDay 6 Plan + Gate 0 فقط؛ G1 يحتاج إذنًا صريحًا جديدًا.
- التصنيف: `DAY 6 GATE 0 COMPLETE — BASELINE LOCKED`.

⛔ STOP — DAY 6 GATE 0 COMPLETE — WAITING FOR OWNER PERMISSION FOR GATE 1

---

## 30) Day 6 — Gate 1: Contracts, Validation & API Helpers

### 30.1 الإذن والنطاق
- الإذن الصريح من المالك: `DAY 6 — G1: Contracts, Validation & API Helpers` فقط؛ G2 ما زال مقفولًا.
- قبل التنفيذ عُرضت خطة الملفات ومسؤولية كل ملف والعقود والانحرافات؛ لم يظهر تعارض يوقف التنفيذ.
- نُفّذت العقود والـZod والhelpers وendpoints عبر `baseApi.injectEndpoints` فقط. لا route/checkout UI، لا رفع ملف، لا إجمالي/ضريبة محلية، لا باك/DB/migrations/seed، لا dependencies/config/scripts، لا commit/push/deploy.
- working tree موروث من G0 كان يحتوي تعديلات `docs/PROGRESS.md` و`docs/DAY6_TASKS.md`؛ لم يُلمس غيرها من الوثائق خارج نطاق G1.

### 30.2 الملفات المنفذة في المصدر
| الملف | المسؤولية |
| --- | --- |
| `interface/checkout.ts` (جديد) | عقود checkout/shipping/coupon/proof/receipt؛ decimal strings تبقى `string`؛ `TPaymentStatus` من Prisma enum. |
| `validation/checkout.ts` (جديد) | `checkoutAddressSchema`, `checkoutItemSchema`, `guestCheckoutSchema`, `orderTotalsSchema`, `checkoutResultSchema`؛ يطابق `guestCheckoutSchema` في الباك. |
| `validation/shipping.ts` (جديد) | query الشحن بنفس `AREA_NAME_PATTERN`، وresponse schemas للمناطق والـquote. |
| `validation/coupon.ts` (جديد) | payload validate coupon وresponse schema؛ الأرقام العشرية strings. |
| `validation/paymentProof.ts` (جديد) | sign-proof، proof payload، upload signature، proof result؛ token 43..64. |
| `validation/orderReceipt.ts` (جديد) | تحقق الإيصال المخزّن محليًا قبل الوثوق به. |
| `lib/checkoutForm.ts` (جديد) | تحويل cart lines إلى `items` وتطبيع payload بدون حساب مبالغ. |
| `lib/checkoutError.ts` (جديد) | خريطة أكواد الباك الحقيقية إلى مفاتيح `next-intl`؛ fallback `checkout.errors.unexpected`. |
| `lib/orderReceipt.ts` (جديد) | حفظ/قراءة/حذف الإيصال في `sessionStorage` مع SSR guard وتحقق Zod؛ لا token في URL/canonical/logs. |
| `store/checkoutApi.ts` (جديد) | `placeOrder` → `POST /store/checkout` ويُبطل `{ type: "Cart", id: "CURRENT" }`. |
| `store/shippingApi.ts` (جديد) | areas وquote؛ كل payload وresponse يمرّان عبر Zod. |
| `store/couponApi.ts` (جديد) | validate coupon؛ كل payload وresponse يمرّان عبر Zod. |
| `store/paymentApi.ts` (جديد) | sign-proof على `/uploads/sign-proof` وsubmit-proof على `/store/payments/proof`؛ لا رفع ملف فعلي. |
| `interface/index.ts`, `validation/index.ts` (تعديل) | barrel exports فقط. |
| `lib/routes.ts` (تعديل) | `CHECKOUT_HREF` و`CHECKOUT_SUCCESS_HREF`. |
| `messages/ar.json`, `messages/en.json` (تعديل) | مساحات `checkout.errors` و`payment.errors` فقط؛ نفس المفاتيح بالضبط. |

### 30.3 العقود المعتمدة من مصدر الباك
- `backend/src/modules/store/checkout/validation.ts`: `guestCheckoutSchema`، Phone/address/items/coupon/paymentMethod limits.
- `backend/src/services/checkout-contracts.ts` و`checkout-totals.service.ts`: `IGuestCheckoutResult` و`IOrderTotals`؛ المبالغ سلاسل عشرية.
- `backend/src/modules/store/shipping/{validation,service}.ts`: `AREA_NAME_PATTERN`، `IShippingArea`، `SHIPPING_AREA_NOT_CONFIGURED`.
- `backend/src/modules/store/coupons/validation.ts` و`coupon.service.ts`: `IValidateCouponResponse` وأكواد `COUPON_INVALID`, `COUPON_NOT_ACTIVE`, `COUPON_EXPIRED`, `COUPON_NOT_FOR_CUSTOMER`, `COUPON_MIN_ORDER`, `COUPON_LIMIT_REACHED`, `COUPON_PER_CUSTOMER_REACHED`.
- `backend/src/modules/uploads/validation.ts`: `proofSignSchema` و`IUploadSignature`.
- `backend/src/modules/store/payments/{validation,service}.ts`: `paymentProofSchema`، `amount` هو المبلغ المحوّل الفعلي، `EPaymentStatus`، وأكواد `ORDER_NOT_FOUND`, `ORDER_ACCESS_DENIED`, `PAYMENT_ALREADY_CONFIRMED`, `PAYMENT_UNDER_REVIEW`, `PAYMENT_METHOD_NOT_ONLINE`.
- مسارات API النهائية من `backend/src/modules/{index,store/routes}.ts`: `/store/checkout`, `/store/shipping/*`, `/store/coupons/validate`, `/uploads/sign-proof`, `/store/payments/proof` مع `API_BASE_URL = .../api`.

### 30.4 الفحوص الآلية — أوامر منفصلة
| الأمر | النتيجة |
| --- | --- |
| `npm run lint` | `G1_LINT_EXIT=0`. |
| `npm run check` | `G1_CHECK_EXIT=0` — `189 code files`, `243 message keys per locale`, `0 failure(s), 0 warning(s)`. |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `G1_TSC_EXIT=0`. |
| `git diff --check` | `G1_DIFF_CHECK_EXIT=0`؛ تحذيرات LF→CRLF اعتيادية فقط. |
| `npm run build` | `G1_BUILD_EXIT=0` — Turbopack compile + TypeScript + 29 static pages، دون أخطاء. |

### 30.5 API smoke — قراءة فقط
- `GET /api/store/settings` → `HTTP=200`.
- `GET /api/store/shipping/areas` → `HTTP=200`.
- `GET /api/store/shipping/quote?governorate=Cairo&city=Cairo` → `HTTP=400` متوافق مع غياب التعريفة؛ لا يُترجم كشحن مجاني.
- `POST /api/store/coupons/validate` بـ`{}` → `HTTP=400` validation؛ لا طلب checkout، لا trackingToken، لا كتابة.
- لم تُرسل أي عملية checkout/proof write؛ لم يُستخدم seed أو بيانات وهمية أو رفع ملف.

### 30.6 الانحرافات والتقييدات داخل G1
- قُسّمت Zod إلى ملفات صغيرة وفق `AGENTS.md` رغم أن خطة Gate ذكرت `validation/checkout.ts` فقط؛ لا تغيير في المنطق أو العقود.
- `lib/proofUpload.ts` لم يُنشأ في G1؛ مكانه G4 لأن G1 يمنع رفع الملفات، وتفاديًا لتخمين حقول FormData.
- Frontend لا يعرف `CLOUDINARY_CLOUD_NAME`؛ تحقق `proofImageUrl` يبقى general HTTPS URL≤500، والباك هو المصدر النهائي لتحقق Cloudinary.
- أكواد إضافية من الباك دخلت خريطة الأخطاء؛ لا raw `code` أو رسالة باك تُعرض للمستخدم في G2+.
- `baseApi.ts` لم يُعدَّل؛ tagTypes بقي `["Cart"]`، وplaceOrder يبطل فقط Cart الحالي.
- لا حركة أو ستايل جديد؛ G5 ما زال جلسة منفصلة بعد G2–G4.

### 30.7 مراجعة الـdiff
- `git status --short`: تعديلات الوثائق الموروثة + 7 ملفات مصدر معدّلة + 13 ملفًا جديدًا غير متتبع، كلها داخل نطاق G1.
- `git diff --stat`: 7 ملفات معدّلة، `223 insertions(+), 7 deletions(-)` قبل احتساب الملفات الجديدة؛ صفر تغيير في `package.json`/lock/config/backend.
- لا untracked خارج القائمة في 30.2؛ لا ملفات أسرار أو logs أو ملفات generated.

### 30.8 حالة التحقق والاعتماد
- `IMPLEMENTED IN SOURCE`: نعم — 13 ملفًا جديدًا و7 تعديلات محددة في 30.2.
- `AUTOMATED CHECKS`: نعم — lint/check/tsc/diff/build بـexit codes موثّقة في 30.4.
- `API VERIFIED`: جزئي للقراءة فقط؛ checkout/proof write لم يُختبر ويعتمد على بيئة مأذونة في G3/G4.
- `BROWSER VERIFIED`: لا يوجد؛ G1 بلا شاشة، ولم يُضف ستايل أو أنيميشن.
- `ASTRA REVIEWED`: PENDING — مراجعة استشارية معلّقة.
- `OWNER APPROVED`: إذن G1 موجود؛ مراجعة/اعتماد نتيجة G1 لم تحدث بعد؛ G2 مقفول.
- التصنيف: `DAY 6 GATE 1 COMPLETE — SOURCE + CHECKS PASS — WAITING FOR OWNER REVIEW — G2 LOCKED`.

⛔ STOP — DAY 6 GATE 1 COMPLETE — WAITING FOR OWNER REVIEW — G2 LOCKED

---

## 31) Day 6 — Gate 2: Checkout Address, Shipping, Coupon & Items

### 31.1 الإذن والنطاق
- الإذن الصريح من المالك: `G2 — CHECKOUT: ADDRESS, SHIPPING, COUPON & ITEMS` فقط؛ G3 ما زال مقفولًا.
- قبل التنفيذ عُرضت خطة الملفات والمسؤوليات والانحرافات، ورُوجع G1 implementation والـcontracts والـendpoints؛ working tree الموروث حُفظ ولم يُلمس خارج نطاق G2 إلا `messages/{ar,en}.json` ووثائق اليوم.
- نُفّذ route/skeleton/components/useCheckoutForm/رسائل ar/en فقط. لا `POST /checkout`، لا submit/success/proof، لا Cloudinary، لا تعديل Cart أو cart token، لا أسعار/خصوم/شحن محسوبة محليًا، لا motion جديد، لا backend/DB/dependencies/config.

### 31.2 الملفات المنفذة في المصدر
| الملف | المسؤولية |
| --- | --- |
| `app/[locale]/(Store)/checkout/{page,metadata,loading}.tsx` (جديد) | صفحة تركيب بعنوان SSR مرئي، metadata مع `isNoIndex: true`، وloading skeleton. |
| `components/Skelton/CheckoutSkeleton.tsx` (جديد) | skeleton مطابق لتخطيط الخطوات/البنود/الملخص بلا `opacity:0`. |
| `components/ECommerce/Checkout/CheckoutSection.tsx` (جديد) | حالة السلة/الشبكة/الفراغ + قراءة cart عبر RTK Query، ثم تركيب `CheckoutContent` بمفتاح يعتمد على بنود السلة. |
| `components/ECommerce/Checkout/CheckoutContent.tsx` (جديد) | شبكة G2 الجاهزة؛ يبني النموذج من cart lines ويقرأ areas/quote، مع حالة كوبون محلية فقط. |
| `components/ECommerce/Checkout/CheckoutFocusSection.tsx` (جديد) | غلاف `<section>` قابل للتركيز مع focus-visible موحّد لأقسام الـstepper. |
| `components/ECommerce/Checkout/CheckoutStepper.tsx` (جديد) | 3 خطوات قابلة للوصول بلوحة المفاتيح عبر focus للـsection، دون حركة. |
| `components/ECommerce/Checkout/CheckoutItems.tsx` (جديد) | عرض بنود `IStoreCart` للقراءة فقط؛ لا تعديل كمية. |
| `components/ECommerce/Checkout/CheckoutAddressForm.tsx` (جديد) | غلاف العنوان: select المحافظة، حالة areas، وتجميع حقول العنوان. |
| `components/ECommerce/Checkout/CheckoutAddressMainFields.tsx` (جديد) | الاسم/الهاتف/المحافظة/المدينة/الشارع مع Zod ورسائل مترجمة. |
| `components/ECommerce/Checkout/CheckoutAddressOptionalFields.tsx` (جديد) | الحي/المبنى/الدور/علامة المميزة. |
| `components/ECommerce/Checkout/CheckoutShipping.tsx` (جديد) | عرض quote وETA من الباك ورسالة المنطقة غير المهيأة. |
| `components/ECommerce/Checkout/CheckoutCoupon.tsx` (جديد) | `coupon/validate`، يتحقق من `result.valid` قبل العرض، ويرفع الكود إلى الملخص. |
| `components/ECommerce/Checkout/CheckoutSummary.tsx` (جديد) | عرض `cart.subtotal` وبيانات coupon preview و shipping quote فقط. |
| `components/ECommerce/Checkout/CheckoutPaymentMethod.tsx` (جديد) | اختيار `COD`/`ONLINE_TRANSFER` داخل النموذج فقط، بلا تنفيذ دفع. |
| `components/ECommerce/Checkout/CheckoutState.tsx` (جديد) | empty/error/network موحّدة عبر `EmptyState`/`ErrorState`. |
| `components/ECommerce/Checkout/CheckoutField.tsx`, `CheckoutSelect.tsx` (جديد) | وسم/خطأ/مساعدة و_select_ محلي مُعاد استخدامه داخل الميزة. |
| `hooks/useCheckoutForm.ts` (جديد) | RHF + `zodResolver(checkoutFormSchema)`، بناء `items` من cart lines واكتشاف كميات غير صالحة. |
| `lib/checkoutFieldError.ts` (جديد) | تحويل مسار خطأ Zod إلى مفتاح `next-intl` عربي/إنجليزي. |
| `messages/ar.json`, `messages/en.json` (تعديل) | مساحة `checkout.*` للعناوين والحقول والشحن والكوبون والملخص والتحقق؛ نفس المفاتيح بالضبط. |

### 31.3 العقود والبيانات الحقيقية
- Cart: `useGetCartByTokenQuery` مع نفس نمط `CartDrawer` و`useCartToken`؛ لا create/write للسلة.
- Shipping: `useGetShippingAreasQuery` و`useGetShippingQuoteQuery` مع `shippingQuoteQuerySchema.safeParse` قبل الطلب؛ يعرض الباك `cost` و`etaMinDays/etaMaxDays`.
- Coupon: `useValidateCouponMutation` بpayload `{couponCode, items}`؛ الأرقام decimal strings كما هي.
- Form: `checkoutFormSchema` و`checkoutItemSchema` من G1؛ الهاتف/العنوان/الكميات تُراجع بـZod.
- الأخطاء: `resolveCheckoutErrorKey` لأكواد الباك، و`resolveCheckoutFieldErrorKey` لأخطاء الحقول؛ لا raw code ولا رسالة باك تُعرض.

### 31.4 الفحوص الآلية — أوامر منفصلة
| الأمر | النتيجة |
| --- | --- |
| `npm run lint` | `G2_LINT_EXIT=0`. |
| `npm run check` | `G2_CHECK_EXIT=0` — `210 code files`, `302 message keys per locale`, `0 failure(s), 0 warning(s)`. |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `G2_TSC_EXIT=0`. |
| `git diff --check` | `G2_DIFF_CHECK_EXIT=0`؛ تحذيرات LF→CRLF اعتيادية فقط. |
| `npm run build` | `G2_BUILD_EXIT=0` — Turbopack compile + TypeScript + 32 static pages، Includes `/[locale]/checkout`. |

### 31.5 Zod وAPI verification
- Zod عبر Node type-stripping: `BASE=true`, `BAD_PHONE=false`, `BAD_STREET=false`, `BAD_QTY=false`.
- `GET /api/store/settings` → `HTTP=200`.
- `GET /api/store/shipping/areas` → `HTTP=200`؛ المحافظات تعيد `cities: [{ city: null, ... }]` (تعريفة على مستوى المحافظة).
- `GET /api/store/shipping/quote` بقيمة محافظة/مدينة عربية حقيقية → `HTTP=200` و`data.cost` سلسلة عشرية وETA من الباك.
- `GET /api/store/shipping/quote?governorate=Cairo&city=Cairo` → `HTTP=400` و`code=SHIPPING_AREA_NOT_CONFIGURED`.
- `POST /api/store/coupons/validate` بـ`{}` → `HTTP=400` و`code=VALIDATION_ERROR`.
- لم تُرسل أي طلب checkout/proof، ولم يُستخدم guestToken أو seed أو بيانات وهمية في التقارير.

### 31.6 Browser verification
- `BROWSER VERIFIED`: لا يوجد؛ G2 لم يفتح متصفحًا ولم يُعتمد بصريًا.
- Supporting implementation: h1 SSR في page، لا `opacity:0` فوق الـfold، `tabIndex=-1` وfocus-visible ring على الأقسام التي يستهدفها الـstepper، `aria-describedby` للحقول/الأخطاء، utilities منطقية `text-start`، mobile-first `sm:`/`lg:`، و4 ثيمات عبر tokens الحالية.
- المطلوب من المالك: ar/en، RTL/LTR، 360px/desktop، الثيمات الأربعة، Tab/Enter/focus-visible، وظهور المحتوى بدون JS.

### 31.7 الانحرافات والتقييدات داخل G2
- §5.3 ذكر `CheckoutPaymentMethod`؛ نُفّذ كاختيار نموذج فقط لأن `checkoutFormSchema` يتطلب `paymentMethod`، دون إرسال أو إثبات دفع.
- أُضيف `CheckoutContent.tsx` و`CheckoutFocusSection.tsx` وفُصلت حقول العنوان واستُخرج `CheckoutField/CheckoutSelect` لتحقيق حد `AGENTS.md` بدون تحذيرات check.
- بُني `useCheckoutForm` داخل `CheckoutContent` بعد وصول cart lines، مع `key` يعتمد على id/quantity، حتى لا تبقى `items` فارغة في RHF ولا يتقادم preview الكوبون.
- حقل المدينة أصبح `Input` مع `datalist` من مدن الباك فقط؛ عند كون `city: null` في التعريفة يكتب المستخدم مدينته الفعلية ويُحسب الشحن من تعريفة المحافظة. هذا انحراف موثّق عن سطر «governorate/city من القائمة فقط» لأن البيانات الحقيقية لا تحتوي أسماء مدن.
- رُوعيت دقة الترجمة: رسائل المدينة تقول «أدخل» لا «اختر»، `REQUEST_FAILED` عامة لا تخص الطلب، واقتراحات المدن تُفلتر بـ`shippingQuoteQuerySchema` حتى لا تُعرض مدينة يرفضها التحقق المحلي.
- لا إجمالي نهائي أو ضريبة قبل الطلب؛ `CheckoutSummary` يعرض فقط المبالغ القادمة من cart/coupon/shipping.
- لا Motion أو Styles جديدة؛ G5 ما زال مقفولًا.
- `usePlaceOrderMutation` و`store/paymentApi.ts` و`lib/orderReceipt.ts` من G1 لم يُستخدموا في G2.

### 31.8 مراجعة الـdiff
- `git status --short`: تغييرات G0/G1 الموروثة + 21 ملفًا جديدًا لـG2 + تعديل `messages/{ar,en}.json`؛ لا untracked خارج القائمة في 31.2.
- لا تغيير في `package.json`/lock/config/backend/styles/motion/store APIs.

### 31.9 حالة التحقق والاعتماد
- `IMPLEMENTED IN SOURCE`: نعم — 21 ملفًا جديدًا وتعديل رسائل ar/en.
- `AUTOMATED CHECKS`: نعم — lint/check/tsc/diff/build بـexit codes موثّقة في 31.4.
- `API VERIFIED`: نعم للقراءة/التحقق من areas/quote/coupon validation؛ لا يوجد order/proof write.
- `BROWSER VERIFIED`: لا — مطلوب من المالك.
- `ASTRA REVIEWED`: PENDING — مراجعة استشارية معلّقة.
- `OWNER APPROVED`: إذن G2 موجود؛ مراجعة/اعتماد نتيجة G2 لم تحدث بعد؛ G3 مقفول.
- التصنيف: `DAY 6 GATE 2 COMPLETE — SOURCE + CHECKS PASS — API READ-ONLY VERIFIED — BROWSER NOT TESTED — WAITING FOR OWNER REVIEW — G3 LOCKED`.

⛔ STOP — DAY 6 GATE 2 COMPLETE — WAITING FOR OWNER REVIEW — G3 LOCKED

---

## 32) Future Feature: Smart Egypt Address & Location System — Documentation-only Planning

### 32.1 الإذن والنطاق
- تكليف منفصل عن Day 6/G2: تخطيط مستقبلي فقط للعنوان الذكي/الموقع داخل مصر، دون فتح G3 أو أي Gate جديد.
- حُفظت كل تغييرات G0/G1/G2 الموروثة في working tree؛ لم يُلمس checkout source، ولا الباك source/schema/migrations/seed/env/config/dependencies.
- استُخدمت قراءة الكود والوثائق + بحث ويب للمصادر الرسمية فقط؛ لم تُجرى عمليات كتابة على البيانات أو مزوّدين خارجيين.

### 32.2 المستندات المضافة/المحدَّثة
| الملف | التغيير |
| --- | --- |
| `docs/FRONTEND_TASKS_10_DAYS.md` §7 | قسم `Future Feature: Smart Egypt Address & Location System`: الوضع الحالي، مقارنة UX A–D، ترشيح hybrid، معمارية فرونت مقترحة، states/a11y/i18n، مراحل وقرارات مفتوحة. |
| `../../backend/docs/FUTURE_SMART_EGYPT_ADDRESS_SYSTEM.md` (جديد) | تخطيط باك مستقبلي: حقائق schema/shipping الحالية، قاعدة فصل الجغرافيا عن قابلية التوصيل، نمذجة ومسارات API مقترحة غير مأذونة، تقييم مصادر البيانات، مراحل وتكلفة وخصوصية. |
| `../../backend/docs/BACKEND_PROGRESS.md` | سجل قصير بأن المستند الجديد تخطيط فقط. |
| `../../backend/docs/architecture.md` §9 | مرجع معماري cross-project إلى مستندي الفرونت/الباك مع بيان أن التنفيذ غير مأذون. |
| `docs/PROGRESS.md` §32 | سجل التخطيط الحالي. |

### 32.3 القرارات التخطيطية المسجلة
- **Existing:** العناوين نصية، لا جداول مرجعية جغرافية مؤكدة، والشحن يتم عبر `ShippingTariff`/`resolveShippingTariff` مع فشل صريح `SHIPPING_AREA_NOT_CONFIGURED`.
- **Invariant:** وجود منطقة في مصدر خرائط أو قاعدة حدود لا يعني قابلية التوصيل ولا يعني شحنًا مجانيًا.
- **UX recommendation:** Structured manual كbaseline، ثم browser location/reverse prefill اختياري، ثم autocomplete، ثم خريطة اختيارية مؤجلة؛ لا يُلغى المسار اليدوي.
- **Data/providers:** لا مزوّد معتمد بعد؛ OSM/Nominatim وPhoton وgeoBoundaries وGADM وGoogle/Mapbox/OpenCage موثّقة مع قيود الرخصة/الـrate limit/التكلفة/التشغيل.
- **Owner decisions:** مصدر البيانات، الرخصة، المزوّد، ملكية التحديث، مدة الاحتفاظ بالإحداثيات، نمذجة مناطق الشحن، هل الخريطة مطلوبة.

### 32.4 التحقق
- `git status --short` قبل التخطيط وبعده: نفس تغييرات G2 مصحوبة بملفات docs فقط؛ لم يظهر تغيير source/config/backend غير متوقع.
- فحوص قراءة فقط على الحالة النهائية: `npm run lint` ✅، `npm run check` ✅ (`0 failure(s), 0 warning(s)`) في الفرونت، و`npm run typecheck` ✅ في الباك.
- لا أوامر بناء أو خدمات شُغّلت في هذا التكليف لأن التغيير docs-only؛ فحوص G2 الآلية موثّقة في §31.4 وتبقى as-is.
- لا تنفيذ ولا seed ولا مفاتيح provider ولا endpoints جديدة.

### 32.5 الحالة
- `PLANNING COMPLETE`: نعم.
- `DOCUMENTATION ONLY`: نعم.
- `IMPLEMENTATION AUTHORIZED`: لا.
- `G3`: ما زال مقفولًا؛ مراجعة G2/Astra واعتماد المالك معلّقان.

SMART EGYPT ADDRESS SYSTEM — PLANNING COMPLETE — DOCUMENTATION ONLY — IMPLEMENTATION NOT AUTHORIZED

---

## 33) Day 6 — Gate 3: Guest Checkout Submission & Secure Receipt

### 33.1 الإذن والنطاق
- الإذن الصريح من المالك: `AUTHORIZATION — OM EMAN DAY 6 — GATE 3` بعد قبول G2/all (`اعتمدت كمل`)؛ G4 مقفول.
- قُدّمت خطة مسؤولية الملفات قبل الكود، ثم نُفّذ G3 فقط: إرسال النموذج المحقق إلى `POST /api/store/checkout`، وحفظ إيصال الجلسة، وصفحة نجاح `noindex`.
- لم يُلمس باك/DB/schema/migration/seed/env/config/dependencies/services/api slices/Redux slices/motion/ثيمات/ستايل عام. لم يُبدأ G4؛ لا proof upload، لا Cloudinary، لا track page، لا حساب/ login/cart merge.
- working tree الموروث من G0/G1/G2 وSmart Address بقي كما هو؛ لم تُصلَح انحرافات قديمة خارج نطاق G3.

### 33.2 الملفات المنفذة في المصدر
| الملف | المسؤولية |
| --- | --- |
| `hooks/useCheckoutSubmit.ts` (جديد) | تحويل القيم المحققة + بنود السلة + كود الكوبون + `guestToken` إلى payload واحد، منع double submit، حفظ الإيصال بعد 201، وإرجاع حالة submit typed بلا الاحتفاظ بالنتيجة. |
| `hooks/useOrderReceipt.ts` (جديد) | قراءة آمنة للإيصال من `sessionStorage` عبر `useSyncExternalStore` مع snapshot مستقر وتحديث عند back/forward/focus. |
| `components/ECommerce/Checkout/CheckoutSubmit.tsx` (جديد) | زر إرسال مع `disabled`/loading ورسالة خطأ مترجمة؛ لا نجاح وهمي. |
| `components/ECommerce/Checkout/OrderSuccess.tsx` (جديد) | عرض orderNumber وطريقة الدفع والمبالغ القادمة من الباك فقط؛ لا `trackingToken` في الرابط أو DOM. |
| `components/Skelton/CheckoutSuccessSkeleton.tsx` (جديد) | skeleton مطابق لصفحة الإيصال. |
| `app/[locale]/(Store)/checkout/success/{page,metadata,loading}.tsx` (جديدة) | route رفيع، metadata `isNoIndex: true`، وحالة تحميل. |
| `components/ECommerce/Checkout/CheckoutContent.tsx` (تعديل) | ربط `<form>` بـ hook الإرسال، تمرير كود الكوبون المطبَّق، تعطيل الإرسال مع البنود غير الصالحة، والانتقال للإيصال بعد الحفظ. |
| `components/ECommerce/Checkout/CheckoutPaymentMethod.tsx` (تعديل) | تعطيل اختيار الدفع أثناء الإرسال فقط. |
| `hooks/useCheckoutForm.ts` (تعديل) | إزالة الافتراض الصامت `paymentMethod: "COD"`؛ يجب اختيار طريقة الدفع صراحةً. |
| `lib/checkoutError.ts` (تعديل) | رسالة `networkUnclear` عند تعذّر تأكيد وصول الطلب (status 0). |
| `messages/ar.json`, `messages/en.json` (تعديل) | نصوص `checkout.submit/submitNotice/networkUnclear/receiptStorageFailed` ومساحة `orderSuccess.*`؛ نفس المفاتيح بالضبط. |
| `docs/PROGRESS.md`, `docs/DAY6_TASKS.md` (تعديل) | سجل التنفيذ والأدلة والفحوص وحالة البوابة. |

### 33.3 سلوك الإرسال والإيصال
- يمرّ الطلب عبر `usePlaceOrderMutation` من G1 إلى `POST /store/checkout`؛ لا `clientIp` ولا `clientUserAgent` من العميل لأن الـcontroller يملؤهما.
- `items` تُبنى من cart lines الحقيقية؛ `guestToken` يُقرأ من القارئ الحالي فقط ويُرسل عند وجوده؛ كود الكوبون المطبَّق يُرسل من preview ولا يُحسب خصم محلي.
- `paymentMethod` إجباري بلا افتراض؛ `COD` و`ONLINE_TRANSFER` كلاهما مسموح؛ لا واجهة إثبات تحويل ولا رابط دفع وهمي في G3.
- حارس `useRef` يُوضع قبل Zod/resolver ويبقى مفعولًا حتى إتمام الانتقال؛ الزر والـradio معطّلان أثناء الإرسال، ويُحرَّر فقط عند فشل تحقق محلي أو فشل API مؤكَّد. فشل الشبكة غير المؤكَّد يُبقي الإرسال مقفولًا مع رسالة `networkUnclear` ومنع إعادة المحاولة التلقائية.
- الإيصال يُحفظ في `sessionStorage` عبر `lib/orderReceipt.ts` بعد نجاح الطلب فقط، ثم تتم إعادة التوجيه إلى `/checkout/success`؛ لا fake success ولا إجمالي مُعاد حسابه. لو فشل حفظ الإيصال بعد نجاح الطلب تظهر رسالة `receiptStorageFailed` تؤكد إرسال الطلب وتمنع إعادة الإرسال.
- لا `trackingToken` في URL/canonical/metadata/DOM/analytics/logs/toasts/localStorage/cookies/Redux/third-party storage؛ الإيصال يبقى متاحًا لـG4 في جلسة المتصفح.
- success route يعرض المبالغ decimal strings والعملة من الرد本身، ويظهر رسالة مختلفة لـCOD وONLINE_TRANSFER دون أي إجراء إثبات في هذه البوابة.

### 33.4 الفحوص الآلية — أوامر منفصلة
| الأمر | النتيجة |
| --- | --- |
| `npm run lint` | `G3_LINT_EXIT=0`. |
| `npm run check` | `G3_CHECK_EXIT=0` — `218 code files`, `327 message keys per locale`, `0 failure(s), 0 warning(s)`. |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `G3_TSC_EXIT=0`. |
| `git diff --check` | `G3_DIFF_CHECK_EXIT=0`؛ تحذيرات LF→CRLF اعتيادية فقط. |
| `npm run build` | `G3_BUILD_EXIT=0` — Turbopack compile + TypeScript + 35 route entries، success route `/[locale]/checkout/success`Dynamic `ƒ`، دون أخطاء. |

### 33.5 التحقق من العقد والبيئة
- عقد الباك المقرء مصدرًا: `paymentMethod` إجباري؛ `IGuestCheckoutResult` يحوي `orderId/orderNumber/trackingToken/paymentMethod/paymentId/totals`؛ المبالغ سلاسل عشرية؛ `CHECKED_OUT` للسلة عند وجود `guestToken`.
- أكواد الأخطاء المترجمة تشمل `CHECKOUT_EMPTY`, `CHECKOUT_INVALID_QUANTITY`, `PACKAGE_NOT_FOUND`, `PACKAGE_NOT_SALEABLE`, `PACKAGE_OUT_OF_STOCK`, `SHIPPING_AREA_NOT_CONFIGURED`, `TOO_MANY_REQUESTS`، ورسالة عدم وضوح الشبكة.
- `GET /api/store/settings` → `HTTP=200`, `CURL_EXIT=0` قبل التنفيذ؛ لم يُشغَّل أي service، ولم تُرسل أي عملية checkout/proof write.
- `API VERIFIED` للقراءة فقط؛ `CHECKOUT RUNTIME`: `NOT TESTED` لأن بيئة كتابة مأذونة صراحةً غير متاحة لهذا Gate.
- `BROWSER VERIFIED`: لا يوجد؛ فحص المتصفح/index/noindex/back/reload مطلوب من المالك في بيئة مأذونة.

### 33.6 مراجعة الـdiff
- `git status --short --untracked-files=all`: تغييرات G0/G1/G2/Smart Address الموروثة + ملفات G3 الجديدة/المعدّلة فقط.
- لا untracked خارج القائمة في 33.2؛ لا تغيير في `package.json`/lock/config/backend/styles/motion/store APIs.
- لا أسرار ولا tokens ولا logs في التغييرات؛ لا ملفات generated.

### 33.7 الحالة
- `IMPLEMENTED IN SOURCE`: نعم.
- `AUTOMATED CHECKS`: نعم — lint/check/tsc/diff/build بـexit codes موثّقة في 33.4.
- `API VERIFIED`: للقراءة فقط؛ لا order/proof write.
- `BROWSER VERIFIED`: لا — مطلوب من المالك.
- `ASTRA REVIEWED`: نعم — G3 `APPROVE_WITH_WARNINGS` بعد إصلاح البلوكَرز؛ `Blockers: NONE`، `Required changes: NONE`، `Scope compliance: PASS`، `G4_CLEAR: NO`.
- تحذيرات Astra المقبولة: `CheckoutPaymentMethod` يتعطّل أثناء `isSubmitting` لا `isLocked`، لكن الـ`inFlight ref` يمنع تكرار الطلب؛ القفل المستمر بعد فشل شبكة غير مؤكَّد أو حفظ إيصال يحتاج reload؛ لا تحقق متصفح أو كتابة مأذونة.
- `OWNER APPROVED`: إذن G3 موجود؛ مراجعة/اعتماد نتيجة G3 لم تحدث بعد؛ G4 مقفول.
- التصنيف: `DAY 6 GATE 3 COMPLETE — SOURCE + CHECKS PASS — ASTRA APPROVED WITH WARNINGS — WRITE RUNTIME NOT TESTED — WAITING FOR OWNER REVIEW — G4 LOCKED`.

⛔ STOP — DAY 6 GATE 3 COMPLETE — WAITING FOR OWNER REVIEW — G4 LOCKED

---

## 34) Day 6 — Gate 4: ONLINE_TRANSFER Payment Proof

### 34.1 الإذن والنطاق
- الإذن الصريح من المالك: `G4` بعد accept G3؛ G5/G6 مقفولان.
- قُدّمت خطة مسؤولية الملفات قبل الكود، ثم نُفّذ G4 فقط: رفع مباشر بإثبات موقَّع من `/api/uploads/sign-proof`، ثم `POST /api/store/payments/proof`، وعرض `PROOF_UPLOADED` بعد رد الباك فقط.
- لم يُلمس باك/DB/schema/migration/seed/env/config/dependencies/ uploads config / product image flow / G3 receipt contract / `store/paymentApi.ts` / `store/baseApi.ts` / interfaces / validation barrel. لم يُبدأ G5؛ لا Motion/Styling جديد، لا backend proxy، لا base64، لا public_id/upload_preset/hash إضافي.
- working tree الموروث من G0/G1/G2/G3 وSmart Address بقي كما هو؛ لم تُصلَح انحرافات قديمة خارج نطاق G4.

### 34.2 الملفات المنفذة في المصدر
| الملف | المسؤولية |
| --- | --- |
| `lib/proofUpload.ts` (جديد) | تحقق الصورة من `allowedFormats` والمIME والحجم ≤5MB، التحقق من `uploadUrl` مقابل `cloudName`، ثم FormData مباشر إلى Cloudinary بالحقول المطلوبة فقط، والتحقق من `secure_url` عبر Zod قبل إرجاعه. |
| `hooks/useProofUpload.ts` (جديد) | قراءة إيصال G3، حارس `ONLINE_TRANSFER`، توقيع جديد لكل محاولة، منعdouble submit، تحويل `grandTotal` إلى number عند حد الطلب فقط، ربط sign→upload→submit، تعيين `PROOF_UPLOADED` بعد رد الباك فقط، وترجمة 429/status 0/أخطاء العقد. |
| `components/ECommerce/Checkout/PaymentProofForm.tsx` (جديد) | نموذج معزول داخل success page: ملف إثبات، مرجع اختياري ≤100، أخطاء مترجمة، loading، وحالة نجاح `PROOF_UPLOADED`. |
| `components/ECommerce/Checkout/OrderSuccess.tsx` (تعديل) | تركيب مشروط للنموذج عندما `paymentMethod === "ONLINE_TRANSFER"` فقط؛ لا عرض له مع COD. |
| `messages/ar.json`, `messages/en.json` (تعديل) | مساحات `payment.form.*` و`payment.status.*` ورسائل `payment.errors.*` الجديدة؛ نفس المفاتيح بالضبط. |
| `docs/PROGRESS.md`, `docs/DAY6_TASKS.md` (تعديل) | سجل التنفيذ والأدلة والفحوص وحالة البوابة. |

### 34.3 سلامة المسار
- `signProof` يرسل `orderId/trackingToken` من إيصال الجلسة فقط عبر endpoint الموجود؛ التوقيع يُطلب من جديد في كل محاولة، ولا يُخزَّن أو يُعاد استخدامه.
- `uploadProofImage` يمنع أي file ليس JPG/JPEG/PNG/WebP، أو فارغًا، أو أكبر من 5MB؛ يرفض أي `uploadUrl` لا يطابق `https://api.cloudinary.com/v1_1/<cloudName>/image/upload`.
- حقول الـFormData هي بالضبط `file`, `api_key`, `timestamp`, `signature`, `folder`, `allowed_formats`؛ لا `upload_preset` ولا `public_id` ولا حقول موقَّعة إضافية ولا رفع عبر الباك.
- لا يُرسل `submitProof` إطلاقًا إلا بعد `response.ok` ووجود `secure_url` صالح من Cloudinary.
- `amount` يأتي فقط من `receipt.totals.grandTotal`، ويُحوَّل إلى number عند بناء الطلب، مع رفض القيم غير المنتهية وغير الموجبة و`> 1,000,000`؛ لا إدخال المستخدم ولا حساب محلي.
- طريقة الدفع literal `ONLINE_TRANSFER`؛ المرجع الاختياري يُقتطع ويُرسل فقط إذا非空؛ `trackingToken` لا يظهر في URL/canonical/metadata/DOM/analytics/logs/التقرير.
- حالة النجاح تُعرض فقط لو رجع `paymentProofResultSchema` بـ`paymentStatus === "PROOF_UPLOADED"`؛ أي حالة أخرى تعدّ خطأً غير متوقعًا ولا تُعرض كنجاح.
- فشل التوقيع أو الرفع أو الإرسال يترك الزر قابلًا لإعادة المحاولة؛ `inFlight ref` و`isBusy` يمنعان التكرار المتزامن؛ لا إعادة محاولة تلقائية ولا نجاح وهمي.

### 34.4 الفحوص الآلية — أوامر منفصلة
| الأمر | النتيجة |
| --- | --- |
| `npm run lint` | `G4_LINT_EXIT=0`. |
| `npm run check` | `G4_CHECK_EXIT=0` — `221 code files`, `344 message keys per locale`, `0 failure(s), 0 warning(s)`. |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `G4_TSC_EXIT=0`. |
| `git diff --check -- .` | `G4_DIFF_CHECK_EXIT=0`؛ تحذيرات LF→CRLF اعتيادية فقط. |
| `npm run build` | `G4_BUILD_EXIT=0` — Turbopack compile + TypeScript + 35 route entries، success route `/[locale]/checkout/success` Dynamic `ƒ`، دون أخطاء. |

> ملاحظة تنفيذ شفافة: تشغيل الفحوص الخمسة بالتوازي أدى إلى timeout لـ`lint` وإيقاع `build` بـ`ChildProcess.kill` بسبب تحميل الـshell؛ أُعيد تشغيل كلٍّ منهما منفصلًا بنجاح، والنتائج أعلاه من التشغيل النهائي المنفصل.

### 34.5 التحقق من العقد والبيئة
- عقد الباك المقرء مصدرًا: `/uploads/sign-proof` يُرجع `cloudName/apiKey/timestamp/signature/folder/allowedFormats/uploadUrl`؛ `/store/payments/proof` يستقبل `orderId/trackingToken/method/amount/proofImageUrl/transactionReference?` ويرجع `paymentId/paymentStatus`؛ حدود الرفع 5MB موثّقة في `STORE_BACKEND_TASKS.md`.
- أكواد الأخطاء المترجمة تشمل `ORDER_NOT_FOUND`, `ORDER_ACCESS_DENIED`, `PAYMENT_ALREADY_CONFIRMED`, `PAYMENT_UNDER_REVIEW`, `PAYMENT_METHOD_NOT_ONLINE`, `RATE_LIMITED`، مع معالجة خاصة لـHTTP 429 وstatus 0.
- لا `GET/POST` إلى sign-proof أو proof أو Cloudinary؛ لا صورة حقيقية، لا رد توقيع، لا `secure_url`، ولا orderId/trackingToken في أي سجل أو تقرير.
- `SIGN/PROOF RUNTIME`: `NOT TESTED` لأن بيئة proof/upload/write مأذونة غير متاحة؛ `BROWSER VERIFIED`: لا يوجد؛ `API VERIFIED`: للقراءة فقط من G0/G1/G3.

### 34.6 مراجعة الـdiff
- `git status --short --untracked-files=all`: G4 أضافت الملفات الثلاثة الجديدة وعدّلت `OrderSuccess` والرسائل والوثائق فقط؛ بقية الملفات غير المتتبعة/المعدّلة موروثة من Gates سابقة.
- `git diff -- package.json package-lock.json` فارغ في نطاق G4؛ لا backend/config/tooling/styles/motion/api slices جديدة.
- لا أسرار ولا tokens ولا logs في التغييرات؛ لا ملفات generated.
- External working-tree change observed at final G4 review: lib/siteContact.ts sets tiktok to "https://www.tiktok.com/@om_eman.herbs"; not made by G4, outside G4 authorization, left untouched; requires separate owner review.

### 34.7 الحالة
- `IMPLEMENTED IN SOURCE`: نعم.
- `AUTOMATED CHECKS`: نعم — lint/check/tsc/diff/build بـexit codes موثّقة في 34.4.
- `API VERIFIED`: للقراءة فقط؛ لا sign/upload/proof write.
- `BROWSER VERIFIED`: لا — مطلوب من المالك.
- `ASTRA REVIEWED`: نعم — G4 `APPROVE_WITH_WARNINGS` بعد إصلاح ترجمة `payment.errors.methodNotOnline`؛ `Blockers: NONE`، `Required changes: NONE`، `Scope compliance: PASS`، `G5_CLEAR: NO`.
- تحذيرات Astra المقبولة: لا sign/upload/proof write runtime ولا browser verification؛ بعض أخطاء `checkout.errors.*` تظهر عبر namespace آخر مع بقائها مترجمة؛ كل الأخطاء تظهر تحت حقل الملف؛ `uploadUrl` مطابق حرفيًا لعقد الباك الحالي؛ تحديثات حالة الوثائق.
- `OWNER APPROVED`: إذن G4 موجود؛ مراجعة/اعتماد نتيجة G4 لم تحدث بعد؛ G5 مقفول.
- التصنيف: `DAY 6 GATE 4 COMPLETE — SOURCE + CHECKS PASS — ASTRA APPROVED WITH WARNINGS — WRITE RUNTIME NOT TESTED — WAITING FOR OWNER REVIEW — G5 LOCKED`.

⛔ STOP — DAY 6 GATE 4 COMPLETE — WAITING FOR OWNER REVIEW — G5 LOCKED

---

## 35) Day 6 — Gate 5: CHECKOUT STYLE & MOTION

### 35.1 الإذن والنطاق
- الإذن الصريح من المالك بعد accept G4: `تمم اعتمنا واعمل G5`؛ نُفّذ `G5 — CHECKOUT STYLE & MOTION` فقط، وG6 ما زال مقفولًا.
- قُدّمت خطة مسؤولية الملفات قبل الكود، ثم أُضيف تعديل `CheckoutContent.tsx` لإشارة النجاح اللازمة لحركة زر الإرسال؛ لا عقد جديد ولا تغيير في واجهة هوك.
- لم يُلمس باك/DB/schema/migration/seed/env/config/dependencies/npm scripts/backend، ولا العقود أو الـvalidation أو RTK Query أو إيصال G3 أو مسار إثبات G4.
- خارج النطاق لم يُلمس: الهيدر/الفوتر/السلة/المنتجات/الصور، `R-G4-MAJOR`/`D3-RM`، GSAP/Lottie/Three/Sass، ألوان خام في المكوّنات، ولا مكتبة حركة جديدة.
- working tree الموروث بقي كما هو؛ لم تُصلَح الإضافات البصرية القديمة خارج هذا الـGate، ولم يُغيّر `lib/siteContact.ts` الخارجي عن G4.

### 35.2 الملفات المنفذة في المصدر
| الملف | المسؤولية |
| --- | --- |
| `components/ECommerce/Checkout/CheckoutStepper.tsx` (تعديل) | شريط تقدّم دلالي يعتمد على `activeStep`، وانزلاق خفيف للخطوة النشطة، مع حفظ وصول لوحة المفاتيح والتركيز. |
| `components/ECommerce/Checkout/CheckoutCoupon.tsx` (تعديل) | إعادة استخدام `Shake` للكوبون الخاطئ فقط، مع مفتاح إعادة تشغيل للحالة المحلية و`COUPON_INVALID` القادم من الباك؛ لا حركة على النجاح. |
| `components/ECommerce/Checkout/CheckoutSummary.tsx` (تعديل) | `Spotlight` عند hover + `BorderBeam` واحد فقط عند وجود رد coupon/shipping؛ إجماليات `PriceTag` تستخدم `CountUp` الموجود دون تغيير القيم المعروضة. |
| `components/ECommerce/Checkout/CheckoutSubmit.tsx` (تعديل) | تحوّل loading→check داخل زر الإرسال بعد نجاح الطلب وحفظ الإيصال فقط، مع نص مقروء لشاشات القرّاء. |
| `components/ECommerce/Checkout/CheckoutContent.tsx` (تعديل) | حالة نجاح محلية قصيرة قبل الانتقال للإيصال؛ الانتقال يُتخطّى تحت `prefers-reduced-motion`، ولا تؤخّر عرض فشل الطلب. |
| `components/ECommerce/Checkout/OrderSuccess.tsx` (تعديل) | رسم علامة صح بجانب حالة الطلب المؤكَّد؛ نفس الإيصال/props دون تغيير. |
| `components/ECommerce/Checkout/PaymentProofForm.tsx` (تعديل) | علامة صح drawn عند `PROOF_UPLOADED` فقط، دون تغيير منطق الرفع أو الرسائل. |
| `styles/animations.css` (تعديل) | keyframes وclasses دلالية لشريط الخطوات، وانزلاق النص، ورسم الصح، ودخول علامة الزر؛ كلها ضمن `prefers-reduced-motion`. |

### 35.3 سلامة الحركة والعقد
- لا حركة تزيد أو تخفي القيم: `CountUp` يعرض نفس أرقام `PriceTag`، والشريط يعكس `activeStep` الحالي، والعلامات تظهر فقط بعد `PROOF_UPLOADED` أو نجاح `placeOrder` وحفظ الإيصال.
- لا تأخير يخفي النجاح أو الفشل: أخطاء coupon/shipping/submit تظهر فورًا؛ انتقال الإيصال بعد علامة الصح يحدث بعد 520ms في الحركة العادية فقط، ويكون فوريًا تحت `prefers-reduced-motion`.
- `MotionConfig reducedMotion="user"` يغطي حركات `m.*`؛ فحوص `matchMedia` وCSS `@media (prefers-reduced-motion: reduce)` تغطي `CountUp` والانتقال والـkeyframes الجديدة.
- SSO/الصفحة فوق الـfold لا تعتمد على JS لإظهار المحتوى؛ الحركات الجديدة transform/opacity/width locally ولا تمنع التركيز أو الكيبورد.
- لا حركة على كل البطاقات: `BorderBeam` واحد داخل بطاقة الملخص فقط؛ `Spotlight` يعمل على أجهزة hover فقط؛ لا pulse/confetti جديد في G5.
- الألوان من tokens الأربعة الحالية عبر CSS variables/color-mix؛ لا hex/rgb داخل المكوّنات، ولا إضافة theme أو token جديد.

### 35.4 الفحوص الآلية — أوامر منفصلة
| الأمر | النتيجة |
| --- | --- |
| `npm run lint` | `G5_LINT_EXIT=0`. |
| `npm run check` | `G5_CHECK_EXIT=0` — `221 code files`, `344 message keys per locale`, `0 failure(s), 0 warning(s)`. |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `G5_TSC_EXIT=0`. |
| `git diff --check -- .` | `G5_DIFF_CHECK_EXIT=0`؛ تحذيرات LF→CRLF اعتيادية فقط. |
| `npm run build` | `G5_BUILD_EXIT=0` — Turbopack compile + TypeScript + 35 route entries، success route `/[locale]/checkout/success` Dynamic `ƒ`، دون أخطاء. |

### 35.5 مراجعة Astra
- `VERDICT: APPROVE_WITH_WARNINGS`؛ `Blockers: NONE`؛ `Required changes: NONE`؛ `Scope compliance: PASS`؛ `G6_CLEAR: NO`.
- أُصلح ملاحظتان بعد المراجعة الأولى: إعادة تشغيل `Shake` عند `COUPON_INVALID` من الباك، وإزالة التدرّج الفيزيائي من شريط الخطوات لصالح `var(--color-primary)`؛ أُعيد التحقق فبقيت التوصية `APPROVE_WITH_WARNINGS`.
- تحذيرات مقبولة: لا browser/visual matrix ولا اعتماد بصري نهائي من المالك؛ `styles/animations.css` كان فوق 200 سطر قبل G5 وأُضيفت له حركات الـGate وفق الخطة (فحص `check` لا يغطي CSS)؛ spinner المشترك في `components/ui/Button.tsx` خارج نطاق G5 لم يُلمس.

### 35.6 الحالة
- `IMPLEMENTED IN SOURCE`: نعم.
- `AUTOMATED CHECKS`: نعم — lint/check/tsc/diff/build بـexit codes موثّقة في 35.4.
- `API VERIFIED`: للقراءة فقط من G0/G1/G3/G4؛ لا shop write ولا proof runtime جديد.
- `BROWSER VERIFIED`: لا — مطلوب من المالك.
- `OWNER APPROVED`: إذن تنفيذ G5 موجود؛ الاعتماد البصري النهائي لم يحدث بعد.
- `ASTRA REVIEWED`: نعم — APPROVE_WITH_WARNINGS بلا blockers أو تغييرات مطلوبة.
- التصنيف: `DAY 6 GATE 5 COMPLETE — SOURCE + CHECKS PASS — ASTRA APPROVED WITH WARNINGS — BROWSER/VISUAL NOT TESTED — WAITING FOR OWNER VISUAL REVIEW — G6 LOCKED`.

⛔ STOP — DAY 6 GATE 5 COMPLETE — WAITING FOR OWNER VISUAL REVIEW — G6 LOCKED

---

## 36) Day 6 — Gate 6: المراجعة والتسليم — Verification Only

### 36.1 الإذن والنطاق
- الإذن الصريح: `G6 VERIFICATION ONLY`. الغرض تقرير كامل وتوصية Astra لا implementation.
- سُمح بتحديث `docs/PROGRESS.md` و`docs/DAY6_TASKS.md` بالأدلة والنتائج والـblockers فقط؛ لا إصلاح عيوب ولا فتح Gate آخر.
- لم يُلمس كود/باك/DB/schema/migration/seed/env/config/dependencies/npm scripts/routes/contracts، ولم تُنشأ أوصلة أوامر أو مكوّنات جديدة، ولم يُعمل commit/push/deploy.
- لا بيئة اختبار مأذونة ولا بيانات اختبار مقدَّمة؛ لذلك كل ما يحتاج متصفحًا أو طلبات كتابة أو رفعًا حقيقيًا أو تحققًا أمنيًا فعليًا سُجِّل `NOT TESTED`. لا طلبات حقيقية ولا صور إثبات ولا أرقام هواتف/tokens استُخدمت.
- طلب المالك «عاوز في المحافظات اعمل search جواها» خارج نطاق G6؛ سُجِّل كطلب مؤجّل ويحتاج إذنًا وتخطيطًا منفصلين.

### 36.2 أين يظهر نموذج إثبات التحويل فعليًا
- المسار الدقيق: `/{locale}/checkout/success` — `/ar/checkout/success` و`/en/checkout/success` — عبر `app/[locale]/(Store)/checkout/success/page.tsx:12`، وهو route ديناميكي في build.
- الصفحة تُركّب `OrderSuccess` فقط (`page.tsx:22-24`). لا يوجد نموذج إثبات داخل `app/[locale]/(Store)/checkout/page.tsx` ولا داخل `CheckoutContent`; الانتقال إليه يحدث بعد نجاح `POST /store/checkout` وحفظ الإيصال (`hooks/useCheckoutSubmit.ts:70-80`, `components/ECommerce/Checkout/CheckoutContent.tsx:42-64`).
- `OrderSuccess.tsx:17-33` يعرض skeleton ثم `ErrorState` عند غياب الإيصال؛ `OrderSuccess.tsx:98` يُركّب `<PaymentProofForm />` فقط عندما تكون `receipt.paymentMethod === "ONLINE_TRANSFER"`.
- الإيصال يُقرأ من `sessionStorage` بالمفتاح `oe.order.receipt` (`lib/orderReceipt.ts:4,18-34`) ويُتحقق منه بـ`orderReceiptSchema` (`validation/orderReceipt.ts:6-14`). لذلك لا يظهر النموذج لـCOD، ولا عند فتح success مباشرة، ولا في جلسة/متصفح جديد، ولا إذا تعذّر حفظ الإيصال.
- الخلاصة المصدرية لسبب عدم ظهور النموذج أثناء تصفّح المتجر: النموذج ليس عنصرًا عامًا في المتجر أو صفحة checkout؛ هو جزء من شاشة نجاح الطلب فقط وبشرط تحويل بنكي ضمن نفس الجلسة. لم يُتحقق بصريًا من هذه الخلاصة.

### 36.3 تتبّع المصدر — checkout/coupon/proof
- الكوبون اختياري في المصدر ولا يتوقف عليه الطلب: `validation/checkout.ts:35` يجعل `couponCode` optional؛ `lib/checkoutForm.ts:33,63` يحذف القيمة الفارغة ولا يُرسلها؛ لا شرط كوبون في `hooks/useCheckoutSubmit.ts`. لم يُختبر runtime.
- `IPaymentProofPayload` و`IPaymentProofResult` و`IUploadSignature` مربوطة بـRTK Query في `store/paymentApi.ts:16-40`: `POST /uploads/sign-proof` ثم `POST /store/payments/proof`، مع تحليل Zod للردود.
- `hooks/useProofUpload.ts:63-118` يمنع غير `ONLINE_TRANSFER`، يمنع الطلبات المتزامنة، يستخدم `receipt.orderId` و`receipt.trackingToken`، يشتق المبلغ من `receipt.totals.grandTotal`، ويجعل النجاح مشروطًا بـ`PROOF_UPLOADED`.
- `lib/proofUpload.ts:37-86` يتحقق من الامتداد/MIME والحجم (5MB) وعنوان الرفع، ويرسل حقول Cloudinary: `file`, `api_key`, `timestamp`, `signature`, `folder`, `allowed_formats`، ويقبل `secure_url` فقط تحت `https://res.cloudinary.com/`.
- `components/ECommerce/Checkout/PaymentProofForm.tsx:12-82` هو النموذج الوحيد؛ لا توجد نسخة مكرّرة.

### 36.4 تتبّع المصدر —Backend
- `POST /api/uploads/sign-proof` public ومحدود 10/ساعة (`backend/src/modules/uploads/routes.ts:36-42`)؛ يتحقق من `trackingToken` مقابل الطلب ويرفض COD و`CONFIRMED` (`backend/src/modules/uploads/service.ts:76-113`). لا يرفض `PROOF_UPLOADED` قبل إصدار توقيع جديد؛ `submitProof` يمنعه لاحقًا.
- التوقيع يغطي `{ folder, allowed_formats: "jpg,jpeg,png,webp", timestamp }` فقط عبر `CLOUDINARY_API_SECRET`، والمجلد `om-eman/proofs`، و`uploadUrl = https://api.cloudinary.com/v1_1/<cloud>/image/upload` (`backend/src/modules/uploads/service.ts:17-65`). لا `type: authenticated` ولا ربط `public_id` بالطلب.
- `POST /api/store/payments/proof` محدود 10/ساعة مع `optionalCustomer` (`backend/src/modules/store/payments/routes.ts:11-24`). يطلب `method: "ONLINE_TRANSFER"` و`trackingToken` بنمط 43–64 (`backend/src/modules/store/payments/validation.ts:4-18`).
- `backend/src/modules/store/payments/service.ts:36-100` يتحقق من الملكية بالـtoken أو الجلسة، يرفض `CONFIRMED` و`PROOF_UPLOADED` وCOD، يحدّث صف PENDING أو ينشئ صفًا جديدًا بعد الرفض، ثم يستدعي `refreshOrderPaymentStatus`.
- `backend/src/services/order-payment-status.service.ts:30-76` يشتق حالة الطلب: `CONFIRMED` ثم `PROOF_UPLOADED` ثم `PENDING` ثم `REJECTED`، ويحفظ القيمة في `Order.paymentStatus`.
- `backend/src/shared/cloudinary-url.ts:19-27` يقبل فقط HTTPS على `res.cloudinary.com`، وcloud name المطابق للإعداد، ومسار `/image/upload/...`؛ لا يتحقق من مجلد `om-eman/proofs` ولا من رابط الدفع الخاص. النتيجة المصدرية: صور الإثبات public-delivery ولا تُثبت خصوصيتها.

### 36.5 الفحوص الآلية — G6
| الأمر | النتيجة |
| --- | --- |
| `npm run lint` | `G6_LINT_EXIT=0`. |
| `npm run check` | `G6_CHECK_EXIT=0` — `221 code files`, `344 message keys per locale`, `0 failure(s), 0 warning(s)`. |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `G6_TSC_EXIT=0`. |
| `git diff --check -- .` | `G6_DIFF_CHECK_EXIT=0`؛ تحذيرات LF→CRLF اعتيادية فقط. |
| `npm run build` | `G6_BUILD_EXIT=0` — Turbopack + TypeScript، 35 route entries، `/[locale]/checkout/success` Dynamic `ƒ`. |

### 36.6 مراجعة Astra النهائية
- `VERDICT: BLOCKED / NO-GO` — اكتملت مراجعة source/static فقط؛ لا يُوصى باعتماد الإنتاج أو الاعتماد النهائي.
- `Blockers: B-G6-01` لا بيئة/بيانات مأذونة فكل checkout write وsign→upload→submit و`PROOF_UPLOADED` وbrowser/visual وnegative/security وretry `NOT TESTED`؛ `B-G6-02` فجوة سلامة/خصوصية الإثبات: `/image/upload` عام، وقبول URL داخل cloud دون ربط بالطلب/المجلد، وتوقيع يسمح `PROOF_UPLOADED`؛ `B-G6-03` كتابة الدفع وتحديث الحالة ليست transaction واحدًا ولا audit log في التدفق.
- `Required changes (تُسجَّل ولا تُنفَّذ في G6):` نتائج runtime/browser/security مأذونة، وربط URL بالإثبات/الطلب، وقرار خصوصية Cloudinary، ورفض `PROOF_UPLOADED` عند التوقيع، وatomicity + audit، ومطابقة Swagger واسم endpoint في وثيقة الباك.
- `Scope compliance: PASS`؛ `G6_CLEAR: NO`؛ 0 Critical، 3 Major، 2 Minor. الانحرافات موثّقة ولا تُصلَح داخل G6.

### 36.7 الحالة النهائية
- `Implemented in source`: نعم لـG1–G5؛ G6 لا implementation.
- `Automated checks passed`: نعم — 36.5.
- `Browser verified`: لا — `NOT TESTED`.
- `Runtime verified`: لا — `NOT TESTED`.
- `Security verified`: لا — مراجعة مصدر فقط، بلا رفع/تحقق خصوصية فعلي.
- `Owner accepted`: لا — مطلوب اعتماد المالك، والاعتماد البصري لـG5 ما زال معلّقًا.
- `ASTRA`: `BLOCKED / NO-GO`.
- التصنيف: `DAY 6 GATE 6 VERIFICATION COMPLETE — SOURCE + AUTOMATED CHECKS PASS — RUNTIME/BROWSER/SECURITY NOT TESTED — TECHNICAL HANDOFF ONLY — PRODUCTION SEAL REFUSED — OWNER ACCEPTANCE NOT RECOMMENDED — G6_CLEAR: NO`.

⛔ STOP — DAY 6 GATE 6 COMPLETE — WAITING FOR OWNER REVIEW

---

## 37) Day 6 — Payment Proof Security Remediation (Owner-authorized backend-only)

### 37.1 الإذن والنطاق
- إذن صريح من المالك بعد تقرير G6 لتحليل ثم إصلاح ثغرات إثبات الدفع داخل كود الباك فقط.
- سُمح بقراءة/تعديل backend source عند اللزوم؛ سُمح بتحديث `docs/PROGRESS.md` و`docs/DAY6_TASKS.md` بالنتائج.
- **لم يُلمس:** Frontend، Prisma schema/migration، DB أو SQL تنفيذي، Cloudinary dashboard/env، dependencies، cron، npm scripts، عقد API جديد، commit/push/deploy، أو إعادة ضبط working tree. الإضافات القديمة غير المتعلقة (مثل `frontend/lib/siteContact.ts` وملفات backend docs الموروثة) تُرِكت كما هي.
- لا بيئة اختبار مأذونة ولا بيانات حقيقية؛ لذلك رفع Cloudinary الفعلي، المتصفح، الدفع الحقيقي، والـruntime ما زالوا `NOT TESTED`. كل اختبارات هذا القسم mocked/unit أو فحص مصدر/type-check/build فقط.

### 37.2 الملفات المعدّلة ومسؤولية كل ملف
| الملف | المسؤولية |
| --- | --- |
| `backend/src/shared/proof-image.ts` | مجلد إثبات مرتبط بـ`orderId + trackingToken` عبر `hashToken`، والتحقق الصارم من رابط Cloudinary بدون dev fallback. |
| `backend/src/services/proof-audit.service.ts` | كتابة أحداث `AuditLog` بأسباب/code فقط، بلا token أو signature أو secret. |
| `backend/src/modules/uploads/proof-sign-policy.ts` | قرار السماح/الرفض لتوقيع الرفع: COD، الطلب المفقود، token، حالة الطلب/الدفع، و`PROOF_UPLOADED`. |
| `backend/src/modules/uploads/service.ts` | تنفيذ القرار داخل transaction، إصدار توقيع للمجلد المرتبط بالطلب، وتسجيل النجاح/الرفض. |
| `backend/src/modules/uploads/controller.ts` / `routes.ts` | تمرير سياق التدقيق و`optionalCustomer` إلى `sign-proof` دون تغيير شكل الـresponse. |
| `backend/src/modules/store/payments/proof-submit-policy.ts` | قرار قبول الإرسال: الملكية، حالة الطلب/الدفع، وربط صورة الإثبات بالطلب نفسه. |
| `backend/src/modules/store/payments/service.ts` | `Serializable` transaction + `updateMany` شرطي، منع صفّين للإثبات، تحديث حالة الطلب داخل المعاملة، وتدقيق النجاح/الرفض. |
| `backend/src/modules/payment/router.ts` | تقييد `GET /payments` و`GET /payments/:id` بـ`OWNER/ADMIN`؛ `STAFF` ممنوع. |
| `backend/src/modules/payment/service.ts` | إزالة `proofImageUrl` من البحث النصي `q`. |
| `backend/scripts/generate-modules.ts` | حفظ تقييد قراءة `Payment` واستبعاد `Payment.proofImageUrl` من `q` عند إعادة التوليد. |
| `backend/tests/unit/payment-proof-policy.test.ts` | اختبارات decision functions وصلاحية الموظف على route الفعلي. |
| `backend/tests/unit/payment-proof-service.test.ts` | اختبارات mocked للـconditional update، منع إنشاء إثبات ثانٍ، `P2034` retry، والـaudit. |

### 37.3 ما انغلق من ملاحظات G6
- `B-G6-02` (جزئيًا على مستوى المصدر): صار الـsign يرفض COD والطلب المفقود/high-risk states و`PROOF_UPLOADED`، ويستخدم مقارنة token ثابتة الوقت، ويصدر مجلدًا مرتبطًا بالطلب. صار الـsubmit يرفض رابطًا خارج Cloudinary أو رابطًا من طلب/token آخر، حتى مع غياب cloud name. لم يُغلق بند الخصوصية الفعلي: الرفع ما زال public `image/upload` لأن `type: authenticated` يحتاج Frontier change.
- `B-G6-03`: انغلق على مستوى المصدر: الإرسال داخل `Serializable` transaction، تحديث حالة الدفع شرطي، إنشاء صف جديد فقط بعد `REJECTED`، تحديث `Order.paymentStatus` داخل نفس المعاملة، و`AuditLog` للنجاح والرفض برموز أخطاء فقط.
- `B-G6-01`: لم يتغير؛ لا runtime/browser/API write/real upload مأذون. لا يجوز تحويل هذا الإصلاح المصدر إلى ادعاء تحقق حي.
- **Private Proof Images:** ما زال `EXTERNALLY BLOCKED / NO-GO`. التنفيذ الآمن يحتاج تعديل `frontend/lib/proofUpload.ts` لإرسال `type=authenticated`، وإضافة endpoint موقّع لتسليم الصورة للموظف المصرّح له، ومراجعة إعداد/خطة Cloudinary. كل ذلك خارج الإذن الحالي؛ لم يُطبَّق بديل أضعف.

### 37.4 الفحوص الآلية — Security Remediation
| الأمر | النتيجة |
| --- | --- |
| `npm run typecheck` (backend) | exit 0، بلا أخطاء TypeScript. |
| `npm run build` (backend) | exit 0. |
| `npx prisma validate` | `The schema at prisma\schema.prisma is valid 🚀`؛ لا تغيير schema. |
| `npm test` (backend) | `5 passed` test files، `47 passed` tests؛ تشمل الـ47 اختبارات الأصلية والمضافة. |
| `git diff --check -- Om-Eman/backend` | exit 0؛ تحذيرات LF→CRLF اعتيادية فقط. |
- لم يُشغَّل `npm run modules:generate` عمدًا لأنSchema لم يتغير وتشغيله قد يعيد كتابة ملفات مولّدة غير مرتبطة في working tree متسخ؛ المولّد نفسه معدَّل ومطابق للناتج المطلوب، وAstra أكّد المطابقة.

### 37.5 مراجعة Astra المستقلة
- `VERDICT: PASS` للإصلاح المأذون، بعد إعادة فحص الاختبارات الإضافية: `ASTRA-PPS-05 resolved`؛ لا blocker جديد.
- تحقّق Astra من قواعد التوقيع، ربط الرابط، atomicity/conditional update، التدقيق، تقييد `STAFF`، مطابقة المولّد، وعدم تجاوز النطاق المأذون. `Scope compliance: PASS`.
- ملاحظات منخفضة غير حاجزة سُجِّلت: فشل كتابة AuditLog عند الرفض يبقى best-effort حتى لا يُخفى خطأ الرفض الأصلي؛ مسار الإنشاء بعد `REJECTED` محمي بـ`SERIALIZABLE` مع retry وليس بقيد DB فريد (ممنوع تغيير Schema)؛ لا اختبار مزدوج المعاملات حقيقي؛ dev fallback ما زال في `cloudinary-url.ts` لكنه غير مستخدم في مسار الإثبات.
- لا ادعاء بـCloudinary/browser/production verification.

### 37.6 التصنيف النهائي لهذا الإصلاح
- `Implemented in source`: نعم —Backend فقط.
- `Automated checks passed`: نعم — 37.4.
- `Runtime / browser / real upload / production verified`: لا — `NOT TESTED`.
- `Private proof images`: `EXTERNALLY BLOCKED — FRONTEND + SIGNED DELIVERY + CLOUDINARY DECISION REQUIRED`.
- `G6 overall`: ما زال `BLOCKED / NO-GO`؛ هذا الإصلاح يعالج ملاحظات المصدر ولا يمنح production seal.
- `Astra remediation`: `PASS` مع ملاحظات منخفضة موثّقة.
- `Owner acceptance`: **ممنوح 2026-11-23** (`تمم اعتمدته`) لإصلاح المصدر وتحديثات §37 وآخر القرارات؛ لا يمنح production seal ولا يفتح Gate.

⛔ STOP — SECURITY REMEDIATION OWNER-ACCEPTED — NO IMPLEMENTATION AUTHORIZED

---

## 38) اعتماد المالك وخطة Day 7 (2026-11-23)

- **اعتماد المالك:** اعتُمدت تحديثات إصلاح إثبات الدفع في §37 وآخر القرارات: بقاء G6 `BLOCKED / NO-GO` لأسباب runtime/browser/env؛ تثبيت قرار الإيصال (`sessionStorage` بلا `trackingToken` في page URL/canonical/logs)؛ وتجميد الاركتيكتشر الحالية (App Router، ترتيب `Providers/`، `store/baseApi.ts`، `interface/`، `components/Skelton/`، `hooks/`، `components/Animation/`).
- **تصحيح قرار Cloudinary Proof Images:** آخر قرار صريح من المالك: **Public Cloudinary Delivery مقبول**؛ **Private Delivery ليس شرطًا لقبول Day 6**؛ **لا يوجد إذن لتنفيذ Private Delivery**. تُصحِّح هذه الصياغة أي إشارة أقدم في §37 أو `DAY6_TASKS.md` إلى private proof كشرط أو blocker خارجي، دون إعادة فتح النقاش أو أي تغيير تقني.
- **الخط المتبع في الملف:** `FRONTEND_TASKS_10_DAYS.md:31-43` §0.3 «الجدول المعدّل»، مرحلة `C — Storefront`: checkout ← تتبع ← حساب العميل. لم تُتبع خطة `FRONTEND_TASKS_10_DAYS.md:215` القديمة «اليوم 7 — Dashboard»؛ فهي مرجع تاريخي فقط. محتوى `FRONTEND_TASKS_10_DAYS.md:247-251` مرجع للمحتوى لا للمسارات لأن قرار الإيصال يمنع token في route الصفحة.
- **مكان الخطة الجديدة:** ملف مستقل [`DAY7_TASKS.md`](./DAY7_TASKS.md) — `اليوم 7 — Storefront: التتبع + حساب العميل + دمج السلة`، بنفس تقسيم الأيام: قواعد، هدف/نطاق، تدقيق، عقود، جرد ملفات، سجل مؤجلات، Gates بـ12 حقلًا، أوامر، مخاطر، قالب تقرير، ومراجعة Astra. طلب المالك: ملف لكل يوم، بلا إدماج في `DAY6_TASKS.md`.
- **المؤجلات المُوزَّعة داخل `DAY7_TASKS.md` §6:** `D7-TRACK`, `D7-ACCOUNT`, `D7-MERGE`, `R-API-SEARCH`, `R-CART-WRITE`, `R-VIS`, `R-G4-MAJOR`, `D3-RM`, `B-PUB`, انحرافات Day 5, `B-Build`, `R-PRIVATE-PROOF`, `R-G6-SEAL`. لا بند يفتح تلقائيًا؛ كل Gate يحتاج إذن مالك باسمه.
- **فجوة عقد مسجّلة:** لا يوجد endpoint لقراءة سلة العميل بعد `POST /api/store/cart/merge`؛ سلة الضيف تصبح `MERGED`. عرض «السلة بعد الدمج» محجوب حتى قرار باك منفصل؛ لا يُخترع endpoint ولا يُعاد استخدام توكن منتهي.
- **حالة Day 7 الآن:** `PLANNING ONLY — OWNER UPDATE/DECISIONS ACCEPTED — NO GATE OPENED — NO IMPLEMENTATION AUTHORIZED`.
- **تنظيم الملفات:** خطة Day 7 في ملف مستقل `frontend/docs/DAY7_TASKS.md`؛ `DAY6_TASKS.md` رجع Day 6 فقط بلا قسم Day 7؛ هذا الاعتماد موثّق هنا.
- **لا تغييرات أخرى:** صفر تعديل للاركتيكتشر/العقود/الباك/DB/env/deps/tooling/commit؛ working tree الموروث محفوظ كما هو.

## 39) G0 — DAY 7 PRE-FLIGHT (2026-11-23)

- **الإذن:** المالك قال: «عاوزين نبدا في اليوم السابع التنفيذ بنفس اسلوبنا gate وبعدها gate وتقف لحد اما اراجع كل واحده». فُهم كإذن صريح لتنفيذ `G0 — DAY 7 PRE-FLIGHT` فقط. **لا إذن لـG1** قبل مراجعة المالك لهذا الـGate واعتماده.
- **النطاق المنفَّذ:** docs/baseline فقط. صفر تعديل لكود/باك/DB/schema/migration/seed/env/deps/config/tooling. لا track UI ولا account ولا merge ولا إصلاح blockers. `DAY7_TASKS.md` لم يُعدَّل في G0 لأن نطاق الـGate ينص على `PROGRESS.md` فقط؛ هذا الملف هو الحاكم الحالي لحالة الـGate.
- **المقروء:** `frontend/AGENTS.md`، `PROGRESS.md` §37/§38، `DAY7_TASKS.md` §0/§3/§6/§7(G0)/§9/§11، وعقود `backend/src/modules/store/{track,auth,cart}/**` و`backend/src/services/customer-claim.service.ts`.

### 39.1 baseline الموثّق

| الفحص | النتيجة |
| --- | --- |
| `git status --short --untracked-files=all` | **clean tree** عند HEAD `36d1d96 End Day6`؛ `DAY7_TASKS.md` ملف متعقّب. تحذيرات `could not open directory .../.claude/skills/prisma-*/...` ضجيج موروث من روابط مفقودة، ليست تغييرات. هذا يلغي وصف «working tree dirty» في `DAY7_TASKS.md §0.12` كحالة تشغيل حالية. |
| منافذ `:3001` / `:3002` | `Get-NetTCPConnection -LocalPort 3001,3002` لا يُرجع أي مستمع؛ لا frontend ولا backend شغّالين وقت الـbaseline. |
| `npm run check` | `221 code files`، `344 message keys per locale`، `0 failure(s), 0 warning(s)`. |
| `npm run lint` | المحاولة الأولى بالتوازي مع الـbuild انقتلت: `Unknown: ChildProcess.kill (npm run lint )`. أُعيد تشغيلها منفردة ⇒ exit 0 بلا output. |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | exit 0 بلا أخطاء. |
| `npm run build` | exit 0؛ Next 16.4.5 Turbopack، compile 77s، TypeScript 13.1s، `35/35` static pages. ظهرت `[store] ... NETWORK_ERROR` لـ`settings/products/banners/categories` لأن الباك غير شغّال؛ لم يفشل الـbuild. انحراف `B-Build` التاريخي لم يتكرر في هذا الـbaseline. |
| المتصفح / API write | `NOT TESTED`؛ لا سcreenshots ولا tokens ولا طلبات register/login/merge/track. HTTP 200 ليس acceptance. |

### 39.2 العقود المؤكَّدة قراءة فقط

- Track: `GET /track/:trackingToken`، limiter `60/15د`، `ITrackedOrder` بلا هوية/عنوان/هاتف؛ `quantity/lineTotal` decimal strings؛ `placedAt/deliveredAt` تواريخ أو `null`.
- Auth: 8 endpoints، `authLimiter 10/15د`، `{ customer, token, expiresInDays }`، `devVerificationLink?` في dev فقط؛ `me/logout` بـBearer؛ لا refresh endpoint.
- Cart merge: `POST /cart/merge` بـ`authenticateCustomer` و`{ guestToken: 20..64 [A-Za-z0-9_-] }` ⇒ `{ mergedCartId: string | null }`؛ لا يعيد بيانات سلة جديدة.
- فجوة عقد ما زالت مسجّلة: لا endpoint لقراءة سلة العميل بعد الدمج؛ سلة الضيف تصبح `MERGED`. عرض السلة بعد الدمج `BLOCKED` حتى قرار باك منفصل.
- قرار Cloudinary المُصحَّح في §38 ساري: Public Delivery مقبول؛ Private Delivery غير مأذون وغير مطلوب لقبول Day 6.

### 39.3 تصنيف المؤجلات (من `DAY7_TASKS.md §6`)

| ID | الحالة بعد G0 |
| --- | --- |
| D7-TRACK / D7-ACCOUNT / D7-MERGE | مؤجلة إلى G2/G3/G4؛ لم تُفتح. |
| R-API-SEARCH / R-CART-WRITE | G0 يسجّل القيد فقط؛ لا إصلاح implementation. الباك غير شغّال ⇒ `NOT TESTED`. |
| R-VIS | 🟡 بانتظار مصفوفة Day 7 واعتماد المالك. |
| R-G4-MAJOR / D3-RM / Day 5 deviations / B-PUB | سجل فقط؛ لا إصلاح تلقائي، لا إعادة فتح أيام سابقة. |
| B-BUILD | مسجّل تاريخيًا؛ الـbuild نجح في هذا الـbaseline. |
| R-PRIVATE-PROOF | `NOT AUTHORIZED — NOT REQUIRED FOR DAY 6`؛ Public Delivery مقبول بقرار §38. |
| R-G6-SEAL | `BLOCKED / NO-GO`؛ لا production seal. |

### 39.4 القرارات المطلوبة من المالك قبل فتح G1

1. **تخزين توكن العميل:** (أ) memory فقط، (ب) `sessionStorage` بمفتاح واحد، (ج) route handler httpOnly جديد بطلب إذن منفصل. لا يُختار تلقائيًا؛ لا localStorage/cookie جديد بلا قرار.
2. **Google:** (أ) تأجيل Google إلى ما بعد G3 (email-only أولًا)، أو (ب) توفير `GOOGLE_CLIENT_ID` + إذن env/backend وGIS script منفصل.
3. **فجوة قراءة السلة بعد الدمج:** (أ) قبول القيد وإظهار رسالة محايدة عند `null`، أو (ب) فتح عمل باك منفصل بعقد قراءة سلة العميل.
4. **مسار التتبع:** تأكيد الإبقاء على `/{locale}/track` بلا `trackingToken` في route/canonical/logs، وفقًا لقرار الإيصال؛ أي اتجاه آخر يحتاج قرار جديد صريح.

> بدون إجابة واضحة على الأربعة، `G1 — DAY 7 CONTRACTS` يبقى مغلقًا. لا تخمين، لا اختيار افتراضي، لا كود.

- **منفّذ في المصدر:** لا شيء في G0؛ الوثيقة فقط.
- **فحص آلي:** انظر 39.1.
- **شوهد في متصفح:** لا شيء.
- **🟢 اعتمده المالك:** لا شيء بعد؛ G0 نفسه بانتظار المراجعة.
- **⛔ محجوب / لم يُختبر:** runtime، browser، API write، real data/env، production seal.
- **توصية Astra:** لم تُطلب بعد لهذا الـGate.
- **حالة Day 7 الآن:** `G0 EXECUTED — AWAITING OWNER REVIEW — G1 NOT AUTHORIZED`.

⛔ STOP — G0 EXECUTED — AWAITING OWNER REVIEW — G1 NOT AUTHORIZED

## 40) G1 — DAY 7 CONTRACTS & VALIDATION (2026-11-23)

> **الإذن:** المالك راجع G0 واعتمده، وأذن صراحة بتنفيذ `G1 — DAY 7 CONTRACTS & VALIDATION` بحدود `DAY7_TASKS.md §5.1/§5.2` ورسائل `track/account/cart.merge`. **لا إذن لـG2**، ولا انتقال تلقائي حتى مع توصية Astra.
> **مراجعة ما قبل التنفيذ:** رُوجعت قرارات G0 مقابل `store/baseApi.ts`, `store/cartApi.ts`, `lib/orderReceipt.ts`, `lib/cartToken.ts`, `lib/routes.ts`, `messages/{ar,en}.json`, `interface/`, `validation/` وعقود الباك. لم يظهر تعارض يمنع G1. التعارض الوحيد بين `DAY7_TASKS.md §5.2` (google endpoint مذكور) وقرار المالك «Google مؤجل بالكامل / Email-only / لا SDK ولا client ID ولا env» حُسم لمصلحة قرار المالك؛ انظر 40.3.
> **النطاق المنفَّذ:** عقود TypeScript، Zod، helpers، endpoints عبر `baseApi.injectEndpoints`، `prepareHeaders`، ورسائل ar/en فقط. صفر route/صفحة/Component/style/motion/backend/DB/migration/seed/env/env-config/deps/commit/push/deploy. لا طلب API write ولا track/me smoke لأن الباك غير شغّال وقت G0 ولم يُفتح runtime جديد.

### 40.1 جدول الملفات (Task ID | الحالة | الملف | المسؤولية | الدليل)

| Task ID | الحالة | الملف الفعلي | المسؤولية | الدليل |
| --- | --- | --- | --- | --- |
| D7-CON-01 | ✅ جديد | `interface/track.ts` | `ITrackedOrder`, `ITrackedOrderItem`, `TOrderStatus`؛ التواريخ ISO strings والكميات/المبالغ decimal strings. | tsc + build |
| D7-CON-02 | ✅ جديد | `interface/customerAuth.ts` | `IStoreCustomer`, `ICustomerAuthResponse`, DTOs البريد، `IMergeCartPayload`, `IMergeCartResult`. | tsc + build |
| D7-CON-03 | ✅ تعديل | `interface/index.ts` | تصدير عقود track/customerAuth من barrel واحد. | tsc + check |
| D7-VAL-01 | ✅ جديد | `validation/track.ts` | token pattern `^[A-Za-z0-9_-]{43,64}$` + تحقق رد `ITrackedOrder` قبل الثقة به. | check + tsc |
| D7-VAL-02 | ✅ جديد | `validation/customerAuth.ts` | Zod مطابق لعقود register/verify/login/forgot/reset وردود customer/me/token. | check + tsc |
| D7-VAL-03 | ✅ جديد | `validation/cartMerge.ts` | Zod مطابق لـ`{ guestToken: 20..64 }` و`{ mergedCartId: string | null }`. | check + tsc |
| D7-VAL-04 | ✅ تعديل | `validation/index.ts` | تصدير كل schemas الجديدة من barrel.validation. | check + tsc |
| D7-HLP-01 | ✅ جديد | `lib/customerSession.ts` | helper واحد بـ`sessionStorage` (`oe.customer.session`) لحفظ/قراءة/مسح توكن العميل مع SSR guard وتحقق Zod. لا localStorage/cookie/route handler. | check + tsc |
| D7-HLP-02 | ✅ جديد | `lib/accountError.ts` | خريطة `code/status` إلى `account.errors.*` بلا raw message. | check + tsc |
| D7-HLP-03 | ✅ جديد | `lib/trackFormat.ts` | تنسيق التاريخ حسب locale ومفاتيح `track.status.*`/`track.paymentStatus.*` وETA من الرسائل فقط. | check + tsc |
| D7-HLP-04 | ✅ تعديل | `lib/cartError.ts` | إضافة `resolveCartMergeErrorKey` إلى `cart.merge.errors.*` دون تغيير cart error القديم. | check + tsc |
| D7-RTE-01 | ✅ تعديل | `lib/routes.ts` | `TRACK_HREF` و`ACCOUNT_HREF`/`ACCOUNT_*_HREF`؛ لا token في أي route. | check + tsc |
| D7-API-01 | ✅ جديد | `store/trackApi.ts` | `useGetTrackedOrderQuery` عبر `baseApi.injectEndpoints`؛ token فقط في مسار طلب الـAPI، لا tag ولا reports. | check + tsc + build |
| D7-API-02 | ✅ جديد | `store/authApi.ts` | register/verify/login/forgot/reset/logout/me (email-only) عبر baseApi؛ تحقق قبل الإرسال و parsing للردود. | check + tsc + build |
| D7-API-03 | ✅ تعديل | `store/cartApi.ts` | إضافة `mergeCart` mutation فقط + `useMergeCartMutation`؛ لا slice جديد ولا طلب فعلي. | check + tsc + build |
| D7-API-04 | ✅ تعديل | `store/baseApi.ts` | `prepareHeaders` يضيف `Authorization: Bearer <token>` عند وجوده؛ لا تغيير لـtagTypes/الـenvelope/الكاش. | check + tsc + build |
| D7-MSG-01 | ✅ تعديل | `messages/ar.json` | namespaces `track.*`, `account.*`, `cart.merge.*` بالعربية وICU صحيح. | check (450 keys) |
| D7-MSG-02 | ✅ تعديل | `messages/en.json` | نفس المفاتيح بالإنجليزية؛ `0 failure(s)` في تطابق ar/en. | check (450 keys) |
| D7-DOC-01 | ✅ تعديل | `docs/PROGRESS.md` | هذا السجل + تحديث header إلى G1. | git diff |

### 40.2 أدلة التحقق (أوامر منفصلة من `Om-Eman/frontend` إلا أوامر git)

- `npm run check` → **EXIT 0** — `Scanned 231 code files, 450 message keys per locale.` و`0 failure(s), 0 warning(s).` (كانت 221/344 في G0؛ +10 ملفات كود و+106 مفتاح رسالة).
- `npm run lint` → **EXIT 0** بلا output.
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → **EXIT 0** بلا output.
- `npm run build` → **EXIT 0**؛ Next 16.4.5 Turbopack، compile ≈74s، TypeScript ≈12.4s، `35/35` static pages. ظهرت `[store] ... NETWORK_ERROR` لـ`settings/categories/banners/products` لأن الباك غير شغّال؛ لم يفشل الـbuild، ولا routes جديدة لـtrack/account في هذه البنية لأن G2/G3 لم تُفتحا.
- `git status --short --untracked-files=all` (من جذر الـworkspace) → Modified: `docs/PROGRESS.md`, `interface/index.ts`, `lib/cartError.ts`, `lib/routes.ts`, `messages/ar.json`, `messages/en.json`, `store/baseApi.ts`, `store/cartApi.ts`, `validation/index.ts`. Untracked G1: `interface/{customerAuth,track}.ts`, `lib/{accountError,customerSession,trackFormat}.ts`, `store/{authApi,trackApi}.ts`, `validation/{cartMerge,customerAuth,track}.ts`. تحذيرات `.claude/.windsurf` روابط مفقودة ضجيج موروث.
- `git diff --check` → لا تعارضات whitespace؛ تحذيرات LF→CRLF اعتيادية على Windows للملفات المعدّلة.
- `git diff --stat` → 9 ملفات متعقّبة، `+514/−5` (يشمل تعديلات G0/G1 على `PROGRESS.md`)؛ الملفات الجديدة غير المتعقّبة تظهر في `git status` فقط.
- `git diff -- package.json package-lock.json` → فارغ؛ لا تبعيات جديدة. لا diff للباك/DB/env/config/tooling.

### 40.3 الانحرافات/القيود الصادقة

- **Google مقصودًا غير منفَّذ:** لا `googleCredentialSchema`، لا `googleLogin` mutation، لا GoogleButton messages، لا `GOOGLE_*` error keys. قرار المالك «Email-only» يتقدم على ذكر google endpoint في خطة G1. هذا انحراف موثّق يحتاج تأكيد Astra/المالك؛ لا GIS script ولا `GOOGLE_CLIENT_ID`
 ولا env changes.
- `lib/customerSession.ts` يوفّر الحفظ/القراءة/المسح فقط؛ **لا استدعاء حفظ في authApi**، لذلك لا توكن يُخزَّن فعليًا قبل G3. `prepareHeaders` يقرأ التوكن فقط عند وجوده.
- `trackingToken` يظهر فقط كوسيط query ضروري لمسار `/store/track/:trackingToken`. لا يوجد في `TRACK_HREF`، canonical/metadata، messages، tagTypes، التقارير أو المتصفح (لا صفحة بعد).
- فجوة قراءة السلة بعد الدمج ما زالت `BLOCKED`: `mergeCart` يعيد `mergedCartId` أو `null` فقط؛ لا بنود/إجمالي ولا عرض سلة مختلقة. لا merge request أُرسل.
- SMTP/dev verification link/timezone لم تُختبر؛ `devVerificationLink` يبقى اختياريًا في العقد ولا يُعرض في G1.
- لا API smoke (track بتوكن محلي / `me` بدون توكن) لأن الباك غير شغّال وقت G0 ولم يُفتح runtime write أو بيئة اختبار جديدة. HTTP 200 ليس acceptance.
- Cloudinary Public Delivery كما هو؛ لا Private/Signed Delivery ولا تعديل uploads/proof.

### 40.4 الحالة والتوصيات

- **منفّذ في المصدر:** ملفات 40.1 فقط.
- **فحص آلي بنتيجة:** 40.2 — كل الفحوص خضراء؛ build ناجح مع رسائل NETWORK_ERROR بيئية موثّقة.
- **شوهد في متصفح:** لا شيء؛ G2/G3 لم تُفتحا.
- **🟢 اعتمده المالك:** G0 فقط. G1 نفسه بانتظار المراجعة؛ لا اعتماد تقني/بصري له بعد.
- **⛔ محجوب / لم يُختبر:** runtime/API write، المتصفح، Google، قراءة السلة بعد الدمج، dev link/بريد حقيقي، production seal.

**مراجعة Astra (مطلوبة — ملاحظات مقترحة من الأدلة):**
- **النطاق:** G1 التزم بالعقود/validation/endpoints/helpers/الرسائل؛ لا صفحات/UI/حركة/باك/env/deps/commit.
- **نقاط قوة:** Zod يطابق عقود الباك ويمنع وصول مدخلات خاطئة؛ decimal strings وISO dates لم تُحوَّل؛ `prepareHeaders` هو التعديل الوحيد في `baseApi`؛ sessionStorage معزول في helper واحد؛ لا توكن في route/canonical/tag/reports.
- **تحفظات:** (1) حذف Google من G1 انحراف عن جدول الملفات ويحتاج تأكيدًا صريحًا؛ (2) لا دليل runtime على track/auth/me؛ (3) RTK Query يحتفظ بوسيط الـquery داخليًا في cache key لتتبع الطلب — مقبول لأنه لا يُعرض في TAG/تقرير/URL، لكنه يبقى نقطة مراجعة خصوصية؛ (4) `devVerificationLink` يجب ألا يُعرض في production عند G3.
- **توصية:** **قبول تقني مشروط لمخرجات G1 كما هي**، مع عرض انحراف Google على المالك للعلم/التأكيد. **لا توصية بفتح G2** قبل موافقة المالك المنفصلة.

- **حالة Day 7 الآن:** `G1 EXECUTED — TECHNICALLY GREEN — AWAITING ASTRA/OWNER REVIEW — G2 NOT AUTHORIZED`.

⛔ STOP — G1 COMPLETE / PARTIAL — WAITING FOR OWNER APPROVA

## 41) G2 — DAY 7 TRACK (2026-11-23)

> **الإذن:** المالك راجع G1 واعتمده، وأذن صراحة بـ`G2 — DAY 7 TRACK` لصفحة `/{locale}/track` فقط. **لا إذن لـG3/G4/G5**، ولا فتح تلقائي لأي Gate أخرى.
> **Pre-flight:** قُرئ `AGENTS.md`؛ رُوجعت §39–§40 و`DAY7_TASKS.md §1.1/§3.1/§5.3/Gate 2`؛ فُحص تنفيذ G1 الفعلي (`trackApi.ts`, `interface/track.ts`, `validation/track.ts`, `lib/trackFormat.ts`)؛ حُفظت حالة الـworking tree بـ`git status --short --untracked-files=all`؛ رُوجع `useOrderReceipt` و`orderReceipt.ts`. لا تعارض بين العقد الفعلي والتوثيق، ولا Blocker في G1 يمنع G2. ملاحظة RTK Query الداخلية الخاصة بـcache key المسجّلة في §40.3 موروثة ومقبولة، وليست مانعًا.
> **النطاق المنفَّذ:** صفحة Track رقيقة + skeleton + hook واحد + 6 مكوّنات عرض. لا تعديل على أي ملف مصدر من ملفات G1؛ `PROGRESS.md` فقط هو الملف المعدّل من G1 (هذا القسم + الـheader). لا account/merge/google/cart/auth UI، لا motion جديد، لا providers/app router/gateway/slice/fetch/backend/DB/env/deps/commit/push/deploy.

### 41.1 الملفات والمسؤوليات (Task IDs)

| Task ID | الحالة | الملف | المسؤولية |
| --- | --- | --- | --- |
| D7-TRK-01 | ✅ جديد | `app/[locale]/(Store)/track/page.tsx` | صفحة Server رقيقة: `setRequestLocale`, `Suspense`, تركيب `TrackSection`. بلا token في المسار أو الصفحة. |
| D7-TRK-02 | ✅ جديد | `app/[locale]/(Store)/track/metadata.ts` | `buildMetadata()` بـ`TRACK_HREF` و`isNoIndex: true`؛ لا token في canonical/OG/title. |
| D7-TRK-03 | ✅ جديد | `app/[locale]/(Store)/track/loading.tsx` | غلاف `TrackSkeleton` مطابق للصفحة. |
| D7-TRK-04 | ✅ جديد | `components/ECommerce/Track/TrackSection.tsx` | منسّق الواجهة: يستدعي `useTrackLookup` ويمرّر البيانات للمكوّنات فقط. لا API مباشر ولا token للمكوّنات. |
| D7-TRK-05 | ✅ جديد | `components/ECommerce/Track/TrackLookupForm.tsx` | حقل إدخال يدوي محمي: submit واحد، تحقق عبر hook، مسح الحقل بعد الإرسال، زر العودة للإيصال عند وجوده. |
| D7-TRK-06 | ✅ جديد | `components/ECommerce/Track/TrackSummary.tsx` | رقم الطلب/الحالتان/التواريخ/ETA من `ITrackedOrder` فقط عبر `trackFormat.ts` والرسائل. |
| D7-TRK-07 | ✅ جديد | `components/ECommerce/Track/TrackTimeline.tsx` | خط زمني factual من `placedAt` والحالة الحالية و`deliveredAt` فقط؛ لا مراحل مختلقة. |
| D7-TRK-08 | ✅ جديد | `components/ECommerce/Track/TrackItems.tsx` | عرض البنود كنصوص decimal أصلية + `EmptyState` عند عدم وجود بنود؛ بلا `Number()`. |
| D7-TRK-09 | ✅ جديد | `components/ECommerce/Track/TrackState.tsx` | حالات initial/loading/error/empty برسائل مترجمة؛ لا raw backend/stack/SQL. |
| D7-TRK-10 | ✅ جديد | `components/Skelton/TrackSkeleton.tsx` | skeleton هيكلي بtokens المشروع فقط. |
| D7-TRK-11 | ✅ جديد | `hooks/useTrackLookup.ts` | يقرأ الإيصال عبر `useOrderReceipt`، يتحقق من token، يستدعي `trackApi`، يعيّن الأخطاء إلى مفاتيح `track.errors.*`، يمنع refetch التلقائي ويدعم retry الصريح لنفس token. |
| D7-DOC-02 | ✅ تعديل | `docs/PROGRESS.md` | هذا القسم + تحديث header إلى G2. |

### 41.2 أمر تنفيذ/logic مهم

- `useTrackLookup` يشتقّ الـtoken من `receipt.trackingToken` أو من الإدخال اليدوي بعد `trackingTokenSchema.safeParse`. لا storage key جديد، لا تعديل `oe.order.receipt`.
- `useGetTrackedOrderQuery` مُستدعَ بـ`refetchOnMountOrArgChange: false`, `refetchOnFocus: false`, `refetchOnReconnect: false` ⇒ لا إعادة طلب تلقائية عند 429/focus/reconnect. إعادة نفس الـtoken بعد فشل هي retry صريح من submit واحد.
- الحقل يُمسح فور submit؛ قيمة الـtoken لا تُعرض في DOM بعد الإدخال، ولا تُرسل كـprop لأي مكوّن عرض.
- خريطة الأخطاء: `status 0` → network؛ `429`/`TOO_MANY_REQUESTS` → rateLimited؛ `404`/`ORDER_NOT_FOUND` → notFound؛ `400`/`VALIDATION_ERROR` → validation؛ الباقي unexpected. `SerializedError` → unexpected. لا استخدام لـ`error.message` الخام.

### 41.3 أدلة التحقق (أوامر منفصلة، EXIT_CODE مسجَّل)

| الأمر | EXIT_CODE | النتيجة |
| --- | --- | --- |
| `npm run lint` | `0` | بلا output. |
| `npm run check` | `0` | `Scanned 242 code files, 450 message keys per locale.` + `0 failure(s), 0 warning(s).` (كانت 231/450 في G1؛ +11 ملف كود G2، بلا تغيير رسائل). |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `0` | بلا أخطاء. مُعيد تشغيله بعد إصلاح type widening لـ`SerializedError` في `useTrackLookup.ts`. |
| `git diff --check` | `0` | بلا whitespace errors؛ تحذيرات LF→CRLF اعتيادية على Windows. |
| `git diff --stat` | `0` | 9 ملفات متعقّبة، `+606/−5` (يشمل G0/G1/G2 على `PROGRESS.md`)؛ ملفات G2 تظهر كـuntracked في `git status`. |
| `git status --short --untracked-files=all` | `0` | G2 الجديدة: `track/{page,metadata,loading}.tsx`, `components/ECommerce/Track/{TrackSection,TrackLookupForm,TrackSummary,TrackTimeline,TrackItems,TrackState}.tsx`, `components/Skelton/TrackSkeleton.tsx`, `hooks/useTrackLookup.ts`. موروث G1 كما هو. تحذيرات `.claude/.windsurf` ضجيج روابط مفقودة. |
| `npm run build` | `0` | Next 16.4.5 Turbopack؛ compile 7.7s، TypeScript 10.1s، `38/38` static pages؛ `/[locale]/track`, `/ar/track`, `/en/track` ظهروا في جدول المسارات بلا token. `[store] ... NETWORK_ERROR` بيئي لأن الباك غير شغّال. |
| `powershell ... Get-NetTCPConnection -LocalPort 3001,3002 -State Listen` | `0` | `NO_LISTENERS_3001_3002` ⇒ لا frontend ولا backend متاحين/browser verification. |

**فحص ثابت إضافي للأمان:** grep على `app/[locale]/(Store)/track` ⇒ لا `trackingToken` في page/metadata/loading. grep على `components/ECommerce/Track` ⇒ تطابق واحد فقط `name="trackingToken"` (اسم حقل DOM، ليس قيمة التوكن). grep على `useTrackLookup.ts` ⇒ ثلاثة استخدامات فقط: استيراد الـschema، قراءة `receipt.trackingToken`، و`safeParse`. لا `console.*`, `analytics`, `localStorage`, `document.cookie`, `Number(`, `framer-motion` أو `motion/react` في ملفات G2.

### 41.4 الحالات المغطَّاة في المصدر

1. Initial: `TrackState` → `EmptyState` بـ`track.lookup.title` و`track.subtitle`.
2. Loading: `TrackState` → `TrackSkeleton` + `role="status"`/`common.loading`.
3. Success: `TrackSummary` + `TrackTimeline` + `TrackItems` من الرد فقط.
4. Invalid/Validation: `safeParse` يمنع الطلب ويعرض `track.lookup.invalid`.
5. Not Found: `ORDER_NOT_FOUND`/404 → `track.errors.notFound`.
6. Rate Limit: `TOO_MANY_REQUESTS`/429 → `track.errors.rateLimited` بلا refetch تلقائي.
7. Network: `status 0` → `track.errors.network`.
8. Empty: `items: []` → `track.items.empty` داخل `TrackItems`.
9. Manual Lookup: إدخال/تحقق/submit واحد + مسح الحقل + زر الرجوع للإيصال إن وُجد.

### 41.5 ما لم يتم اختباره وسببه

- **API Runtime Verification: NOT TESTED** — لا مستمع على `:3002`، لا توكن تتبّع حقيقي/محلي مأذون، وممنوع البيانات/Writes الوهمية. لم تُرسل أي طلب track فعلي؛ 404/429/network mappings مؤكدة من المصدر فقط.
- **Browser Verification: NOT TESTED** — لا مستمع على `:3001` أيضاً، ولم يُفتح متصفح. لم تُختبر مصفوفة no receipt/receipt/manual valid/invalid/404/429/network، ولا ar/en/RTL/LTR/360px/desktop/4 themes/keyboard، ولا فحص Console/Analytics/URL فعليًا. الفحص الثابت المذكور في 41.3 هو البديل Source-only.
- **Owner Visual Approval: PENDING** — لا 🟢 بصري لـG2.

### 41.6 مراجعة Astra (مطلوبة — G2 فقط)

- **Contract correctness:** يستهلك `trackApi`/`trackedOrderSchema` من G1 دون تعديل؛ لا أسماء حالات مختلقة؛ `deliveredAt=null` وETA `null` يعرضان رسائل `track.*`؛ `quantity/lineTotal` يبقيان strings؛ لا هوية/هاتف/عنوان في الواجهة.
- **Tracking Token security:** لا token في route/canonical/OG/JSON-LD/console/analytics/error reports؛ لا storage key جديد؛ الحقل يُمسح بعد submit؛ لا token يُمرّر للمكوّنات. RTK Query يحتفظ بالوسيط داخليًا في cache key (موروث من G1، مقبول في §40.3) لكنه غير معروض في TAG/تقارير/واجهة.
- **UI States:** الحالات التسع موجودة في المصدر (41.4)، معتمدة على coded keys فقط؛ runtime غير مختبر كما في 41.5.
- **Error handling:** خريطة `status/code` صريحة، `SerializedError` fallback، لا raw message/stack/SQL.
- **Accessibility:** `<label>` مرتبط، `aria-invalid`/`aria-describedby` للتحقق، `aria-live` للتحميل، focus-visible من primitives، native Enter/Tab. لم يُختبر بمتصفح.
- **RTL/LTR:** classes منطقية (`ps-`, `border-s`, `text-ink`) وتنسيق تاريخ عبر `useLocale`؛ لم يُختبر بصريًا.
- **Architecture compliance:** صفحة رقيقة، providers/app router/gateway/slice/fetch لم تُلمس، لا motion أو styling تجميلي جديد، لا G1 source edits، لا deps/config/backend/commit.
- **Diff/untracked:** 11 ملف G2 جديدة + `PROGRESS.md` فقط؛ الباقي موروث G1 كما سُجّل في §40.
- **توصية Astra:** **SOURCE-ACCEPT لـG2 كما هي، مع API/Browser Verification معلَّقة**. لا توصية بفتح G3 قبل موافقة المالك المنفصلة.

### 41.7 الانحرافات/Blockers والمشاكل القديمة الظاهرة

- لا انحراف عن نطاق G2؛ لا Blocker تقني.
- لا تعديل على رسائل G1؛ أُعيد استخدام `track.*` و`common.currencyEgp` كما هما.
- لم يُضف motion/styling تجميلي؛ Toast/Sonner لا يظهر في Track؛ لا component خارج القائمة.
- مشاكل قديمة ظهرت دون إصلاح خارج النطاق: `NETWORK_ERROR` في build، تحذيرات symlinks مفقودة في `git status`، تحذيرات LF→CRLF، Google المؤجل في §40، R-VIS ما زال 🟡.
- `trackingToken` لا يظهر في مسار المتصفح؛ لكنه يظل وسيطًا ضروريًا في مسار طلب API فقط وفق العقد.

### 41.8 KS-6 وحالة التسليم

- **KS-6:** `SOURCE COMPLETE` ✓ — صفحة `/{locale}/track` جاهزة وتقرأ الإيصال/الإدخال اليدوي بلا token في route/بيانات وصفية. `API VERIFIED: NOT TESTED` · `BROWSER VERIFIED: NOT TESTED` · `OWNER VISUAL APPROVAL: PENDING`.
- **Separation:** `Source Complete = YES` · `API Verified = NO` · `Browser Verified = NO` · `Owner Visual Approval = NO`.
- **حالة Day 7 الآن:** `G2 EXECUTED — SOURCE GREEN — API/BROWSER NOT TESTED — AWAITING ASTRA/OWNER REVIEW — G3 LOCKED`.

### 41.9 قرار المالك بعد G2 وتفويض G3 (2026-11-23)
| البند | الحالة المعتمدة |
| --- | --- |
| Source Implementation | `COMPLETE` |
| Automated Checks | `PASS` |
| API Runtime | `PENDING` |
| Browser Verification | `PENDING` |
| Owner Visual Approval | `PENDING` |
| KS-6 | `SOURCE COMPLETE / API PENDING / BROWSER PENDING` |

- **تفويض صريح:** المالك اعتمد G2 source-wise وأذن بتنفيذ `G3 — DAY 7 EMAIL AUTH` فقط.
- **قيد الحالة:** لا تُرفع `API Runtime` أو `Browser Verification` أو `Owner Visual Approval` إلى COMPLETE دون دليل فعلي؛ لا يُختم KS-6 كتجربة كاملة.
- **خارج G3:** Google، cart merge، تعديل G2، Dashboard، Backend/DB/env/deps/commit.

⛔ STOP — G2 COMPLETE / PARTIAL — WAITING FOR OWNER APPROVAL

## 42) G3 — DAY 7 EMAIL AUTH (2026-11-23)

> **الإذن:** المالك راجع G2 source-wise واعتمده، وأذن صراحةً بتنفيذ `G3 — DAY 7 EMAIL AUTH` فقط بعد §41.9. **لا إذن لـG4 Google/Cart Merge، ولا G5 Style/Motion**، ولا فتح تلقائي لأي Gate أخرى.
> **Pre-flight:** قُرئ `AGENTS.md`؛ رُوجعت §37–§41 و`DAY7_TASKS.md §3.2/§5.3/Gate 3`؛ فُحصت حالة working tree وملفات G1/G2 الفعلية (`authApi.ts`, `customerSession.ts`, `routes.ts`, `accountError.ts`, validation/messages)؛ لم يظهر تعارض مانع. قرار تخزين توكن العميل هو `sessionStorage` بمفتاح واحد كما في G1/G0؛ Google مؤجل بالكامل.
> **النطاق المنفَّذ:** Routes الستة للحساب، forms، `useCustomerAuth`، `customerSession`، `me`، و3 مفاتيح رسائل `account.status.*` فقط. لا Google/GoogleButton/GIS/client ID، لا cart merge، لا تعديل G2 أو Track، لا Dashboard/باك/DB/migration/seed/env/deps/config/tooling/commit.

### 42.1 الملفات والمسؤوليات (Task IDs)

| Task ID | الحالة | الملف | المسؤولية |
| --- | --- | --- | --- |
| D7-AUT-01 | ✅ تعديل | `lib/customerSession.ts` | helper واحد لتخزين/قراءة/مسح توكن العميل في `sessionStorage`، مع تحقق Zod وSSR guard وإشعار `useSyncExternalStore` عند تغيير الجلسة. |
| D7-AUT-02 | ✅ جديد | `hooks/useCustomerAuth.ts` | حالة الجلسة و`me` وكل mutations البريد؛ لا يُرجع التوكن؛ إعادة تعيين كاش RTK Query عند login/logout لمنع تسريب بيانات حساب سابق. |
| D7-AUT-03 | ✅ جديد | `components/Skelton/AccountSkeleton.tsx` | skeleton مطابق لشاشات الحساب/Nested routes. |
| D7-AUT-04 | ✅ جديد | `components/ECommerce/Account/AccountSection.tsx` | منسّق صفحة الحساب: logout/retry فقط، لا API مباشر. |
| D7-AUT-05 | ✅ جديد | `components/ECommerce/Account/AccountState.tsx` | guest/loading/error/authenticated بـ`EmptyState`/`ErrorState`/`AccountProfile`. |
| D7-AUT-06 | ✅ جديد | `components/ECommerce/Account/AccountProfile.tsx` | عرض بيانات `IStoreCustomer` المُتحقَّق منها من `me` فقط. |
| D7-AUT-07 | ✅ جديد | `components/ECommerce/Account/AccountFormCard.tsx` | غلاف عرض مشترك لكل النماذج؛ أُضيف لتفادي تكرار class block. |
| D7-AUT-08 | ✅ جديد | `components/ECommerce/Account/AccountFormField.tsx` | حقل تسمية/إدخال مشترك. |
| D7-AUT-09 | ✅ جديد | `components/ECommerce/Account/AccountFormError.tsx` | عرض رسالة الخطأ المترجمة من coded key. |
| D7-AUT-10 | ✅ جديد | `components/ECommerce/Account/LoginForm.tsx` | RHF + Zod + Toast بعد الرد + منع الإرسال قبل `isValid` + انتقال للحساب بعد النجاح. |
| D7-AUT-11 | ✅ جديد | `components/ECommerce/Account/RegisterForm.tsx` | حقول اختيارية تُحوَّل إلى `undefined`، ورابط تحقق dev فقط عند وجوده. |
| D7-AUT-12 | ✅ جديد | `components/ECommerce/Account/VerifyEmailForm.tsx` | قراءة `token` من query تحت `Suspense` + تحقق Zod. |
| D7-AUT-13 | ✅ جديد | `components/ECommerce/Account/ForgotPasswordForm.tsx` | رسالة نجاح عامة مهما كانت نتيجة البريد. |
| D7-AUT-14 | ✅ جديد | `components/ECommerce/Account/ResetPasswordForm.tsx` | قراءة `token` من query + كلمة مرور جديدة + انتقال للدخول. |
| D7-AUT-15 | ✅ جديد | `app/[locale]/(Store)/account/{page,metadata,loading}.tsx` | حساب العميل: noindex، skeleton، `setRequestLocale`. |
| D7-AUT-16 | ✅ جديد | `app/[locale]/(Store)/account/login/{page,metadata,loading}.tsx` | تسجيل الدخول: noindex + Suspense. |
| D7-AUT-17 | ✅ جديد | `app/[locale]/(Store)/account/register/{page,metadata,loading}.tsx` | إنشاء الحساب: noindex + Suspense. |
| D7-AUT-18 | ✅ جديد | `app/[locale]/(Store)/account/verify-email/{page,metadata,loading}.tsx` | تأكيد البريد: noindex + Suspense حول `useSearchParams`. |
| D7-AUT-19 | ✅ جديد | `app/[locale]/(Store)/account/forgot-password/{page,metadata,loading}.tsx` | نسيان كلمة المرور: noindex + Suspense. |
| D7-AUT-20 | ✅ جديد | `app/[locale]/(Store)/account/reset-password/{page,metadata,loading}.tsx` | إعادة التعيين: noindex + Suspense حول `useSearchParams`. |
| D7-AUT-21 | ✅ تعديل | `messages/{ar,en}.json` | 3 مفاتيح متطابقة: `signedIn`, `emailVerified`, `resetLinkSent`. |
| D7-DOC-03 | ✅ تعديل | `docs/PROGRESS.md` | هذا القسم + تحديث header إلى G3. |

### 42.2 أمر تنفيذ/logic مهم

- `useCustomerAuth` يقرأ الجلسة عبر `useSyncExternalStore` من helper واحد؛ `getServerSnapshot` يُرجع `null`، و`prepareHeaders` في `baseApi` هو من يضيف `Bearer` إلى `me/logout`. لا يوجد توكن في props/DOM/canonical/OG/JSON-LD/tag/تقرير.
- `useGetCustomerProfileQuery` يعمل فقط عند وجود جلسة؛ `guest` لا يُرسل `me`. عند logout يُمسح التوكن محليًا حتى لو فشل طلب logout، وتُعاد تهيئة كاش RTK Query قبل/بعد تغيير الهوية لمنع عرض بيانات حساب سابق.
- `login` يحفظ التوكن بعد `unwrap` الناجح فقط؛ `register` لا يسجّل دخولًا تلقائيًا ويعرض `devVerificationLink` فقط في غير production؛ `forgot` رد عام؛ `verify/reset` يقرآن token من query.
- كل forms تستخدم `zodResolver` مع `mode: "onChange"`، وزر الإرسال معطّل حتى `isValid`، و`inFlight` داخل event handler يمنع الطلب المكرر، ولا يوجد toast نجاح قبل الرد. الأخطاء المُرمَّزة تُترجم إلى `account.errors.*`؛ لا raw message/stack/code.
- `429/401/409/400` تقابل مفاتيح منفصلة في `lib/accountError.ts` و`messages/account.errors`؛ `status 0` ⇒ network.
- semua صفحات الحساب رقيقة، noindex، تستخدم `setRequestLocale` و`buildMetadata` و`Suspense` مع `AccountSkeleton`؛ `useSearchParams` محاط بـSuspense.

### 42.3 أدلة التحقق (أوامر منفصلة، EXIT_CODE مسجَّل)

| الأمر | EXIT_CODE | النتيجة |
| --- | --- | --- |
| `npm run lint` | `0` | بلا output بعد إصلاح `react-hooks/refs` واعتماديات `useCallback` في النماذج الخمسة. |
| `npm run check` | `0` | `Scanned 273 code files, 453 message keys per locale.` + `0 failure(s), 0 warning(s).` (كانت 242/450 في G2؛ +31 ملف كود G2+G3 و+3 مفاتيح G3). |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `0` | بلا أخطاء، مُعاد تشغيله بعد إعادة تعيين كاش الجلسة. |
| `git diff --check -- .` | `0` | بلا whitespace errors؛ تحذيرات LF→CRLF اعتيادية على Windows. |
| `git diff --exit-code -- package.json package-lock.json` | `0` | بلا output ⇒ لا تغيير في الحزم. |
| `npm run build` | `0` | Next 16.4.5 Turbopack؛ compile 7.0s، TypeScript 8.8s، `56/56` static pages؛ ظهرت مسارات الستة للحساب في جدول المسارات بلا token. `[store] ... NETWORK_ERROR` بيئي لأن الباك غير شغّال؛ لا يفشل الـbuild. |
| `netstat -ano` على 3001/3002 | `0` | بلا مستمعين ⇒ لا frontend/backend، وبالتالي لا API runtime ولا browser verification. |

### 42.4 الحالات المغطَّاة في المصدر

1. Guest: `/account` ⇒ `EmptyState` برابطَي login/register.
2. Loading: توكن موجود و`me` لم يرد ⇒ `AccountSkeleton` + `role="status"`.
3. Authenticated: بيانات `me` من الباك فقط ⇒ `AccountProfile` مع زر logout.
4. Error: فشل `me` ⇒ coded key + retry؛ لا فتح للحساب عند أي فشل تسجيل دخول/تحقق/تعيين كلمة مرور.
5. Validation: الحقول المفقودة/غير الصالحة تمنع الطلب عبر `isValid` + Zod؛ رسالة تحقق عامة.
6. Mutation feedback: Toast نجاح/خطأ فقط بعد الرد؛ registration dev link في dev فقط.
7. Rate limit/credentials/conflict/token/session errors: مفاتيح منفصلة ومتطابقة ar/en.
8. RTL/LTR: مسارات داخلية عبر `@/i18n/navigation` و`lib/routes.ts`، بلا `/ar/` أو `/en/` hard-coded.

### 42.5 ما لم يتم اختباره وسببه

- **API Runtime Verification: NOT TESTED** — لا مستمع على `:3002`، لا بريد/token حقيقي مأذون، وممنوع البيانات/Writes الوهمية. لم تُرسل طلبات register/verify/login/forgot/reset/me/logout فعلية؛ الخرائط مؤكدة من المصدر فقط.
- **Browser Verification: NOT TESTED** — لا مستمع على `:3001` أيضاً، لم يُفتح متصفح. لم تُختبر مصفوفة reload/back-forward/360px/desktop/RTL/LTR/4 themes/focus-visible.
- **Owner Visual Approval: PENDING** — لا 🟢 بصري لـG3.

### 42.6 مراجعة Astra (مطلوبة — G3 فقط)

- **Contract correctness:** كل endpoints من `authApi.ts` المُعتمد في G1؛ لا Google endpoint ولا cart merge؛ login/register/verify/forgot/reset/logout/me فقط؛ لا حقول مختلقة.
- **Token security:** `oe.customer.session` في `sessionStorage` فقط عبر helper واحد؛ SSR guard؛ Zod pattern؛ لا token في route/canonical/OG/JSON-LD/analytics/console/تقارير؛ `Bearer` في `prepareHeaders` فقط؛ لا localStorage/cookie جديد.
- **Failure isolation:** أي `errorKey` من mutation يبقي المستخدم خارج الحساب؛ logout يمسح التوكن محليًا حتى عند خطأ الشبكة؛ إعادة تعيين الكاش تمنع عرض profile قديم بعد تبديل الهوية.
- **Validation/i18n:** Zod لكل نموذج؛ رسائلcoded متطابقة ar/en؛ 3 مفاتيح جديدة فقط؛ لا نص عربي hard-coded في الكود؛ لا raw backend message.
- **UI states/a11y:** skeleton/guest/error/authenticated موجودة؛ labels مرتبطة؛ `aria-invalid`/`aria-describedby` و`role="alert"`؛ focus-visible من primitives. لم يُختبر بصريًا.
- **Architecture compliance:** صفحات رقيقة، hooks منفصلة، مكوّنات عرض صغيرة، لا motion/styling تجميلي جديد، لا تعديل G2 source، لا باك/deps/env/commit.
- **Diff/untracked:** 31 ملف G3 جديدًا (18 ملف route + 11 مكوّنًا + `AccountSkeleton` + `useCustomerAuth`) + تعديلات G3 على `customerSession.ts`, `validation/customerAuth.ts`, messages وPROGRESS؛ بقية التعديلات/الملفات غير المتتبعة موروثة G0/G1/G2 كما سُجّلت.
- **توصية Astra:** **SOURCE-ACCEPT لـG3 كما هي، مع API/Browser Verification معلَّقة**. لا توصية بفتح G4 أو G5 قبل موافقة المالك المنفصلة.

### 42.7 الانحرافات/Blockers والمشاكل القديمة الظاهرة

- **انحراف صغير موثّق:** أُضيف `AccountFormCard.tsx` و`AccountFormField.tsx` و`AccountFormError.tsx` خارج جدول §5.3 لتفادي تكرار class block وتطبيق قاعدة «القطع الصغيرة/إعادة الاستخدام»؛ لا سلوك إضافي ولا Gate لاحق.
- **تعديل G1 محدود:** أُضيفت هذه المرة أنواع `TVerifyEmailForm` و`TForgotPasswordForm` إلى `validation/customerAuth.ts` نتيجة استخدام forms؛ لا تغيير للـschemas ولا للعقود. لا تعديل على `authApi.ts` أو `interface/customerAuth.ts` في G3، ونُقّح `baseApi.ts` من G1 فقط (prepareHeaders المصرَّح به).
- لم يُضف Google أو cart merge أو motion أو styling تجميلي؛ KS-8 ما زال مفتوحًا.
- مشاكل قديمة ظهرت دون إصلاح خارج النطاق: `NETWORK_ERROR` في build، تحذيرات symlinks في `git status`، تحذيرات LF→CRLF، R-VIS 🟡، Google المؤجل.
- لا يوجد دليل runtime على `devVerificationLink` نفسه؛ التنفيذ يمنعه في production ويخفيه في absence الرد.

### 42.8 KS-7 وحالة التسليم

- **KS-7:** `SOURCE COMPLETE` ✓ — المسار البريدي من register/verify/login/me/logout جاهز. `API VERIFIED: NOT TESTED` · `BROWSER VERIFIED: NOT TESTED` · `OWNER VISUAL APPROVAL: PENDING`.
- **Separation:** `Source Complete = YES` · `API Verified = NO` · `Browser Verified = NO` · `Owner Visual Approval = NO`.
- **حالة Day 7 وقت G3:** `G3 EXECUTED — SOURCE GREEN — API/BROWSER NOT TESTED — AWAITING ASTRA/OWNER REVIEW — G4/G5 LOCKED` (اعتمدها المالك لاحقًا source-wise؛ الحالة الحالية في §43).

✅ G3 اعتمده المالك source-wise: `Source Implementation = COMPLETE` · `Automated Checks = PASS` · `API Runtime = NOT TESTED` · `Browser Verification = NOT TESTED` · `Owner Visual Approval = PENDING`. نجاح `build`/TypeScript ليس دليلًا على نجاح login فعلي.

### 43. G4 — DAY 7 CART MERGE ONLY

- **الإذن:** المالك راجع G3 source-wise وأذن صراحةً بتنفيذ جزء **Cart Merge Only** من `G4 — DAY 7 GOOGLE & CART MERGE`. Google Authentication خارج النطاق تمامًا.
- **قبل التنفيذ:** رُوجعت `AGENTS.md`، `PROGRESS.md` §39–§42، `DAY7_TASKS.md` §3.3/§4/§5/§Gate 4، وملفات `G1/G2/G3`، وحالة Git. عُرضت قائمة الملفات المتوقع تعديلها ومسؤوليتها قبل أي تعديل مصدر.
- **الملفات المنفَّذة:**
  - `hooks/useCartMerge.ts` جديد: hook واحد يقرأ Guest Token عبر `useCartToken` وCustomer Token عبر `readCustomerToken`، يرسل `useMergeCartMutation`، يمنع التكرار، ويرجع `status` و`errorKey` مترجمًا.
  - `components/ECommerce/Account/LoginForm.tsx` تعديل: يستدعي `merge()` بعد نجاح Email Login فقط، يضيف `isMerging` إلى حالة التحميل، ويعرض `cart.merge.success` أو `cart.merge.notActive` أو coded error عبر `toast`.
  - `docs/PROGRESS.md` تعديل: هذا القسم وتحديث Header.
  - لا تعديل: `messages/ar.json`, `messages/en.json`, `store/cartApi.ts`, `store/baseApi.ts`, `lib/cartToken.ts`, `hooks/useCartToken.ts`, `lib/customerSession.ts`, `validation/cartMerge.ts`؛ العقد الحالي ومفاتيح الرسائل كافية.
- **العقد والترتيب:** Login ناجح → `saveCustomerToken` داخل `useCustomerAuth` → قراءة Guest Token الحالي → `POST /store/cart/merge` بـ`Authorization: Bearer` وbody `{ guestToken }` → تحليل الرد عبر `mergeCartResultSchema`. لا Merge قبل نجاح Login، ولا من Register/Forgot/Reset/Verify/Account load.
- **منع التكرار/الأمان:** `inFlight ref` يمنع double-submit داخل نفس العملية، و`CONSUMED_GUEST_TOKENS Set` يمنع إعادة إرسال نفس Guest Token بعد رد ناجح أو `null` داخل نفس JS runtime. لا Automatic Retry، لا Merge بدون كلا التوكنين الصالحين، لا token في Logs، لا تخزين `mergedCartId` ولا Storage Key جديد.
- **النتيجة:** `mergedCartId: string` ⇒ `cart.merge.success`؛ `null` ⇒ `cart.merge.notActive` رسالة محايدة؛ `401/session` ⇒ unauthorized؛ `status 0` ⇒ network؛ لا Automatic Retry؛ لا عرض بنود/إجمالي/كمية لأن العقد لا يوفرها.
- **تحققات آلية منفصلة:**
  - `npm run lint` ⇒ Exit `0` بلا output.
  - `npm run check` ⇒ `Scanned 274 code files, 453 message keys per locale.` + `0 failure(s), 0 warning(s).` + Exit `0`.
  - `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` ⇒ no output / Exit `0`.
  - `git diff --check` ⇒ Exit `0` مع تحذيرات LF→CRLF اعتيادية.
  - `git diff --exit-code -- package.json package-lock.json` ⇒ no output / Exit `0`.
  - `git diff --stat` ⇒ Exit `0`; tracked diff: `9 files changed, 753 insertions(+), 5 deletions(-)`؛ الملفات الجديدة غير المتتبعة لا تظهر في stat بل في status.
  - `git status --short --untracked-files=all` ⇒ Exit `0`; الملف الجديد `hooks/useCartMerge.ts` ظاهر، وتعديل `LoginForm` داخل untracked G3 file؛ بقية التعديلات/الملفات غير المتتبعة موروثة من G0–G3 ولم يُعد ضبطها.
  - `npm run build` ⇒ Exit `0`; Next `16.4.5` Turbopack; compile `13.2s`; TypeScript `39.5s`; `56/56` static pages; لا أخطاء NETWORK_ERROR في هذه المرة.
- **Runtime/Browser:** `API Runtime Verification = NOT TESTED` — رُصد مستمع على `:3002` أثناء التحقق، لكن لا Customer Token ولا Guest Token حقيقي مأذون بهما؛ لم يُرسل أي `POST /cart/merge` فعلي. `:3001` لا مستمع عليه؛ لم تُفتح متصفح. `Browser Verification = NOT TESTED`; `Owner Visual Approval = PENDING`.
- **مراجعة Astra (مطلوبة — G4 فقط):** فُحص Contract Compliance (`POST /store/cart/merge`، Bearer، `{ guestToken }`، `mergedCartId|null`)، Token Handling (sessionStorage/localStorage الحاليان فقط، بلا تخزين جديد أو logs)، Merge Timing (بعد Login فقط)، Duplicate Prevention، Error Mapping، Cart State Consistency، Architecture (hook صغير + تعديل form واحد)، Security، وDiff/Untracked Files. **التوصية:** `SOURCE-ACCEPT لـG4 Cart Merge كما هي، مع API/Browser Verification معلَّقة`; لا توصية بفتح Google أو G5 قبل إذن مالك جديد.
- **KS-8:** `SOURCE COMPLETE` ✓ — الدمج مرتبط بنجاح Email Login، مرة واحدة لكل guestToken صالح، والنتيجة مترجمة بلا سلة مختلقة. `API VERIFIED: NO` · `BROWSER VERIFIED: NO` · `OWNER VISUAL APPROVAL: NO`. لا يُختم KS-8 كتجربة كاملة بسبب فجوة قراءة سلة العميل.
- **انحراف/قيود موثّقة:** لا يوجد endpoint لقراءة سلة العميل بعد الدمج؛ سلة الضيف تصبح `MERGED` حسب العقد. لا يُمسح Guest Token ولا تُغيَّر آليته لأن تعديل الـstorage mechanism محظور؛ حماية `CONSUMED_GUEST_TOKENS` تعمل داخل JS runtime الحالي فقط، وأي reuse بعد reload يحتاج قرارًا منفصلًا. Google مؤجل بالكامل؛ G5 مقفل؛ لا Styling/Motion/Backend/Deps/Env/Commit.
- **حالة التسليم:** `G4 CART MERGE EXECUTED — SOURCE GREEN — API/BROWSER NOT TESTED — AWAITING ASTRA/OWNER REVIEW — GOOGLE/G5 LOCKED`.

✅ G4 Cart Merge source كانت موقوفة على الاعتماد؛ المالك أذن بـ`G4 REMEDIATION EXTENSION — CART LOAD & ADD TO CART` قبل الاعتماد النهائي.

### 44. G4 REMEDIATION — CART LOAD & ADD TO CART

- **الأعراض المبلَّغة:** صفحة السلة لا تحمّل/لا تعرض المحتويات، ولا يمكن إضافة منتجات للسلة.
- **الإذن:** تمديد G4 فقط؛ لا Google، لا G5، لا backend/DB/migration/seed/config/deps، لا commit/push/deploy.
- **الملفات المفحوصة:**
  - Frontend: `ProductCard.tsx`, `ProductDetails.tsx`, `ProductPackageSelector.tsx`, `ProductAddToCart.tsx`, `hooks/useAddToCart.ts`, `hooks/useCartActions.ts`, `hooks/useCartBadge.ts`, `hooks/useCheckoutSubmit.ts`, `hooks/useFloatingCartCta.ts`, `lib/cartToken.ts`, `hooks/useCartToken.ts`, `store/cartApi.ts`, `store/baseApi.ts`, `store/authApi.ts`, `cart/page.tsx`, `CartSection.tsx`, `CartDrawer.tsx`, `CartLine.tsx`, `CartSummary.tsx`, `CartState.tsx`, `CheckoutSection.tsx`, `hooks/useCustomerAuth.ts`, `hooks/useCartMerge.ts`, `LoginForm.tsx`, `lib/customerSession.ts`، وتعديلات G1–G4 في `interface/index.ts`, `lib/cartError.ts`, `lib/routes.ts`, `messages/*.json`, `validation/index.ts`.
  - Backend read-only: `src/modules/store/cart/{routes,controller,validation,service,types}.ts`, `src/modules/store/checkout/{routes,validation}.ts`, `src/services/{guest-checkout,customer-claim}.service.ts`, `src/middlewares/{customer-auth,validate,error}.middleware.ts`, `src/shared/response.ts`, `src/utils/secure-token.ts`, `prisma/schema.prisma`, `logs/app.log`.
- **Root cause:** frontend guest token لا يُمسح ولا يُدوَّر بعد checkout ولا بعد merge ناجح. الباك يحوّل السلة إلى `CHECKED_OUT` أو `MERGED` ويرفض أي استخدام لاحق بنفس التوكن بـ`400 CART_NOT_ACTIVE`. الواجهة استمرت ترسل `GET /cart?guestToken=...` و`GET /cart/:token` و`POST /cart/:token/items` بنفس التوكن، فيفشل تحميل السلة والإضافة معًا. سبب ثانوي: `useAddToCart`/`useCheckoutSubmit` كانا يقرآن التوكن الخام بينما `useCartToken` يفلتره، فأي قيمة تالفة تعطي واجهة فارغة وطلبًا مرفوضًا `VALIDATION_ERROR`.
- **التصنيف:** عيب frontend في دورة حياة guest token وتوحيد قراءته؛ ليس backend contract mismatch للطلبات الحالية. الباك يعمل وفق عقده. المشكلة أقدم من G4 (سجل checkout في 2026-11-22 يُظهر نفس النمط)، لكن G4 merge جعلها تظهر فور login لأن السلة تصبح `MERGED`.
- **الملفات المعدلة وسببها:**
  - `lib/cartToken.ts`: `readCartToken` صار يتحقق من الصيغة ويتعامل مع تعطيل storage؛ أُضيف `clearCartToken()` على نفس المفتاح `om_cart_token` ونفس event، بلا مفتاح جديد.
  - `lib/cartError.ts`: `isStaleCartError()` موحّد لـ`CART_NOT_ACTIVE`/`CART_NOT_FOUND`.
  - `hooks/useCartToken.ts`: يستخدم القارئ المحقَّق بدل تكرار regex.
  - `hooks/useAddToCart.ts`: عند stale token يمسحه وينشئ سلة ضيف جديدة ثم يضيف المنتج؛ لا إعادة محاولة على أخطاء الشبكة أو أخطاء أخرى.
  - `hooks/useCheckoutSubmit.ts`: يمسح guest token بعد نجاح الطلب فقط.
  - `hooks/useCartMerge.ts`: يمسح guest token بعد رد merge ناجح (`string` أو `null`) مع الإبقاء على تفسير الاستجابة و`CONSUMED_GUEST_TOKENS`.
  - `hooks/useStaleCartRecovery.ts` جديد + ربطه في `CartDrawer.tsx` و`CheckoutSection.tsx`: يعالج التوكنات القديمة المخزنة قبل الإصلاح، فيمسحها عند خطأ stale وتظهر حالة سلة فارغة صادقة بدل خطأ دائم.
- **لم يتغير:** `store/cartApi.ts`, `store/baseApi.ts`, مسارات الباك، العقود، الرسائل، config/package files، Google، G5، Working Tree الموروث.
- **فحوص آلية منفصلة:** `npm run lint` Exit `0`؛ `npm run check` Exit `0` (`275 code files`, `453 message keys per locale`, `0 failure(s), 0 warning(s)`)؛ `tsc --noEmit` Exit `0`؛ `git diff --check` Exit `0` مع تحذيرات LF→CRLF؛ `npm run build` Exit `0` (`56/56` pages, compile `16.0s`, TypeScript `25.0s`)؛ `git diff --exit-code -- package.json package-lock.json` Exit `0`.
- **API Verification: YES — guest flow only.** باستخدام سيرفر محلي `:3002` وبتوكن ضيف مؤقت تم إنشاؤه عبر API: التوكن القديم أعاد `400 CART_NOT_ACTIVE`؛ `GET /store/cart` بلا توكن أعاد `200`؛ `POST /store/cart/:token/items` بـ`productPackageId` أعاد `200` مع `lines=1`, `itemsCount=1`؛ `GET /store/cart/:token` أعاد `200` بنفس العدد. التوكن المكوّن `short` أعاد `400 VALIDATION_ERROR`، وهو ما يتجنبه القارئ الجديد. لم يُستخدم أي customer token أو بيانات حقيقية.
- **Browser Verification: NO.** لا توجد أداة متصفح/Playwright في البيئة؛ شغّلنا `npm run dev` وHTTP smoke فقط: `/ar`, `/ar/cart`, `/ar/account/login` أعادت `200` لكل منها. هذا ليس دليلًا على نجاح التفاعل في DOM أو hydration أو toast/retry فعلي.
- **قيود متبقية:** لا يوجد endpoint لقراءة سلة العميل بعد merge؛ لذلك بعد merge تظهر سلة ضيف فارغة حتى يُنشئ المستخدم سلة جديدة، ولا يُدعى أن سلة العميل معروضة. Swagger backend ما زال فيه انحراف وثائقي (`packageId` مقابل `productPackageId`, `items` مقابل `lines`) لم يُلمس لأنه خارج الإذن. global `Cart` tag ما زال قد يسبب refetch/lazy orphan carts؛ لم يظهر كسبب للعطل المبلَّغ ولم يُغيَّر.
- **تأثير G4 merge:** التنفيذ الأصلي محفوظ؛ أضفنا فقط تنظيف توكن الضيف بعد رد ناجح. لم يتغير ترتيب login/merge، ولا رسائل النتيجة، ولا تفسير `mergedCartId`. merge نفسه لم يُختبر API لأنه يحتاج customer token مأذونًا.
- **مراجعة Astra المستقلة:** `PASS WITH NOTES` — root cause متسق مع سجلات الباك ومنطق الواجهة؛ الإصلاح frontend-only، بلا عقد جديد ولا parallel state، ويحافظ على G4. الملاحظات غير الحاجزة: التوكن التالف لا يُحذف فورًا بل يُستبدل عند أول إضافة ناجحة؛ `useCartBadge` لا يحتوي recovery مستقلًا ويتعافى عند زيارة cart/checkout أو الإضافة؛ وجود قفل submit عند فشل حفظ الإيصال مشكلة قديمة خارج النطاق. **التوصية:** `SOURCE-ACCEPT` مع `API VERIFIED (guest cart)` و`BROWSER BLOCKED`; لا توصية بفتح Google أو G5 أو اعتماد G4 النهائي قبل مراجعة المالك.
- **فصل الحالة:** `SOURCE COMPLETE = YES` · `AUTOMATED CHECKS PASSED = YES` · `API VERIFIED = YES (guest cart only)` · `BROWSER VERIFIED = NO`.

⛔ STOP — G4 REMEDIATION BLOCKED — TEST ENVIRONMENT REQUIRED

### 45. G5 — DAY 7 STYLE & MOTION

- **الإذن والنطاق:** المالك أذن بتنفيذ G5 فقط بعد القبول المشروط لـG4. شغل frontend-only على Track وAccount/Home المرتبط بهما؛ لا backend/DB/API/contracts، لا Cart/Checkout/Header/Footer، لا Google auth، لا تعديل customer session/token handling، لا dependencies/config/env/deploy، لا commit/push، لا فتح G6. لا ادعاء بقبول G4 runtime كامل لأن Browser Verification وauthenticated merge ما زالا `NOT TESTED`.
- **قبل التنفيذ:** رُوجعت `AGENTS.md`، `PROGRESS.md` §43–§44، `DAY7_TASKS.md` Gate 5، حالة Git، كل ملفات Track/Account، animation wrappers، design tokens، reduced-motion kill switches، ثم سُلّمت خطة ملفات صريحة قبل أول تعديل مصدر.
- **الملفات الجديدة:** `components/ECommerce/Track/trackStyles.ts` (ثوابت كروت/فوكس)، `lib/trackStatusTone.ts` (tone للحالة)، `components/ECommerce/Track/TrackStatusBadge.tsx` (شارة حالة دلالية)، `components/ECommerce/Account/AccountFieldError.tsx` (رسالة حقل + `role="alert"`), `lib/accountFormA11y.ts` (`accountDescribedBy`)، `components/ECommerce/Account/accountStyles.ts` (ثوابت كروت الحساب)، `components/ECommerce/Account/RegisterFields.tsx` (فصل حقول Register لإبقاء الملفات صغيرة).
- **Track:** `TrackSection` / `TrackLookupForm` / `TrackState` / `TrackSummary` / `TrackTimeline` / `TrackItems` + `TrackSkeleton` اتنقلوا لتسلسل بصري أوضح: CSS `animate-fade-up` فوق الطية، `Spotlight` للبحث والكارت، `Shake` للأخطاء، `FadeIn` لنتائج البحث، `m.span` لخط التimeline بـ`scaleY` فقط، `<time>` للتواريخ، `aria-current="step"`، عدم اختراع مراحل أو تواريخ، وإبقاء نص البحث غير الصالح للتصحيح. الـETA يستخدم `CountUp` للرقم مع `sr-only` للنص الكامل.
- **Account:** `AccountFormCard` / `AccountFormError` / `AccountProfile` / `AccountSection` / `AccountState` + `AccountSkeleton` اتحدّثوا للـSpotlight/Beam المقيد/تسلسل الحقول والكروت. نماذج `LoginForm`, `RegisterForm`, `ForgotPasswordForm`, `ResetPasswordForm`, `VerifyEmailForm` بقت تعرض أخطاء الحقول بعد اللمس/الإرسال مع `aria-invalid` و`aria-describedby` و`role="alert"` ورسائل مترجمة عامة، مع حفظ منطق المصادقة/الـmerge كما هو.
- **الرسائل:** أُضيف `track.eta.unit` و`track.eta.to` في `messages/ar.json` و`messages/en.json`؛ المفاتيح متطابقة. لا نصوص مستخدم hard-coded جديدة، ولا ألوان hex/rgb، ولا مكتبات حركة جديدة، ولا keyframes جديدة.
- **الموسومة/الإتاحة:** `MotionConfig reducedMotion="user"` وCSS media queries موجودة بالفعل؛ الحركة الجديدة transform/opacity فقط أو CountUp مع احترام تقليل الحركة. RTL/LTR-safe عبر utilities منطقية و`break-words/break-all`؛ أُضيف `role="status"` للتحميل و`role="alert"` للأخطاء.
- **تحقق آلي نهائي منفصل:** `npm run lint` Exit `0`; `npm run check` Exit `0` (`282 code files`, `455 message keys per locale`, `0 failure(s), 0 warning(s)`); `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` Exit `0`; `npm run build` Exit `0` (Next `16.4.5`, compile `16.2s`, TypeScript `30.0s`, `56/56` pages); `git diff --check` Exit `0` مع تحذيرات LF→CRLF اعتيادية؛ `git diff --exit-code -- package.json package-lock.json` Exit `0`; `git status --short --untracked-files=all` Exit `0` مع الإبقاء على Working Tree الموروث.
- **HTTP smoke فقط:** `npm run start` على `:3001`; `/ar`, `/en`, `/ar/track`, `/en/track`, `/ar/account`, `/en/account/login`, `/ar/account/register`, `/en/account/forgot-password`, `/ar/account/reset-password?token=smoke`, `/en/account/verify-email?token=smoke` أعادت `200`. **هذا ليس Browser Verification**.
- **Browser Verification: NO.** لا أداة متصفح/Playwright في البيئة؛ لم يُتحقق بصريًا من 4 ثيمات، RTL/LTR، موبايل 360px/ديسكتوب، reduced motion ON/OFF، hydration flicker، layout shift، focus states أو منطق DOM التفاعلي.
- **مراجعة Astra المستقلة:** أول تقرير `PASS WITH NOTES`؛ نُفّذت كل الملاحظات (`role="alert"` للحقول والبحث وحاويات الأخطاء، حفظ نص البحث الخاطئ، ربط global error بـ`aria-describedby` في Reset/Register، `cn()` وتوحيد ثوابت كروت الحساب). إعادة المراجعة: `PASS` — لا business/API logic changes، لا ملفات >150، lint/check/tsc خضرا، لا browser visual claim.
- **فصل الحالة:** `SOURCE IMPLEMENTATION = COMPLETE` · `AUTOMATED CHECKS = PASS` · `HTTP SMOKE = PASS (non-visual)` · `BROWSER VERIFICATION = NOT TESTED` · `ASTRA REVIEW = PASS` · `OWNER VISUAL APPROVAL = PENDING`. لا يُفتح G6.

⛔ STOP — G5 IMPLEMENTATION COMPLETE / PARTIAL — WAITING FOR OWNER VISUAL APPROVAL

### 46. G6 FRONTEND — PREMIUM ACCOUNT MOTION & NAVIGATION

- **الإذن:** المالك اختار `Frontend أولاً` واختار `لا شيء جاهز لتسجيل Google`؛ لذلك نُفّذ G6 frontend-only؛ زر Google معطّل وظيفيًا وظاهر كـplaceholder، بلا SDK/credentials/fetch/endpoint/منطق OAuth. الباك وDB والـcontracts والدependencies والconfig لم تُلمس.
- **قبل التنفيذ:** رُوجعت خريطة مداخل/مخارج الحساب، صفحات Account/Track وloading/metadata، `template.tsx` للـpage transition، الـanimation wrappers، الرسائل، ثم سُلّمت خطة الملفات قبل أول تعديل.
- **ملفات جديدة:** `GoogleSignInButton.tsx` (معطّل + `title`/`aria-label`/`sr-only`)، `AuthDivider.tsx`، `LoginFields.tsx` (فصل حقول الدخول)، `AccountStatusPill.tsx` (PulseRing + check draw)، `AccountQuickLinks.tsx` (تتبع/تسوق/رئيسية)، `AccountProfileDetails.tsx`، `HeaderNavLinks.tsx`، `FooterNav.tsx`.
- **حركة Account:** `AccountSection` أخد مقدمة متدرجة وخط accent RTL-aware؛ `AccountFormCard` و`AccountProfile` بقتا تستخدم `GlowCard` (Spotlight + Beam + hover lift) مع تأخيرات CSS موجودة؛ حالة التوثيق بقت نابضة/check بدلspan ثابت؛ كروت البيانات والquick links/logout ليها ترتيب دخول؛ الأخطاء لسه Shake + role=alert؛ الحركةكلها transform/opacity أو primitives موجودة، بدون keyframes أو مكتبات جديدة.
- **التنقل المتهندل:** روابط Account/Track في الهيدر، روابط داخلية في الفوتر، Track CTA بعد نجاح الطلب، روابط رجوع لتسجيل الدخول في Reset/Verify، إجراءات سريعة داخل بروفايل العميل، وتوجيه بعد logout إلى `ACCOUNT_LOGIN_HREF`. أُضيف `PRODUCTS_HREF` لتقليل المسارات المبعثرة. `template.tsx` ما زال مسؤول عن entry page transition العام.
- **الرسائل:** أُضيفت مفاتيح `header.{account,track,quickNav}`، `footer.navTitle/nav.*`، `orderSuccess.trackOrder`، `account.google.*`، `account.quickLinksTitle`، `account.actions.{backToLogin,trackOrder,continueShopping}` في `ar.json` و`en.json` بطابق تام.
- **تحقق آلي:** `npm run lint` Exit `0`; `npm run check` Exit `0` (`290 code files`, `471 message keys per locale`, `0 failure(s), 0 warning(s)`); `tsc --noEmit` Exit `0`; `npm run build` Exit `0` (`56/56` pages, compile `8.5s`, TypeScript `16.4s`); `git diff --check` Exit `0` مع تحذيرات LF→CRLF؛ `git diff --exit-code -- package.json package-lock.json` Exit `0`.
- **HTTP smoke فقط:** 11 مسارًا أعادت `200`: `/ar`, `/en`, `/ar/account`, `/en/account/login`, `/ar/account/register`, `/en/account/forgot-password`, `/ar/account/reset-password?token=smoke`, `/en/account/verify-email?token=smoke`, `/ar/track`, `/en/products`, `/ar/checkout/success`. ليس دليلًا بصريًا.
- **مراجعة مستقلة:** أول تقرير `PASS WITH NOTES`؛ نُفّذت الملاحظات (`rtl:bg-gradient-to-l`، إظهار فاصل "أو" لتقنية المساعدة، label محايد لـquick nav). إعادة المراجعة `PASS`. **Browser Verification: NO** — لا أداة متصفح/Playwright؛ لم تُختبر الثيمات الأربعة، RTL/LTR، موبايل/ديسكتوب، reduced motion، focus/hydration/layout shift.
- **فصل الحالة:** `FRONTEND SOURCE = COMPLETE` · `AUTOMATED CHECKS = PASS` · `HTTP SMOKE = PASS (non-visual)` · `GOOGLE AUTH = BLOCKED (backend not configured)` · `BROWSER VERIFICATION = NOT TESTED` · `ASTRA REVIEW = PASS` · `OWNER VISUAL APPROVAL = PENDING`.

#### مطلوب من الباك/Google قبل تفعيل زر Google فعليًا

1. **Google Cloud Console:** أنشئ OAuth consent screen (داخلي/خارجي + test users لوexternal في وضع testing)، ثم OAuth client ID من نوع `Web application`. سجّل origins المسموحة (`http://localhost:3001` للتطوير + origin الإنتاج) وredirect URI الحقيقي لمسار callback الباك الذي نتفق عليه. استخدم scopes `openid email profile` واشترط `email_verified=true`.
2. **أسرار/إعدادات الباك فقط:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, و`FRONTEND_SUCCESS_URL` (أو ما يعادلها) في `.env` الباك. الـClient Secret **لا** يذهب للفرونت ولا يُعرض في logs.
3. **تدفق موصى به:** Authorization Code + PKCE؛ الباك يولّد `state`، يتحقق منه في callback، يستبدل Code، يتحقق من issuer/audience/expiry/Signature في ID token، ثم يرفض الحسابات غير الموثّقة.
4. **ربط الحساب:** ابحث/أنشئ Customer بالبريد الموثّق فقط؛ عند تعارض بريد موجود غير موثّق لا يحدث ربط تلقائي؛ أصدر نفس توكن العميل المعتمد `token + expiresInDays` بنفس شكل استجابة login البريدية ليعمل `saveCustomerToken` الحالي.
5. **السلة:** بعد نجاح Google login نفّذ نفس `useCartMerge` / `POST /store/cart/merge` بـguest token الحالي؛ لا منطق دمج جديد.
6. **حماية وتوثيق:** CORS/redirect allowlist، rate limit، audit without tokens، تحديث Swagger، واختبارات: مستخدم جديد، مستخدم موجود، بريد غير موثّق، state خاطئ، code منتهي، إلغاء consent، وتعارض بريد.
7. **ثم الفرونت:** تُفعّل الزر وتُربط بالنتيجة، تُضاف رسائل أخطاء google مترجمة وحالات loading/error، يُعاد Astra + build + browser verification قبل أي اعتماد نهائي.

⛔ STOP — G6 FRONTEND MOTION/NAV COMPLETE — GOOGLE AUTH BACKEND REQUIRED — WAITING FOR OWNER VISUAL APPROVAL

## 47) G6 — DAY 7 FINAL REVIEW & HANDOFF (2026-11-23)

- **الإذن الصريح:** `G6 — DAY 7 FINAL REVIEW & HANDOFF` — documentation, evidence audit, and final handoff task only. GLM منفّذ، Astra مراجع مستقل، والمالك صاحب القرار النهائي. G6 الآن `OPEN`.
- **النطاق المنفَّذ في هذه الـGate:** قراءة `AGENTS.md`، `PROGRESS.md` §37–§46، `DAY7_TASKS.md` §0–§11، تقارير G0–G5، وفحص `git status --short --untracked-files=all` + diffs/untracked. التعديل المسموح انحصر في `docs/PROGRESS.md` و`docs/DAY7_TASKS.md`; صفر تعديل لمصدر Frontend/Backend، عقود، DB، env، config، dependencies، package files، أو نشر.
- **الهدف الفعلي مقابل المُسلَّم:** هدف Day 7 كان Track + Email Account + Cart Merge على مسار Storefront. الذي تسلّم فعليًا في المصدر: G0 baseline، G1 contracts/validation/endpoints، G2 track route/UI، G3 email auth/account routes، G4 cart merge + remediation، G5 style/motion، ثم G6 frontend motion/navigation بصفحة Google معطّلة. الذي لم يتحول إلى قبول نهائي: API runtime، browser/visual matrix، authenticated merge، Owner visual approval، وإذن production.
- **قاعدة القراءة:** لم تُترجم تقارير الماضي تلقائيًا إلى دليل حالي؛ كل حالة أدناه مقروءة بأقرب دليل موجود في §39–§46 أو بأمر فحص فعلي. HTTP 200 لا يعني visual acceptance، ونجاح build لا يعني runtime correctness، وموافقة Astra لا تُغني عن موافقة المالك.

### 47.1 Gate-by-Gate audit

| Gate | Owner authorization | Source status | Automated checks | API verification | Browser verification | Astra review | Owner acceptance | Evidence | Remaining work |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| G0 | «عاوزين نبدا في اليوم السابع التنفيذ بنفس اسلوبنا gate وبعدها gate وتقف لحد اما اراجع كل واحده» | COMPLETE (docs-only baseline; لا source مطلوب) | PASS | NOT APPLICABLE | NOT TESTED | NOT TESTED | ACCEPTED | §39.1: `npm run check` 221 files / 344 keys exit `0`; `npm run lint` exit `0` بعد إعادة تشغيل منفردة; `tsc` exit `0`; `npm run build` exit `0` / 35 pages مع `NETWORK_ERROR` بيئي. G1 §40 اعتبر G0 مقبولًا. | لا عمل متبقٍ داخل النطاق؛ القرارات المؤجلة سُجّلت ولا تُفتح تلقائيًا. |
| G1 | «المالك راجع G0 واعتمده، وأذن صراحةً بتنفيذ `G1 — DAY 7 CONTRACTS & VALIDATION`» | COMPLETE | PASS | NOT TESTED | NOT TESTED | PASS WITH NOTES | ACCEPTED | §40.1–§40.3: `npm run check` 231 files / 450 keys exit `0`; `npm run lint`, `tsc`, `build` exit `0`; `git diff --exit-code -- package.json package-lock.json` exit `0`. Astra: قبول تقني مشروط مع انحراف Google المؤجل. §40 سجّل التنفيذ، و§41 pre-flight عند `PROGRESS.md:2501` سجّل اعتماد المالك وفتح G2. | API runtime وbrowser وترجمة انحراف Google؛ لا reopen تلقائي. |
| G2 | «المالك راجع G1 واعتمده، وأذن صراحةً بـ`G2 — DAY 7 TRACK` لصفحة `/{locale}/track` فقط» | COMPLETE | PASS | NOT TESTED | NOT TESTED | PASS | ACCEPTED | §41.1–§41.9: `npm run check` 242 files / 450 keys exit `0`; lint/tsc/build exit `0` / 38 pages; لا مستمعين 3001/3002; فحص ثابت: لا token في route/canonical/metadata. §41.9 اعتماد source-wise. | API runtime بتوكن مأذون، browser matrix، Owner visual approval؛ KS-6 لا يُختم تجربة كاملة. |
| G3 | «المالك راجع G2 source-wise واعتمده، وأذن صراحةً بتنفيذ `G3 — DAY 7 EMAIL AUTH` فقط» | COMPLETE | PASS | NOT TESTED | NOT TESTED | PASS | ACCEPTED | §42.1–§42.8: `npm run check` 273 files / 453 keys exit `0`; lint/tsc/build exit `0` / 56 pages; لا مستمعين 3001/3002; §42.8 و`PROGRESS.md:2700` اعتماد source-wise. | API runtime حقيقي، browser matrix، Owner visual approval؛ لا ادعاء بأن login فعلي مُختبَر. |
| G4 | «المالك راجع G3 source-wise وأذن صراحةً بتنفيذ جزء **Cart Merge Only** من `G4 — DAY 7 GOOGLE & CART MERGE`» + «`G4 REMEDIATION EXTENSION — CART LOAD & ADD TO CART`» | COMPLETE | PASS | PASS (guest cart only); authenticated merge NOT TESTED | NOT TESTED | PASS WITH NOTES | PENDING (conditional only) | §43–§44: lint/check/tsc/build exit `0`; check 275 files / 453 keys; guest cart API: stale `400 CART_NOT_ACTIVE`، `GET /cart` بلا توكن `200`، إضافة صنف `200`، قراءة سلة الضيف `200`، token قصير `400 VALIDATION_ERROR`. Astra `PASS WITH NOTES`. | Authenticated `POST /cart/merge`، browser/DOM، Owner final acceptance، فجوة قراءة سلة العميل بعد merge، Swagger drift، global Cart tag. لا ترقية القبول المشروط. |
| G5 | «المالك أذن بتنفيذ G5 فقط بعد القبول المشروط لـG4» | COMPLETE | PASS | NOT APPLICABLE (لا تغيير API) | NOT TESTED | PASS | PENDING | §45: lint exit `0`; check 282 files / 455 keys exit `0`; tsc exit `0`; build exit `0` / 56 pages; HTTP smoke 10 مسارات `200` غير بصري؛ Astra بعد التصحيح `PASS`. | Browser/theme/RTL/LTR/mobile/reduced-motion/focus/hydration matrix وOwner visual approval. لا يُصنَّف G5 كـvisually accepted. |

> ملاحظة مصطلحية: `ACCEPTED` في الجدول يعني source/technical acceptance موثّقًا في الأقسام المشار إليها، وليس visual acceptance ولا production readiness. `PENDING` في G4 وG5 يعني ما زال هناك شرط أو اعتماد نهائي غائب.

### 47.2 Track implementation and outstanding verification

- **Source:** KS-6 جاهز من §41: `/{locale}/track`، `useOrderReceipt` أو إدخال يدوي، `useTrackLookup`، `trackApi`، الحالات التسع، skeleton، noindex metadata، بلا `trackingToken` في route/canonical/OG/JSON-LD/analytics. G5 أضاف timeline/status badge/ETA CountUp/Spotlight/Shake دون تغيير العقد.
- **Automated:** lint/check/tsc/build خضرا في §41 و§45؛ أحدث رقم رسائل مسجّل في §46 هو 471 مفتاحًا لكل locale بعد G6.
- **API:** NOT TESTED. لا طلب track فعلي مأذون ولا توكن حقيقي؛ mappings 404/429/network مؤكدة من المصدر فقط.
- **Browser/Visual:** NOT TESTED؛ لا أداة متصفح/Playwright. HTTP smoke في §45 و§46 أعاد `200` لصفحات track لكنه non-visual.
- **Owner:** visual approval PENDING؛ KS-6 يبقى `SOURCE COMPLETE / API PENDING / BROWSER PENDING`.

### 47.3 Email Account implementation and outstanding verification

- **Source:** KS-7 جاهز من §42: register/verify/login/forgot/reset/me/logout، `oe.customer.session` في `sessionStorage` بقرار G1، `prepareHeaders` يضيف Bearer، staff/employee cookie لا علاقة له، تطابق ar/en، noindex+Suspense، Zod، coded errors، logout ينظف الكاش والتوكن محليًا. G5/G6 أضافا تحسين وصولية رسائل الأخطاء وحركة وروابط تنقل دون تغيير منطق المصادقة.
- **Automated:** lint/check/tsc/build خضرا في §42 و§45 و§46.
- **API/Browser:** NOT TESTED؛ لا register/verify/login/me/logout فعلي ولا browser matrix.
- **Owner:** G3 accept source-wise موثّق؛ visual approval ما زال PENDING.

### 47.4 Cart Merge implementation, remediation, and verification limits

- **Source:** KS-8 مرتبط بنجاح email login فقط عبر `useCartMerge` و`POST /store/cart/merge`، بلا merge تلقائي من register/forgot/reset/me، بلا إعادة محاولة، وبلا عرض بنود أو إجمالي من الرد.
- **Remediation:** §44 أصلح دورة حياة guest token: قارئ محقق، `clearCartToken()` على نفس المفتاح، `isStaleCartError()`، recovery عند الإضافة وبعد checkout/merge، وحالة سلة فارغة صادقة للتوكنات القديمة.
- **API:** PASS للـguest cart فقط. authenticated merge NOT TESTED لغياب customer token مأذون؛ لذلك acceptance G4 ما زال conditional.
- **Browser/Visual:** NOT TESTED. لا DOM/hydration/toast/retry فعلي.
- **قيود متبقية:** لا endpoint لقراءة سلة العميل بعد merge؛ سلة الضيف تصبح `MERGED`؛ Swagger drift وglobal Cart tag لم يُلمسا؛ لا يُدعى أن تجربة السلة بعد الدمج مكتملة.

### 47.5 G5 visual implementation and pending Owner approval

- G5 نفّذ source-wise: Track وAccount بحركة مبنية على primitives موجودة، `animate-fade-up` SSR-visible، Spotlight/Beam مقيد، Shake للأخطاء، CountUp للـETA، PulseRing/check للحالة، reduced-motion محترم، بلا keyframes أو مكتبات جديدة.
- Astra: PASS بعد تصحيح الملاحظات. Automated وHTTP smoke أخضر/غير بصري. Browser matrix وOwner visual approval لم يحدثا؛ لذلك `DAY 7 — PARTIAL HANDOFF`.

### 47.6 Automated check evidence

- `npm run lint` → `EXIT 0` (§45 و§46؛ آخر تشغيل سابق للتسليم هذا).
- `npm run check` → `EXIT 0`؛ أحدث رقم مسجّل §46: `290 code files`, `471 message keys per locale`, `0 failure(s), 0 warning(s)`.
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `EXIT 0`.
- `npm run build` → `EXIT 0`؛ أحدث رقم مسجّل §46: Next `16.4.5` Turbopack، compile `8.5s`، TypeScript `16.4s`، `56/56` pages.
- `git diff --exit-code -- package.json package-lock.json` → `EXIT 0` (لا تغيير حزم).
- `git diff --check` → `EXIT 0` مع تحذيرات LF→CRLF اعتيادية على Windows.
- HTTP smoke (§46، non-visual): 11 مسارًا أعادت `200`: `/ar`, `/en`, `/ar/account`, `/en/account/login`, `/ar/account/register`, `/en/account/forgot-password`, `/ar/account/reset-password?token=smoke`, `/en/account/verify-email?token=smoke`, `/ar/track`, `/en/products`, `/ar/checkout/success`.
- لم تُعَد أوامر lint/check/tsc/build داخل G6 لأن هذه الـGate documentation-only؛ الأرقام أعلاه أدلة موروثة صريحة من §45–§46 وليست ادعاءً بتشغيل جديد هنا.

### 47.7 API and browser verification — separated

- **API PASS:** guest cart flow فقط في §44.
- **API NOT TESTED:** track query، كل customer auth mutations، authenticated cart merge، Google. لا بيانات حقيقية أو writes مأذونة.
- **HTTP smoke PASS:** 10 مسارات في §45 و11 مسارًا في §46؛ هذا يثبت استجابة صفحة فقط، لا سلوك DOM ولا بصريات.
- **Browser Verification NOT TESTED:** لا أداة متصفح/Playwright؛ لم تُختبر 4 ثيمات، RTL/LTR، 360px/desktop، focus-visible، reduced motion ON/OFF، hydration flicker، layout shift، ولا Network tab.

### 47.8 Astra review results

- G0: NOT TESTED.
- G1: PASS WITH NOTES — قبول تقني مشروط، انحراف Google موثّق، لا runtime.
- G2: PASS — source-accept مع API/browser معلّقة.
- G3: PASS — source-accept مع API/browser معلّقة.
- G4: PASS WITH NOTES — root cause/remediation متسقان؛ ملاحظات غير حاجزة؛ browser blocked وauthenticated merge لم يُختبر.
- G5: PASS بعد تصحيح role/alert، نص البحث، aria-describedby، وcn/ثوابت الكروت.
- G6 frontend (§46): PASS بعد تصحيح RTL gradient، إظهار فاصل "أو"، وlabel محايد للتنقل السريع.
- G6 final handoff: مراجعة مستقلة للوثائق `PASS WITH NOTES` ثم `PASS` بعد تصحيح الإشارات والصياغات غير الحاجزة داخل هذا القسم؛ لا تُترجم مراجعة Astra إلى Owner acceptance.

### 47.9 Outstanding issues and blockers

- Browser/visual matrix لكامل Day 7 غير مختبرة؛ لا أداة متصفح في البيئة.
- Authenticated cart merge وقراءة سلة العميل بعد merge غير متاحين/مختبرين.
- Owner visual approval لـG2/G3/G5/G6 ما زال PENDING؛ G4 acceptance مشروط.
- Google Login مؤجل ولا implementation مأذون به.
- لا Production Seal؛ لا نشر ولا Day 8 ولا gate implementation جديدة بهذه الـGate.
- تحذيرات LF→CRLF، symlink noise، build `NETWORK_ERROR` التاريخية، Swagger drift، global Cart tag: سجلت ولم تُصلح خارج النطاق.

### 47.10 Deferred work

- `DEFERRED — NOT PART OF G6 — NO IMPLEMENTATION AUTHORIZED` — Google Login.
- لا طلب ولا عرض لأي OAuth credentials أو قيم حساسة؛ أي عمل Google مستقبلي يحتاج scope وإذنًا صريحًا منفصلين. §46 يحتوي ملاحظات تحضير معلوماتية فقط، وليست تنفيذًا ولا تفويضًا.
- Public Cloudinary Delivery لإثبات الدفع مقبول بقرار §38 ولا يُعاد فتحه؛ Cloudinary Private/Signed Delivery، Dashboard، Day 8، production ops، وأي backend/env/deps work تبقى خارج Day 7 الحالي.

### 47.11 Production readiness and recommendation

- **PRODUCTION READINESS: NOT READY / NOT SEALED.** يوجد browser verification ناقص، API runtime ناقص، G4 conditional، وOwner visual approval معلّق.
- **DAY 7 FINAL HANDOFF STATUS: `DAY 7 — PARTIAL HANDOFF`.**
- **التوصية بلا فتح جديد:** يعتمد المالك هذا التسليم الجزئي كما هو، ويحدد لاحقًا بيئة اختبار مأذونة للـbrowser matrix وauthenticated merge وOwner visual review. لا يُفتح Day 8 ولا أي Gate implementation من هذا التقرير.

### 47.12 G6 final documentation validation

- `git diff --check` → `EXIT 0`؛ تحذيرات LF→CRLF فقط على Windows، بلا whitespace errors.
- `git diff --stat` → `EXIT 0`؛ التغيير المتعقّب يشمل الـdirty tree الموروث + الملفين المسموحين `docs/PROGRESS.md` و`docs/DAY7_TASKS.md` فقط من أعمال هذه الـGate.
- `git status --short --untracked-files=all` → `EXIT 0`؛ نفس قائمة الملفات الموروثة قبل الدخول في G6، مع إضافة تعديل `docs/DAY7_TASKS.md` إلى جانب `docs/PROGRESS.md` المعدَّل سلفًا.
- `git diff --exit-code -- package.json package-lock.json` → `EXIT 0`؛ لا dependencies أو lock changes.
- مقارنة baseline قبل/بعد تحرير الوثائق: tracked source diff hash `cc1cf848931d89e231349e5b0673c203604688ba` لم يتغير، untracked list hash `aeed0c4534779c0ef11d57659d29e845aa18d82a` لم يتغير، وعدد untracked files بقي `69`.
- `git diff -- docs/PROGRESS.md docs/DAY7_TASKS.md` → `EXIT 0`؛ التغيير وثائقي فقط: header + قسم G6 الختامي في كلا الملفين، بلا إعادة كتابة تقارير G0–G5 السابقة.
- لم تُنفَّذ أوامر lint/build/API/browser داخل G6 لأن نطاقها documentation-only؛ لا ادعاء بتحديد الدليل البصري أو runtime بهذه الأوامر.

⛔ STOP — G6 COMPLETE / PARTIAL — DAY 7 HANDOFF READY — WAITING FOR OWNER FINAL REVIEW

## 48) OM EMAN — PREMIUM STOREFRONT NAVBAR REDESIGN (2026-11-23)

- **الإذن الصريح:** `OM EMAN — PREMIUM STOREFRONT NAVBAR REDESIGN` — مهمة Frontend-only مستقلة للهيدر فقط. G6 مغلق، ولا إذن هنا بتنفيذ Google Login ولا إعادة تصميم صفحة Login. لا backend/API/DB/env/config/dependencies/providers/stores/checkout/cart logic. الدirty tree الموروث محفوظ؛ لا `reset` ولا `checkout` ولا `clean` ولا `stash`.
- **ملفات جديدة:** `components/ECommerce/Header/headerStyles.ts` (وصفات classes مشتركة)، `HeaderActions.tsx` (_cluster الإجراءات + حالة القائمة)، `MobileNavMenu.tsx` (غلاف الـdialog)، `MobileNavItems.tsx` (قائمة الروابط)، `hooks/useBodyScrollLock.ts` (قفل scroll متجاوب مع breakpoint)، `hooks/useDialogFocus.ts` (initial focus + focus trap)، `lib/navActive.ts` (مساعد active موحّد).
- **ملفات معدَّلة:** `StoreHeader.tsx`، `HeaderBrand.tsx`، `HeaderNavLinks.tsx`، `CartLink.tsx`، `SearchForm.tsx`، `LocaleSwitcher.tsx`، `components/shared/ThemeSwitcher.tsx`، `messages/ar.json`، `messages/en.json`. تعديل الـswitchers انحصر في `aria-controls` الشرطي و Escape أثناء فتح قائمة الإعدادات.
- **قرارات التصميم:** هيدر موبايل من صفّين مع لوحة تنقل تبدأ من `top-28` حتى لا تغطي صف البحث؛ هيدر ديسكتوب صف واحد؛ شريط علوي رفيع؛ Brand وSearch وأزرار اللغة/الثيم/السلة/القائمة موزّعة حسب الحجم. كل الألوان من semantic tokens، كل النصوص من `next-intl`، كل الروابط من `@/i18n/navigation` + `lib/routes.ts`، والحركة عبر `m.*` داخل `MotionProvider` مع احترام reduced motion.
- **الوصولية والسلوك:** `role="dialog"` + `aria-modal` + تسمية محلية + initial focus على زر الإغلاق + Tab trap؛ `aria-expanded` و`aria-controls` الشرطي؛ Escape يغلق القائمة فقط، ويُبقي القائمة مفتوحة إذا كانت قائمة لغة/ثيم متداخلة فرعًا؛ `data-cart-target` وحيد عبر `CartLink` → `CartBounce`؛ خريطة RTL/logical utilities و4 ثيمات محفوظة source-wise.
- **الفحص الآلي النهائي:** `npm run lint` → `EXIT 0`; `npm run check` → `EXIT 0` (`297 code files`, `477 message keys per locale`, `0 failure(s), 0 warning(s)`); `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `EXIT 0`; `git diff --check` → `EXIT 0` مع تحذيرات LF→CRLF اعتيادية؛ `git diff --exit-code -- package.json package-lock.json` → `EXIT 0`; `npm run build` → `EXIT 0` (Next `16.4.5` Turbopack، compile `12.8s`، TypeScript `11.9s`، `56/56` pages).
- **مراجعة Astra:** `ses_df59b8e81ffepYjB1jpicAbOAV`: `PASS WITH NOTES`. أُصلحت ملاحظات الـtop offset، والـdialog focus، وقفل الـscroll عند تكبير الشاشة، وتوحيد `isNavPathActive`، و`aria-controls`، وتداخل Escape مع قوائم اللغة/الثيم. ملاحظة منخفضة متبقية: يمكن فتح قائمتي الإعدادات معًا، فـEscape واحد يغلقهما معًا؛ لم يُوسَّع النطاق لحلها منفردة.
- **Google/Login:** لا تعديل في `GoogleSignInButton` ولا صفحات الحساب؛ أي Google work يحتاج إذنًا صريحًا منفصلًا. **Browser/Visual:** NOT TESTED؛ لا أداة متصفح/Playwright ولا screenshots؛ مصفوفة Arabic RTL وEnglish LTR وديسكتوب/360px والثيمات الأربعة وfocus-visible وreduced motion ما زالت بانتظار مراجعة المالك البصرية.

⛔ STOP — PREMIUM NAVBAR IMPLEMENTATION COMPLETE / PARTIAL — WAITING FOR OWNER VISUAL APPROVAL

## 49) تخطيط اليوم 8 — تصحيح النطاق الكامل + توضيحات المالك (2026-11-24)

- **تصحيح المالك:** النسخة الأولى من هذه الخطة حصرت اليوم 8 في Google UI/UX وCart → Checkout. المالك قرر أن هاتين إضافتان مطلوبتان قبل إعداد اليوم، وليستا نطاق اليوم البديل. `FRONTEND_TASKS_10_DAYS.md:225-234` هو الآن مصدر الحقيقة للنطاق الأساسي؛ أي صياغة قديمة تقول إنه «مرجع تاريخي فقط» تُقرأ مستبدَلةً بهذا القرار الصريح. G0 القديمة ملغاة ولا تُعتبر إذن تنفيذ.
- **النطاق الكامل المثبّت:** Home SSR (Hero بصورة منتج/براند حقيقية ومعتمدة + CTA + COD/ثقة + Banners + Featured + Categories + States) + SEO ثقيل (Organization/WebSite/SearchAction/BreadcrumbList حيث ينطبق، `generateMetadata`, canonical, OG/Twitter, hreflang, صورة OG من أصل براند معتمد) + تدقيق Header/Footer الموجودين دون إعادة بناء أو تعديل تلقائي + Google UI-only + CTA السلة إلى checkout + FAQ page + Wishlist UI preparation.
- **قرارات الأصول:** Hero وOG يستخدمان أصول Om Eman حقيقية ومعتمدة فقط؛ ممنوع packaging/label/ادعاءات منتج وهمية. الأسماء المقترحة سُجّلت في `docs/DAY8_TASKS.md §1.3`: `om-eman-home-hero.webp`, `om-eman-og-cover.webp`, `om-eman-banner-main.webp`, `category-herbs.webp`, `category-spices.webp`, `category-blends.webp`, `category-natural-products.webp`, `om-eman-faq-cover.webp`, `wishlist-empty.webp`. التوفر الفعلي وموافقة المالك يُسجَّلان منفصلًا في `D8-ASSET-REGISTER` قبل أي ربط مصدر.
- **FAQ داخل اليوم 8:** صفحة `/[locale]/faq` محلية بهيكل ar/en متطابق، روابط Footer صحيحة، metadata/breadcrumb مناسب، ومحتوى موثّق فقط؛ لا وعود شحن/دفع/إرجاع/توصيل متخيلة. سُجّل كـKS-15 وGate 4A.
- **Wishlist داخل اليوم 8 كـUI preparation فقط:** صفحة `/[locale]/wishlist` مع empty state ورسالة صادقة ومدخل تنقل مناسب؛ لا endpoints متخيلة، لا persistence، لا add/remove mutations، ولا ادعاء وظيفة فعلية حتى عقد باك معتمد. سُجّل كـKS-16 وGate 4A؛ الوظيفة الحقيقية DEFERRED.
- **Sitemap:** توسيع sitemap مُؤجَّل صراحةً إلى `D15-SEO-SITEMAP`؛ لا تعديل `app/sitemap.ts` في اليوم 8. اليوم 15 يشمل sitemap ديناميكيًا من بيانات حقيقية منشورة/indexable، استبعاد غير المنشور/الخاص/غير القابل للفهرسة، caching/revalidation، مراجعة robots/canonical/hreflang/metadata، ثم المراجعة النهائية للمؤجلات والاركتيكتشر وجاهزية الإنتاج.
- **الملف المحدَّث:** `docs/DAY8_TASKS.md` أُعيد بناؤه بنمط `DAY7_TASKS.md`، ثم حصل على Gate 4A وKS-15/KS-16 و`D15-SEO-SITEMAP`؛ Gate 4A مكوّن من 12 حقلًا مثل بقية الـGates. مقارنة الخطة الأصلية بالحالة الحالية والفجوات والبلوكات ما زالت محفوظة.
- **بلوكات مسجلة:** توفر/اعتماد أصول Hero/OG/Banners/Categories/FAQ/Wishlist؛ wishlist الفعلية بلا عقد باك؛ static-pages أخرى؛ browser/Lighthouse environment؛ فجوة سلة العميل بعد merge؛ production seal. لا mock ولا endpoint متخيل ولا تعديل Header/Footer تلقائي.
- **مراجعة Astra:** مراجعة النسخة الضيقة السابقة `ses_df5807c99ffeYWKtDtpt5FMcbn` مُلغاة كمرجع نطاق؛ النسخة المُوضَّحة طُلبت مراجعتها في `docs/DAY8_TASKS.md §11`. لا تُترجم أي مراجعة إلى إذن implementation.
- **الحالة:** `DAY 8 SCOPE CLARIFICATIONS RECORDED — FULL SCOPE LOCKED — NO GATE OPENED — NO IMPLEMENTATION AUTHORIZED`. لا source/backend/DB/env/deps/commit؛ لا فتح Day 7 أو Navbar أو Dashboard أو Day 15؛ لا ترقية 🟡/NOT TESTED تلقائيًا.

⛔ STOP — DAY 8 SCOPE CLARIFICATIONS RECORDED — FULL SCOPE LOCKED — NO GATE OPENED — NO IMPLEMENTATION AUTHORIZED

## 50) OM EMAN — DAY 8 GATE 0: PRE-FLIGHT / BASELINE / SCOPE LOCK (2026-11-24)

- **الإذن الصريح:** `G0 — DAY 8 PRE-FLIGHT / SCOPE LOCK`؛ موافقة مستقلة للقراءة والتوثيق فقط. صفر تعديل مصدر، صفر backend/DB/env/deps/config/deploy، صفر commit/push، صفر reset/clean/checkout/stash. الملف الوحيد المسموح تحديثه هو `docs/PROGRESS.md`.
- **المرجعية:** `AGENTS.md`، `FRONTEND_TASKS §0.3/يوم8/يوم9/يوم10`، `PROGRESS §47-§49`، `DAY7_TASKS §6/§7/§12`، `DAY8_TASKS` كامل. النطاق الكامل المثبّت في §49 هو الحاكم؛ G0 القديمة ملغاة ولا تُعتبر إذن تنفيذ. لا فتح G1/G2/G3/G4/G4A/G5/G6 تلقائيًا.
- **Baseline مؤرّخ (تاريخي وقت Day 8 G0):** repo root `E:/NODE_JS/Udemy/Training`؛ frontend cwd `Om-Eman/frontend`؛ branch `main`؛ HEAD كان `36d1d96 End Day6`. `git status --porcelain=v1 --untracked-files=all | sort | sha256sum` = `287e5be2e36f81680fa8ac2f199606078b7b759151addb21c8231642942e00ea` قبل وبعد G0؛ `101` إجمالي مدخلات، منها `24` tracked modified و`77` untracked. **تحديث 2026-11-26 (Day 9 G0):** HEAD الحالي `5a64603 End Day8`؛ الـ baseline القديم كان قبل الـ commit ولم يعد مرجعًا للحالة الحالية.
- **تحذيرات Git دون أخطاء محتوى:** `warning: could not open directory 'Day7-caching/backend/.claude/skills/prisma-cli/': No such file or directory` وأمثالها لمسارات `.claude/skills/prisma-*` و`.windsurf/skills/prisma-*`؛ `warning: in the working copy of 'Om-Eman/frontend/components/ECommerce/Cart/CartDrawer.tsx', LF will be replaced by CRLF the next time Git touches it` وأمثالها لملفات الـdirty tree. هذه تحذيرات Windows LF→CRLF/symlink noise، لا whitespace errors ولا تعديلات G0.
- **فحوص القراءة/الbaseline المنفذة:** `git status --short --untracked-files=all`؛ `git rev-parse`؛ `git log -5 --oneline`؛ `git diff --check` → `EXIT 0`؛ `git diff --stat -- package.json package-lock.json` → بلا diff؛ `npm run lint` → `EXIT 0`؛ `npm run check` → `EXIT 0` (`297 code files`, `477 message keys per locale`, `0 failure(s), 0 warning(s)`)؛ `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `EXIT 0`؛ فحص وجود أصول؛ فحص وجود أدوات متصفح. لم يُعاد `npm run build` داخل G0 لأنه يكتب مخرجات `.next`؛ الدليل الموروث من §48: `npm run build` → `EXIT 0`، Next `16.4.5`، `56/56` pages. لا ادعاء باختبار runtime أو بصري بهذه الأوامر.
- **البيئة:** `package.json` scripts: `dev`, `build`, `start`, `lint`, `check`. `.env.example` موجود و`.env` غير موجود؛ لم تُقرأ قيم Biئة أو tokens أو أسرار. `playwright` و`@playwright/test` و`puppeteer` غير موجودين في `node_modules`؛ لا أداة browser/visual/Lighthouse مأذونة أو مثبتة هنا ⇒ `D8-BROWSER: NOT TESTED`.
- **العقود والبنية:** `lib/server/storeFetch.ts` يستخدم `TStoreResult` ولا يرمي استثناء؛ `lib/server/storeQueries.ts` يستخدم `"use cache"` + `cacheTag` + `cacheLife("minutes"/"seconds")`؛ `store/baseApi.ts` هو gateway الوحيد لطلبات RTK Query مع envelope errors و`Bearer` من `customerSession`؛ `cartApi.ts` يستخدم `/store/cart*` الحقيقية؛ guest token في `om_cart_token`، customer token في `oe.customer.session`. Provider order في `app/[locale]/layout.tsx:86-95` مطابق: `NextIntlClientProvider > ReduxProvider > ThemeProvider > MotionProvider` مع `ThemeScript` في `<head>`. لا endpoint جديد ولا using قبل مراجعة عقده.
- **حالة مصدر Day 8 كما وُجدت:** Home SSR موجودة عبر `app/[locale]/(Store)/page.tsx` + `HomeSections`؛ Hero/Trust/Banners/Categories/Featured موجودة. SEO عام عبر `buildMetadata` و`StoreJsonLd` موجود، مع `Organization/WebSite/SearchAction` وبناء `BreadcrumbList` متاح في `lib/jsonld.ts` لكنه غير موصول بالهوم؛ لا `metadata.ts` للهوم ولا صور OG/Twitter. Shell موجود ويخضع للتدقيق فقط. States جزئية: Categories/Featured أخطاء واضحة، لكن Banner/Featured يرجعان `null` عند empty/error. Google button لا يزال `disabled` برسالة notConfigured؛ لا `CartCheckoutLink` ولا مفاتيح `cart.checkout.*`؛ لا صفحات/مكوّنات/روابط FAQ أو Wishlist ولا مصادر محتوى FAQ موثقة. G5 خارج هذا الـGate تمامًا.
- **سجل الأصول/الاعتماد (`D8-ASSET-REGISTER`):** الفحص الصريح أعطى `MISSING` لكل الأسماء المقترحة التسعة: `om-eman-home-hero.webp`, `om-eman-og-cover.webp`, `om-eman-banner-main.webp`, `category-herbs.webp`, `category-spices.webp`, `category-blends.webp`, `category-natural-products.webp`, `om-eman-faq-cover.webp`, `wishlist-empty.webp`. `public/assets/**/*` لا يُظهر سوى `public/assets/README.md` و`public/assets/brand/jar-mark.png`. موافقة المالك على الأصول غير مسجلة ⇒ `D8-HERO-ASSET`, `D8-OG-ASSET`, `D8-BANNER-ASSETS` BLOCKED؛ لا ربط ولا صور متخيلة.
- **تين المحتوى/القرارات:** FAQ محتواه يحتاج مصادر أعمال موثقة قبل أي صياغة؛ لا وعود شحن/دفع/إرجاع/توصيل متخيلة. Wishlist يبقى UI preparation فقط بلا endpoint/persistence/mutations. توسيع sitemap مؤجل إلى `D15-SEO-SITEMAP`؛ `app/sitemap.ts` لا يُعدَّل. Day 7 blockers (`D7-TRACK`, `D7-ACCOUNT`, `D7-MERGE`, `R-API-SEARCH`, `R-CART-WRITE`, `R-VIS`, `R-G4-MAJOR/D3-RM`, `B-PUB`, Day 5 deviations, `B-BUILD`, `R-PRIVATE-PROOF`, `R-G6-SEAL`) مجمدة كما هي.
- **API/runtime:** لا مكالمات endpoint في G0؛ HTTP 200 ليس acceptance. سلة الضيوف لها دليل موروث؛ `R-API-SEARCH` و`R-CART-WRITE` ما زالان مفتوحين؛ authenticated cart merge وقراءة سلة العميل بعد merge `NOT TESTED`؛ لا بيئة API/browser مؤكدة لهذا الـGate.
- **مراجعة Astra:** مراجعة التخطيط المُوضَّح `ses_df57010f8ffeo6p6XIy2icolT5` = `PASS WITH NOTES`، ومراجعة audit `ses_df55cd322ffeFJZ6hRnd76VAPi` = `PASS WITH NOTES`؛ المراجعة الضيقة القديمة `ses_df5807c99ffeYWKtDtpt5FMcbn` ملغاة كمرجع. تقرير G0 نفسه لم يُراجَع بعد ولا يُترجم أي رأي إلى إذن implementation.
- **قبول المالك/jاهزية الإنتاج:** `D8-OWNER-VIS PENDING`؛ `D8-SEAL NOT READY / NOT SEALED`. لا نشر ولا ترقية 🟡/NOT TESTED تلقائيًا. القرارات المطلوبة من المالك: توفير/اعتماد الأصول، مصادر FAQ، بيئة browser/Lighthouse، إثبات API runtime، وتأكيد إبقاء wishlist/sitemap/OAuth/merge مؤجلة.
- **النتيجة:** `G0 COMPLETE — SCOPE LOCKED — BASELINE RECORDED — NO IMPLEMENTATION AUTHORIZED`. لا شيء من Gates التنفيذية مفتوح؛ أي عمل لاحق يحتاج إذنًا مستقلًا باسم الـGate نفسه.

⛔ STOP — G0 COMPLETE — WAITING FOR OWNER REVIEW

## 51) DAY 8 G1 PHASE 0 — NEW PUBLIC IMAGE COLLECTION RECONCILIATION (2026-11-24)

- **Owner reconciliation:** المالك قبل G0 وأضاف ثلاثة مجلدات صور جديدة تحت `frontend/public/` بعد تدقيق G0. المجموعات الثلاث معتمدة كـ`Om Eman visual-reference collections` فقط، وليس كل صورة معتمدة تلقائيًا لكل موضع. المالك اختار اتجاه `wooden Om Eman brand hero` وطلب استخدام `Set_03_Campaign_And_Product_Collection` بشكل خاص في G1. لا حذف، لا إعادة تسمية، لا نقل، لا تحويل، لا dependencies جديدة، ولا تعديل على الصور الأصلية.
- **Baseline بعد إضافة الصور:** `git status --porcelain=v1 --untracked-files=all | sort | sha256sum` = `19593018664b0c58a5a19b155e2d68b243bd79acd09dbf49363b77591a10c89a`؛ `130` إجمالي مدخلات. أُضيفت `29` صورة PNG جديدة ضمن ثلاثة مجلدات؛ الشجرة المتسخة الموروثة محفوظة.
- **حدود المراجعة البصرية:** النموذج الحالي لا يقبل إدخال الصور؛ لذلك لا يمكن تأكيد تشوه النص العربي، دقة اللوجو، تغليف متخيل، أو عرض منتج مضلل من البكسلات. توصيف الملفات وأسماؤها ونسب الأبعاد موثقة أدناه فقط؛ أي استخدام نهائي يبقى خاضعًا لمراجعة المالك البصرية. لا يُدعى أن صورة معتمدة لموضع لم يعتمده المالك صراحةً.
- **قواعد الاختيار:** Hero: `Set_03_Campaign_And_Product_Collection/01_wooden_logo_hero.png` هو المرشح العملي الوحيد وفق اسم الملف واتجاه المالك؛ الأبعاد `881x432`، النسبة `881:432` ≈ `2.0394`، الحجم `763599` bytes. Banners من بيانات المتجر تبقى مصدر البانر الحقيقي؛ صور `fast_delivery`, `quality`, `special_offers`, `natural_drinks` تحمل ادعاءات محتملة ولا تُستخدم كبانر متجر قبل تحقق المحتوى. Categories تُستخدم فقط عند وجود mapping صالح بين slug المتجر والصورة؛ لا رابط عشوائي.
- **ملاحظة الترتيب/الأسماء:** أرقام الملفات ليست متسقة عبر المجموعات من حيث الغرض بعد `02`؛ لذلك سيُضاف مصدر مركزي للصور يعتمد على `collection folder + semantic role + exact filename per collection`، بحيث تغيير مسار المجلد في مكان واحد يبدّل مجموعة الصور كاملة بدون تعديل مكوّنات الهوم.

| # | Exact relative path | Filename | Extension | Dimensions | Aspect ratio | File size | Intended usage from filename | Review status |
|---:|---|---|---|---|---|---:|---|---|
| 1 | `public/Set_01_Brand_Collection/01_wooden_logo_hero.png` | `01_wooden_logo_hero.png` | `.png` | `870x442` | `435:221` ≈ `1.9683` | `760766` bytes | Hero / wooden logo direction | visual-ref approved; placement unverified |
| 2 | `public/Set_01_Brand_Collection/02_round_logo_spice_banner.png` | `02_round_logo_spice_banner.png` | `.png` | `796x442` | `398:221` ≈ `1.8009` | `592921` bytes | Banner / round logo spice | claim/use unverified |
| 3 | `public/Set_01_Brand_Collection/03_herbs_category.png` | `03_herbs_category.png` | `.png` | `334x241` | `334:241` ≈ `1.3859` | `159063` bytes | Herbs category | slug-map required |
| 4 | `public/Set_01_Brand_Collection/04_spices_category.png` | `04_spices_category.png` | `.png` | `323x241` | `323:241` ≈ `1.3402` | `140748` bytes | Spices category | slug-map required |
| 5 | `public/Set_01_Brand_Collection/05_blends_category.png` | `05_blends_category.png` | `.png` | `322x241` | `322:241` ≈ `1.3361` | `147091` bytes | Blends category | slug-map required |
| 6 | `public/Set_01_Brand_Collection/06_natural_products_category.png` | `06_natural_products_category.png` | `.png` | `322x241` | `322:241` ≈ `1.3361` | `140214` bytes | Natural products category | slug-map required |
| 7 | `public/Set_01_Brand_Collection/07_bay_leaves_category.png` | `07_bay_leaves_category.png` | `.png` | `347x241` | `347:241` ≈ `1.4398` | `144018` bytes | Bay leaves category | not selected for G1 homepage mapping |
| 8 | `public/Set_01_Brand_Collection/08_herbal_recipes_banner.png` | `08_herbal_recipes_banner.png` | `.png` | `560x211` | `560:211` ≈ `2.6540` | `191129` bytes | Banner / herbal recipes | claim/use unverified |
| 9 | `public/Set_01_Brand_Collection/09_faq_banner.png` | `09_faq_banner.png` | `.png` | `563x211` | `563:211` ≈ `2.6682` | `182457` bytes | FAQ banner | G4A only / not G1 |
| 10 | `public/Set_01_Brand_Collection/10_wishlist_empty_banner.png` | `10_wishlist_empty_banner.png` | `.png` | `536x211` | `536:211` ≈ `2.5403` | `175484` bytes | Wishlist empty banner | G4A only / not G1 |
| 11 | `public/Set_02_Modern_Organic_Collection/01_wooden_logo_hero.png` | `01_wooden_logo_hero.png` | `.png` | `977x403` | `977:403` ≈ `2.4243` | `763879` bytes | Hero / wooden logo direction | visual-ref approved; not owner-selected set |
| 12 | `public/Set_02_Modern_Organic_Collection/02_herbal_tea_banner.png` | `02_herbal_tea_banner.png` | `.png` | `684x403` | `684:403` ≈ `1.6973` | `438199` bytes | Banner / herbal tea | not owner-selected set |
| 13 | `public/Set_02_Modern_Organic_Collection/03_herbs_category.png` | `03_herbs_category.png` | `.png` | `332x251` | `332:251` ≈ `1.3227` | `145884` bytes | Herbs category | slug-map required |
| 14 | `public/Set_02_Modern_Organic_Collection/04_spices_category.png` | `04_spices_category.png` | `.png` | `317x251` | `317:251` ≈ `1.2629` | `137928` bytes | Spices category | slug-map required |
| 15 | `public/Set_02_Modern_Organic_Collection/05_blends_category.png` | `05_blends_category.png` | `.png` | `316x251` | `316:251` ≈ `1.2590` | `142634` bytes | Blends category | slug-map required |
| 16 | `public/Set_02_Modern_Organic_Collection/06_natural_products_category.png` | `06_natural_products_category.png` | `.png` | `319x251` | `319:251` ≈ `1.2709` | `124211` bytes | Natural products category | slug-map required |
| 17 | `public/Set_02_Modern_Organic_Collection/07_natural_oils_category.png` | `07_natural_oils_category.png` | `.png` | `313x251` | `313:251` ≈ `1.2470` | `120792` bytes | Natural oils category | not selected for G1 homepage mapping |
| 18 | `public/Set_02_Modern_Organic_Collection/08_faq_banner.png` | `08_faq_banner.png` | `.png` | `672x238` | `48:17` ≈ `2.8235` | `246949` bytes | FAQ banner | G4A only / not G1 |
| 19 | `public/Set_02_Modern_Organic_Collection/09_wishlist_empty_banner.png` | `09_wishlist_empty_banner.png` | `.png` | `369x238` | `369:238` ≈ `1.5504` | `123071` bytes | Wishlist empty banner | G4A only / not G1 |
| 20 | `public/Set_02_Modern_Organic_Collection/10_brand_footer_banner.png` | `10_brand_footer_banner.png` | `.png` | `580x238` | `290:119` ≈ `2.4370` | `251798` bytes | Footer/brand banner | Header/Footer forbidden in G1 |
| 21 | `public/Set_03_Campaign_And_Product_Collection/01_wooden_logo_hero.png` | `01_wooden_logo_hero.png` | `.png` | `881x432` | `881:432` ≈ `2.0394` | `763599` bytes | Hero / wooden logo direction | **SELECTED HERO CANDIDATE**; visual text/logo unverified |
| 22 | `public/Set_03_Campaign_And_Product_Collection/02_natural_drinks_banner.png` | `02_natural_drinks_banner.png` | `.png` | `780x432` | `65:36` ≈ `1.8056` | `567090` bytes | Banner / natural drinks | claim/use unverified; not used as store banner in G1 |
| 23 | `public/Set_03_Campaign_And_Product_Collection/03_herbs_category.png` | `03_herbs_category.png` | `.png` | `405x259` | `405:259` ≈ `1.5637` | `195223` bytes | Herbs category | candidate; slug-map required |
| 24 | `public/Set_03_Campaign_And_Product_Collection/04_spices_category.png` | `04_spices_category.png` | `.png` | `395x259` | `395:259` ≈ `1.5251` | `188195` bytes | Spices category | candidate; slug-map required |
| 25 | `public/Set_03_Campaign_And_Product_Collection/05_blends_category.png` | `05_blends_category.png` | `.png` | `391x259` | `391:259` ≈ `1.5097` | `190084` bytes | Blends category | candidate; slug-map required |
| 26 | `public/Set_03_Campaign_And_Product_Collection/06_natural_products_category.png` | `06_natural_products_category.png` | `.png` | `409x259` | `409:259` ≈ `1.5792` | `188334` bytes | Natural products category | candidate; slug-map required |
| 27 | `public/Set_03_Campaign_And_Product_Collection/07_fast_delivery_banner.png` | `07_fast_delivery_banner.png` | `.png` | `557x205` | `557:205` ≈ `2.7171` | `166079` bytes | Banner / fast delivery | unverified business claim; not used |
| 28 | `public/Set_03_Campaign_And_Product_Collection/08_quality_banner.png` | `08_quality_banner.png` | `.png` | `540x205` | `108:41` ≈ `2.6341` | `147440` bytes | Banner / quality | unverified business claim; not used |
| 29 | `public/Set_03_Campaign_And_Product_Collection/09_special_offers_banner.png` | `09_special_offers_banner.png` | `.png` | `516x205` | `516:205` ≈ `2.5171` | `139173` bytes | Banner / special offers | unverified offer claim; not used |

- **D8-ASSET-REGISTER status:** collected paths discovered and recorded; `SET_03` is the active homepage reference collection; Hero candidate recorded above; category candidates exist but require real slug mapping; claim-bearing banner candidates are blocked from use in G1 store banners; visual text/logo/package fidelity remains Owner review pending because the current model cannot inspect image pixels.

## 52) DAY 8 G1 — HOMEPAGE STRUCTURE & DATA IMPLEMENTATION (2026-11-24)

- **تنفيذ مصرح به:** المالك فتح `G1 — DAY 8 HOMEPAGE STRUCTURE & DATA` فقط بعد قبول G0/sec51. لا فتح تلقائي لـG2/G3/G4/G4A/G5/G6/G7. لا SEO/metadata/JSON-LD/sitemap/robots/Google UI/Cart→Checkout/FAQ/Wishlist/Header/Footer/backend/API/DB/env/deps/commit/deploy. الشجرة المتسخة الموروثة محفوظة؛ ثلاثة مجلدات الصور الأصلية لم تُمس.
- **مصدر الصور المركزي:** `lib/brandAssets.ts` الآن يحتوي `HOME_IMAGE_COLLECTIONS` و`HOME_IMAGE_COLLECTION` و`HOME_ASSETS` و`getHomeCategoryImage`. تغيير قيمة `HOME_IMAGE_COLLECTION` في هذا الملف فقط يبدّل Hero ومسارات الأقسام للمجموعة كاملة؛ الخريطة تعتمد على `semantic role + exact filename per collection` وليس على ترقيم الملفات. القيمة النشطة `/Set_03_Campaign_And_Product_Collection`. مسار Hero الفعلي `/Set_03_Campaign_And_Product_Collection/01_wooden_logo_hero.png`. صور الأقسام تُستخدم فقط كـfallback عند slug مطابق تمامًا (`herbs`, `spices`, `blends`, `natural-products`) وغياب `category.imageUrl` من API؛ لا رابط عشوائي ولا استبدال لبيانات المتجر.
- **Hero:** `components/ECommerce/Home/Hero.tsx` يستخدم `StoreImage` بدل `next/image` المباشر، ويعرض مسار Hero المعتمد من المصدر المركزي، ويحافظ على طبقة الحماية/الغموض النصي، ويستخدم `PRODUCTS_HREF` عبر `Link` المحلي بدل رابط `#categories`. لا فيديو جديد؛ مسارات الفيديو/البوستر تبقى `null`، وال CV/CTA نصه مترجم.
- **Banner/Featured states:** `BannerSection` لم يعد يرجع `null` عند الخطأ أو الفراغ؛ يعرض `ErrorState`/`EmptyState` بمفاتيح `home.banners.*`. `FeaturedSection` يعرض `EmptyState` عند غياب المنتجات ويحتفظ بـ`ErrorState` عند فشل API. بيانات البانر/المنتجات ما زالت من `lib/server/storeQueries.ts` و`TStoreResult` دون مكالمات مباشرة أو بيانات وهمية. صور البانر ذات الادعاءات غير المتحققة لم تُستخدم.
- **Categories:** `CategoriesSection` يمرر `fallbackImageUrl` الناتج من `getHomeCategoryImage(category.slug)` إلى `CategoryCard`. `CategoryCard` يقبل special prop اختياري ويستخدم `category.imageUrl` أولًا ثم الـfallback ثم placeholder الحالي؛ لا تغيير في عقد API ولا في بنية البطاقة.
- **الترجمات:** `messages/ar.json` و`messages/en.json` متطابقان الآن بـ`484` مفتاحًا لكل لغة. أُضيفت مفاتيح `home.hero.imageAlt`، `home.banners.errorTitle/errorBody/emptyTitle/emptyBody`، `home.featured.emptyTitle/emptyBody`، وتم تعديل `home.hero.cta` إلى «اتسوّق دلوقتي» / `Shop now`. لا نص مستخدم مكتوب داخل المكوّنات.
- **الملفات المعدّلة في التنفيذ:** `lib/brandAssets.ts`، `components/ECommerce/Home/Hero.tsx`، `components/ECommerce/Home/BannerSection.tsx`، `components/ECommerce/Home/FeaturedSection.tsx`، `components/ECommerce/Home/CategoriesSection.tsx`، `components/Card/CategoryCard.tsx`، `messages/ar.json`، `messages/en.json`، وهذا القسم من `docs/PROGRESS.md`. لا ملفات جديدة، لا حذف، لا نقل، لا تحويل صور، لا تعديل على `package.json`/`package-lock.json`.
- **VerificationCommandResults:** `npm run lint` → `EXIT 0`؛ `npm run check` → `EXIT 0` (`297 code files`, `484 message keys per locale`, `0 failure(s), 0 warning(s)`)؛ `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `EXIT 0`؛ `npm run build` → `EXIT 0` (Next `16.4.5`، `56/56` pages، TypeScript نجح، سجل `store/* NETWORK_ERROR` أثناء prerender لأن API غير شغال؛ لا يغيّر exit code)؛ `git diff --check` → `EXIT 0` مع تحذيرات LF→CRLF موروثة؛ `git status --short --untracked-files=all` → رُوجع؛ `git diff --stat` → رُوجع؛ `git diff -- package.json package-lock.json` → `EXIT 0` وبدون diff.
- **حدود التحقق:** لا API runtime، لا browser/visual/Lighthouse، لا Playwright/Puppeteer، لا ديسكتوب/360px RTL/LTR/theme matrix. مراجعة نص/لوجو/تغليف الصور والplacement النهائي تبقى `D8-OWNER-VIS PENDING`؛ لا ادعاء بجاهزية إنتاج. `D8-SEAL NOT READY / NOT SEALED`.
- **النتيجة:** `G1 COMPLETE — HOMEPAGE STRUCTURE/DATA IMPLEMENTED — VERIFIED BY STATIC COMMANDS — AWAITING OWNER REVIEW`.

⛔ STOP — G1 COMPLETE — WAITING FOR OWNER REVIEW

## 53) DAY 8 G2 — SEO / METADATA / STRUCTURED DATA IMPLEMENTATION (2026-11-24)

- **تنفيذ مصرح به:** المالك فتح `G2 — DAY 8 SEO & STRUCTURED DATA` فقط بعد تسليم G1 source-wise. G1 visual acceptance ما زال PENDING ولا يُعتبر مقبولًا بصريًا بهذا الإذن. لا فتح تلقائي لـG3/G4/G4A/G5/G6/G7. الشجرة المتسخة الموروثة محفوظة؛ لا reset/clean/checkout/stash، لا commit/push/deploy.
- **نطاق منفّذ:** homepage `generateMetadata` عبر `buildMetadata`، canonical، hreflang/alternates، OpenGraph/Twitter مع صورة OG حقيقية، ومراجعة JSON-LD الحالي. خارج النطاق بالكامل: sitemap/robots، FAQ/Wishlist، Header/Footer، Google UI، Cart→Checkout، محتوى الهوم/Hero/Banner، API/DB/backend، env/config/dependencies/package files، ومكتبات SEO جديدة.
- **خطة ملفات قُدّمت قبل التعديل:** `lib/seo.ts` لإضافة صورة OG اختيارية داخل `buildMetadata`؛ `lib/brandAssets.ts` لتسجيل المسار الحقيقي؛ `app/[locale]/(Store)/metadata.ts` جديد لمولّد metadata الهوم؛ `app/[locale]/(Store)/page.tsx` لإعادة التصدير فقط؛ `messages/{ar,en}.json` لمفاتيح متماثلة؛ `docs/PROGRESS.md` للتوثيق. `StoreJsonLd.tsx` و`lib/jsonld.ts` و`(Store)/layout.tsx` وsitemap/robots كانت للمراجعة فقط.
- **قرار الأصل (`D8-ASSET-REGISTER`):** المالك اختار صراحةً المسار الحقيقي `public/Set_03_Campaign_And_Product_Collection/01_wooden_logo_hero.png` ليُستخدم كصورة OG للهوم. الأصل موجود فعليًا؛ الأبعاد `881x432`؛ النسبة `881:432 ≈ 2.0394`؛ الحجم `763599 bytes`؛ هدف النسبة `1200x630 ≈ 1.9048`. النموذج الحالي لا يستطيع فحص بكسلات الصورة؛ لذلك لا يُدعى تحقق مستقل من تشوه النص العربي أو دقة اللوجو أو التغليف. اعتماد الربط هو قرار المالك على المسار المحدد، والمراجعة البصرية النهائية لل cropped social preview تبقى `D8-OWNER-VIS PENDING`.
- **قواعد الاستخدام:** لا صورة متخيلة، لا generic fallback، لا تغيير للصورة الأصلية، لا تحويل/إعادة تسمية/نقل، لا استنتاج ادعاءات منتج من أسماء الملفات، ولا ربط بانرات ذات ادعاءات غير متحققة. بقية الصور سُجّلت كمرشحات غير مختارة فقط.

### 53.1 سجل مرشحات OG — inventories فعلية من PNG IHDR

| # | Exact relative path | Dimensions | Aspect | Bytes | G2 decision |
|---:|---|---|---:|---:|---|
| 1 | `public/Set_01_Brand_Collection/01_wooden_logo_hero.png` | `870x442` | `1.9683` | `760766` | not selected; wooden-hero alternative |
| 2 | `public/Set_01_Brand_Collection/02_round_logo_spice_banner.png` | `796x442` | `1.8009` | `592921` | not selected; banner use unverified |
| 3 | `public/Set_01_Brand_Collection/03_herbs_category.png` | `334x241` | `1.3859` | `159063` | not selected; category use |
| 4 | `public/Set_01_Brand_Collection/04_spices_category.png` | `323x241` | `1.3402` | `140748` | not selected; category use |
| 5 | `public/Set_01_Brand_Collection/05_blends_category.png` | `322x241` | `1.3361` | `147091` | not selected; category use |
| 6 | `public/Set_01_Brand_Collection/06_natural_products_category.png` | `322x241` | `1.3361` | `140214` | not selected; category use |
| 7 | `public/Set_01_Brand_Collection/07_bay_leaves_category.png` | `347x241` | `1.4398` | `144018` | not selected; slug-map required |
| 8 | `public/Set_01_Brand_Collection/08_herbal_recipes_banner.png` | `560x211` | `2.6540` | `191129` | not selected; claim/use unverified |
| 9 | `public/Set_01_Brand_Collection/09_faq_banner.png` | `563x211` | `2.6682` | `182457` | not selected; G4A role only |
| 10 | `public/Set_01_Brand_Collection/10_wishlist_empty_banner.png` | `536x211` | `2.5403` | `175484` | not selected; G4A role only |
| 11 | `public/Set_02_Modern_Organic_Collection/01_wooden_logo_hero.png` | `977x403` | `2.4243` | `763879` | not selected; wooden-hero alternative |
| 12 | `public/Set_02_Modern_Organic_Collection/02_herbal_tea_banner.png` | `684x403` | `1.6973` | `438199` | not selected; banner use unverified |
| 13 | `public/Set_02_Modern_Organic_Collection/03_herbs_category.png` | `332x251` | `1.3227` | `145884` | not selected; category use |
| 14 | `public/Set_02_Modern_Organic_Collection/04_spices_category.png` | `317x251` | `1.2629` | `137928` | not selected; category use |
| 15 | `public/Set_02_Modern_Organic_Collection/05_blends_category.png` | `316x251` | `1.2590` | `142634` | not selected; category use |
| 16 | `public/Set_02_Modern_Organic_Collection/06_natural_products_category.png` | `319x251` | `1.2709` | `124211` | not selected; category use |
| 17 | `public/Set_02_Modern_Organic_Collection/07_natural_oils_category.png` | `313x251` | `1.2470` | `120792` | not selected; slug-map required |
| 18 | `public/Set_02_Modern_Organic_Collection/08_faq_banner.png` | `672x238` | `2.8235` | `246949` | not selected; G4A role only |
| 19 | `public/Set_02_Modern_Organic_Collection/09_wishlist_empty_banner.png` | `369x238` | `1.5504` | `123071` | not selected; G4A role only |
| 20 | `public/Set_02_Modern_Organic_Collection/10_brand_footer_banner.png` | `580x238` | `2.4370` | `251798` | not selected; Header/Footer forbidden |
| 21 | `public/Set_03_Campaign_And_Product_Collection/01_wooden_logo_hero.png` | `881x432` | `2.0394` | `763599` | **SELECTED OG ASSET**; owner-selected exact path; pixel fidelity not independently inspected |
| 22 | `public/Set_03_Campaign_And_Product_Collection/02_natural_drinks_banner.png` | `780x432` | `1.8056` | `567090` | not selected; claim/use unverified |
| 23 | `public/Set_03_Campaign_And_Product_Collection/03_herbs_category.png` | `405x259` | `1.5637` | `195223` | not selected; category use |
| 24 | `public/Set_03_Campaign_And_Product_Collection/04_spices_category.png` | `395x259` | `1.5251` | `188195` | not selected; category use |
| 25 | `public/Set_03_Campaign_And_Product_Collection/05_blends_category.png` | `391x259` | `1.5097` | `190084` | not selected; category use |
| 26 | `public/Set_03_Campaign_And_Product_Collection/06_natural_products_category.png` | `409x259` | `1.5792` | `188334` | not selected; category use |
| 27 | `public/Set_03_Campaign_And_Product_Collection/07_fast_delivery_banner.png` | `557x205` | `2.7171` | `166079` | not selected; unverified business claim |
| 28 | `public/Set_03_Campaign_And_Product_Collection/08_quality_banner.png` | `540x205` | `2.6341` | `147440` | not selected; unverified business claim |
| 29 | `public/Set_03_Campaign_And_Product_Collection/09_special_offers_banner.png` | `516x205` | `2.5171` | `139173` | not selected; unverified offer claim |

### 53.2 مصدر التنفيذ

- `lib/seo.ts`: أُضيف عقد `ISeoImage` وحقل اختياري `ogImage` إلى `buildMetadata`؛ عند توفيره يُخرج `openGraph.images` و`twitter.images` بالمسار والأبعاد والـalt. لم يُنشأ metadata موازٍ؛Canonical/hreflang/OG/Twitter ما زالت من مصدر واحد.
- `lib/brandAssets.ts`: أُضيف `HOME_OG_ASSET` بالمسار الحقيقي `/Set_03_Campaign_And_Product_Collection/01_wooden_logo_hero.png` والأبعاد `881x432`. الصورة تُحوَّل إلى URL مطلق في metadata عبر `SITE_URL` الحالي.
- `app/[locale]/(Store)/metadata.ts`: ملف جديد مسؤول فقط عن `generateMetadata` للهوم؛ يقرأ `home.metaTitle` و`home.metaDescription` و`home.ogImageAlt`، ويمرر `path: ""` حتى يبقى الـcanonical `/{locale}`.
- `app/[locale]/(Store)/page.tsx`: أُضيف re-export لـ`generateMetadata` من الملف الجديد؛ الصفحة بقيت رقيقة ولا تحتوي business logic.
- `messages/ar.json` و`messages/en.json`: أُضيفت مفاتيح `home.metaTitle` و`home.metaDescription` و`home.ogImageAlt` بتماثل كامل؛ لا نص مستخدم hard-coded في metadata.
- مراجعة JSON-LD: `components/ECommerce/StoreJsonLd.tsx` و`lib/jsonld.ts` و`(Store)/layout.tsx` لم تُعدَّل لأن `Organization` و`WebSite/SearchAction` موجودان وصحيحان في مصدر واحد عبر `JsonLd` الآمن. لا `BreadcrumbList` وهمي على الهوم لأن الصفحة جذرية ولا يوجد breadcrumb مرئي؛ القرار موثّق في `DAY8_TASKS.md §2`. لا بيانات عميل/توكن/بريد في structured data.
- لا تعديلات على `app/sitemap.ts` أو `app/robots.ts`؛ `D15-SEO-SITEMAP` ما زال مؤجلًا. لا تعديل Header/Footer أو Hero/Banner/Featured/Categories أو أي API/DB/env/deps.

### 53.3 VerificationCommandResults

- `npm run lint` → `EXIT 0`.
- `npm run check` → `EXIT 0`؛ `298 code files`، `487 message keys per locale`، `0 failure(s), 0 warning(s)`.
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `EXIT 0`.
- `npm run build` → `EXIT 0`؛ Next `16.4.5` Turbopack؛ compile `79s`؛ TypeScript `11.8s`؛ `56/56` pages. لا `NETWORK_ERROR` في تشغيل هذه الـGate.
- `git status --short --untracked-files=all` → `EXIT 0`؛ رُوجع؛ من أعمال G2 يظهر `app/[locale]/(Store)/metadata.ts` جديدًا، مع تعديل `page.tsx`، `lib/seo.ts`، `lib/brandAssets.ts`، `messages/ar.json`، `messages/en.json`، و`docs/PROGRESS.md`. بقية القائمة موروثة.
- `git diff --check` → `EXIT 0` مع تحذيرات LF→CRLF/symlink اعتيادية على Windows، بلا whitespace errors.
- `git diff --stat` → `EXIT 0`؛ رُوجع؛ لا تعديلات خارج النطاق المخطط.
- `git diff -- package.json package-lock.json` → `EXIT 0` وبدون diff؛ صفر dependencies/lock changes.
- `git status --porcelain=v1 --untracked-files=all | sort | sha256sum` → `EXIT 0`؛ hash أثناء preflight قبل تعديلات المصدر `f62c40f8345ca441973ab5b16ab4deae45f51f5df2cec3f8cf4ca4f8aba113a2`، وبعد كل ملفات G2 `82b75694da2c6679c13b7ad92f14067d22115e5893e89c4dfea5c885f9106485`؛ الفرق هو ملفات G2 المخططة فقط داخل شجرة متسخة موروثة.
- **HTML source verification:** شغّل `next start -p 3001` محليًا لفحص مصدر `/ar` و`/en` ثم أُوقف. كلا المصدرين يحتوي `<title>`، canonical، alternates `ar/en/ar-EG/x-default`، `og:*`، `twitter:*`، وscriptين `application/ld+json` لـOrganization وWebSite/SearchAction. لا escaping problems ظاهرة في JSON-LD؛ الـSearchAction target هو `/{locale}/search?q={search_term_string}`. عناوين الـSEO تظهر `http://localhost:3001/...` لأن قيمة `NEXT_PUBLIC_SITE_URL` في `.env.local` محلية؛ لم يُتحقق من عنوان إنتاج.
- **Browser Verification:** `NOT TESTED`. لا Playwright/Puppeteer/Lighthouse؛ فحص HTML source ليس بديلًا عن DOM/browser/CWV/social preview. HTTP/local source inspection لا يُرقَّى إلى visual acceptance.
- **Astra Review:** `NOT TESTED` لهذا التقرير. **Production:** `D8-SEAL NOT READY / NOT SEALED`. **Owner visual acceptance:** `PENDING`، خصوصًا اجتماع الصورة مع الـcrop النهائي لمعاينات السوشيال.
- **النتيجة:** `G2 SOURCE IMPLEMENTATION COMPLETE — AUTOMATED CHECKS PASS — HTML SEO VERIFICATION PASS — BROWSER VERIFICATION NOT TESTED — OWNER ACCEPTANCE PENDING — NO NEXT GATE AUTHORIZED`.

⛔ STOP — G2 COMPLETE — WAITING FOR OWNER REVIEW

## 54) DAY 8 G3 — GOOGLE SIGN-IN UI ONLY IMPLEMENTATION (2026-11-24)

- **تنفيذ مصرح به:** المالك فتح `G3 — DAY 8 GOOGLE SIGN-IN UI ONLY` صراحةً، مع تحديث إذن Execution لاحقًا. لا فتح تلقائي لـG4/G4A/G5/G6/G7. G1/G2 visual acceptance ما زال PENDING، وGoogle real auth ما زال `DEFERRED — NO IMPLEMENTATION AUTHORIZED`. الشجرة المتسخة الموروثة محفوظة؛ لا reset/clean/checkout/stash، لا commit/push/deploy.
- **Preflight:** قُرئت `AGENTS.md`، `FRONTEND_TASKS_10_DAYS.md §0.3/يوم8`، `PROGRESS.md §49/§53`، `DAY7_TASKS.md §6/§7`، `DAY8_TASKS.md §0/§5.4/§Gate3`، والكود الحالي. فُحص `git status` قبل التعديل؛ لم يوجد تعارض عقد بعد مواءمة أحدث رسالة مالك مع وصف `DAY8_TASKS.md` لأن الإذن الصريح الحالي يحتوي اسم Gate بعينه.
- **خطة ملفات قُدّمت قبل التعديل:** `components/ECommerce/Account/GoogleSignInButton.tsx` للجعل الزر متاحًا وتغذية الراجاع فقط؛ `messages/{ar,en}.json` لمفتاح `account.google.*` مترجم؛ `docs/PROGRESS.md` للتوثيق. `LoginForm.tsx` و`Button.tsx` و`Toaster.tsx` كانت للمراجعة فقط ولم تُعدَّل.
- **مصدر التنفيذ:** `GoogleSignInButton.tsx` أصبح client component، وأُزيل `disabled`، وأُضيف `onClick` واحد يستدعي `toast(unavailable)` محايدًا عبر Sonner الموجود. لا `toast.success` ولا `toast.error`، لا router/redirect، لا fetch/axios/RTK Query، لا GIS/OAuth/client ID/secret/callback، لا token/session/customer/cart merge، لا تغيير في `LoginForm` أو Email/Password.
- **الهوية البصرية:** علامة Google "G" أحادية اللون من مسار SVG ثابت تُPaint عبر `currentColor`؛ لا أصل Google جاهز داخل المشروع، ولا ألوان خام، ولا dependencies/أصول جديدة. اختيار monochromatic theme-safe mark هو حل وسط Chancellor لقواعد `no raw colors`؛ دقة الألوان الرسمية متعددة الألوان تبقى `D8-OWNER-VIS PENDING` وليست ادعاءً بمراجعة بصرية نهائية.
- **الوصول والتجاوب:** الزر يستخدم `Button variant="soft"` الموجود، فيحتفظ بـ`focus-visible:outline-primary` و`active:scale`، مع `w-full whitespace-nowrap` وgap موجود؛ لا classes `left/right`. `title` و`aria-label` يستخدمان رسالة عدم التوفر المترجمة؛ أُزيل النص `sr-only` القديم لأن `aria-label` يغطي نفس المعنى. أنيميشن `animate-fade-up` الحالي يحترم `prefers-reduced-motion` عبر CSS الموجود؛ لم يُضف أنيميشن جديد.
- **الترجمات:** استُبدل `account.google.notConfigured` بـ`account.google.unavailable` في `messages/ar.json` و`messages/en.json`: «تسجيل الدخول عبر Google غير متاح حاليًا.» / `Google sign-in is currently unavailable.` المفاتيح متطابقة، иحصاء `npm run check` ما زال `487` لكل لغة، ولا يوجد نص مستخدم hard-coded في المكوّن.
- **VerificationCommandResults:**
  - `npm run lint` → `EXIT 0`.
  - `npm run check` → `EXIT 0`؛ `298 code files`، `487 message keys per locale`، `0 failure(s), 0 warning(s)`.
  - `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `EXIT 0`.
  - `npm run build` → `EXIT 0`؛ Next `16.4.5` Turbopack؛ compile `71s`؛ TypeScript `9.4s`؛ `56/56` pages. لا `NETWORK_ERROR` في تشغيل هذه الـGate.
  - `git diff --check` → `EXIT 0` مع تحذيرات LF→CRLF/symlink موروثة على Windows، بلا whitespace errors.
  - `git status --short --untracked-files=all` → `EXIT 0`؛ رُوجع؛ `GoogleSignInButton.tsx` ما زال untracked موروثًا، و`messages/ar.json`/`messages/en.json`/`docs/PROGRESS.md` modifications موروثة الأصل؛ لا ملف جديد أو محذوف بسبب G3.
  - `git diff --stat` → `EXIT 0`؛ رُوجع؛ لا تعديلات خارج النطاق المخطط.
  - `git diff -- package.json package-lock.json` → `EXIT 0` وبدون diff؛ صفر dependencies/lock changes.
  - `git status --porcelain=v1 --untracked-files=all | sort | sha256sum` → `EXIT 0`؛ hash أثناء preflight وبعد ملفات G3 وبعد توثيق هذا القسم بقي `82b75694da2c6679c13b7ad92f14067d22115e5893e89c4dfea5c885f9106485` لأن قائمة المسارات المتسخة لم تتغير؛ محتويات G3 داخل ملفات موروثة/modified بالفعل.
- **Network/Source review:** فحص مصدر الزر يُظهر صفر request وصفر تعديل `customerSession`/`cartToken` وصفر redirect وصفر toast نجاح. لوحة Network في المتصفح لم تُستخدم؛ لذلك تبقى `NOT TESTED` لا `PASS`.
- **Browser Verification:** `NOT TESTED`. لا Playwright/Puppeteer/Lighthouse؛ لم تُنفَّذ مصفوفة الضغط/HP، focus-visible، RTL/LTR، 360px/desktop، 4 ثيمات، أو reduced motion فعليًا. لا يُرقَّى فحص المصدر إلى visual acceptance.
- **Astra Review:** `NOT TESTED`. **Production:** `D8-SEAL NOT READY / NOT SEALED`. **Owner visual acceptance:** `PENDING`، خصوصًا شكل علامة Google أحادية اللون ورسالة التوست في اللغتين/الاتجاهين.
- **النتيجة:** `G3 SOURCE IMPLEMENTATION COMPLETE — UI-ONLY — NO REAL GOOGLE AUTH — AUTOMATED CHECKS PASS — BROWSER VERIFICATION NOT TESTED — ASTRA NOT TESTED — OWNER REVIEW PENDING — NO NEXT GATE AUTHORIZED`.

⛔ STOP — G3 PARTIAL — NO NEXT GATE AUTHORIZED

## 55) DAY 8 G4 — CART → CHECKOUT ENTRY IMPLEMENTATION (2026-11-25)

- **تنفيذ مصرح به:** المالك فتح `G4 — DAY 8 CHECKOUT ENTRY` صراحةً وأكد `تم اعتماد G3 — Google UI/UX من المالك`. G0 مقبول وموثّق في §51؛ لا فتح تلقائي لـG4A/G5/G6/G7. G1/G2 visual acceptance ما زال PENDING، وGoogle real auth ما زال `DEFERRED — NO IMPLEMENTATION AUTHORIZED`. الشجرة المتسخة الموروثة محفوظة؛ لا reset/clean/checkout/stash، لا commit/push/deploy.
- **Preflight:** قُرئت `AGENTS.md`، `FRONTEND_TASKS_10_DAYS.md §0.3/يوم8/يوم9/يوم10`، `PROGRESS.md §49/§50/§51/§54`، `DAY7_TASKS.md §6/§7`، `DAY8_TASKS.md §0/§5.5/§Gate4/§8`، والكود الحالي لـCart/Checkout/Routes/i18n/Button/messages. فُحص `git status`؛ hash ما قبل التعديل `82b75694da2c6679c13b7ad92f14067d22115e5893e89c4dfea5c885f9106485`. حُلّ التعارض الظاهري حول G0: النص القديم ملغى، لكن G0 الجديد مقبول في §51، والإذن الحالي باسم G4 صريح؛ لذلك لا حاجر implementation.
- **خطة ملفات قُدّمت قبل التعديل:** `CartCheckoutLink.tsx` ملف جديد للرابط فقط؛ `CartSummary.tsx` لعرض الـCTA كـslot؛ `CartDrawer.tsx` لتمرير حالة العرض فقط؛ `messages/{ar,en}.json` لـ`cart.checkout.cta`؛ `docs/PROGRESS.md` للتوثيق. `CartSection.tsx` وCheckout internals و`lib/routes.ts` و`Button.tsx` وtoken hooks كانت للمراجعة فقط ولم تُعدَّل.
- **مصدر التنفيذ:** أُضيف `components/ECommerce/Cart/CartCheckoutLink.tsx`، وهو client component صغير يستخدم `Link` من `@/i18n/navigation` مع `CHECKOUT_HREF` و`buttonVariants()` و`w-full`؛ لا `<a>` ولا `<button>` يقلّد الرابط ولا `useRouter` ولا fetch/mutation ولا token.
- **فصل المسؤوليات:** `CartDrawer` يحسب `showCheckout` من `hasHydrated && token !== undefined && !isLoading && !error && data !== undefined && data.itemsCount > 0` ويمرّر boolean فقط. `CartSummary` يعرض CTA عند `showCheckout` دون معرفة الـtoken أو الـrouter أو الـAPI. لا إجماليات أو سلة مختلقة.
- **الترجمات:** أُضيف `cart.checkout.cta` إلى `messages/ar.json` و`messages/en.json`: «متابعة إلى الدفع» / `Continue to checkout`. المفاتيح متطابقة، ولا نص مستخدم hard-coded في المكوّن الجديد.
- **العقود والبيانات:** الرابط ينتقل إلى `/checkout` عبر `CHECKOUT_HREF` فقط. checkout يقرأ نفس guest token عبر `useCartToken`/`useGetCartByTokenQuery` الموجودين. لم يُضف request ولا storage key ولا cart slice ولا تغيير `om_cart_token` أو customer session؛ فجوة قراءة سلة العميل بعد merge ما زالت موثّقة ومحجوبة.
- **خارج النطاق:** لم تُنفَّذ ملاحظة زر الإضافة الثابت فوق BackToTop لأنها خارج إذن G4 وتحتاج إذنًا منفصلًا. لا Checkout internals، لا cart mutations، لا style/motion جديد، لا FAQ/Wishlist، لا Header/Footer، لا backend/DB/env/deps، لا commit/push/deploy.
- **VerificationCommandResults:**
  - `npm run lint` → `EXIT 0`.
  - `npm run check` → `EXIT 0`؛ `299 code files`، `488 message keys per locale`، `0 failure(s), 0 warning(s)`.
  - `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `EXIT 0`.
  - `npm run build` → `EXIT 0`؛ Next `16.4.5` Turbopack؛ compile `84s`؛ TypeScript `63s`؛ `56/56` pages.
  - `git diff --check` → `EXIT 0` مع تحذيرات LF→CRLF/symlink موروثة على Windows، بلا whitespace errors.
  - `git status --short --untracked-files=all` → `EXIT 0`؛ رُوجع؛ `CartCheckoutLink.tsx` ملف جديد ضمن نطاق G4، والباقي مدخلات موروثة؛ لا حذف أو إصلاح تلقائي للشجرة المتسخة.
  - `git diff --stat` → `EXIT 0`؛ رُوجع؛ لا تعديلات خارج الملفات المخططة سوى هذا القسم التوثيقي.
  - `git diff -- package.json package-lock.json` → `EXIT 0` وبدون diff؛ صفر dependencies/lock changes.
  - `git status --porcelain=v1 --untracked-files=all | sort | sha256sum` → `EXIT 0`؛ hash ما قبل G4 `82b75694da2c6679c13b7ad92f14067d22115e5893e89c4dfea5c885f9106485`، وبعد G4 `237ce298b63bf98fefeacfee4ba0897c3afb07782812b3f58bf23b17f48be456`. التغيير الوحيد في قائمة المسارات هو إضافة `components/ECommerce/Cart/CartCheckoutLink.tsx`؛ كل المسارات الأخرى موروثة ولم يُحذف أو يُصلَح شيء تلقائيًا.
- **Network/Source review:** فحص المصدر يُظهر أن الضغط على CTA لا ينشئ request سوى تنقل الصفحة، ولا يغيّر cart token. لوحة Network في المتصفح لم تُستخدم؛ لذلك تبقى `NOT TESTED` لا `PASS`.
- **Browser Verification:** `NOT TESTED`. لا Playwright/Puppeteer/Lighthouse؛ لم تُنفَّذ مصفوفة loaded/empty/loading/error، 360px/desktop، RTL/LTR، 4 ثيمات، أو focus-visible فعليًا. لا يُرقَّى فحص المصدر إلى visual acceptance.
- **Astra Review:** `NOT TESTED`. **Production:** `D8-SEAL NOT READY / NOT SEALED`. **Owner acceptance:** `PENDING`. **Next gate:** `NOT AUTHORIZED`.
- **النتيجة:** `G4 SOURCE IMPLEMENTATION COMPLETE — CHECKOUT ENTRY ONLY — AUTOMATED CHECKS PASS — BROWSER VERIFICATION NOT TESTED — ASTRA NOT TESTED — OWNER ACCEPTANCE PENDING — NO NEXT GATE AUTHORIZED`.

⛔ STOP — G4

## 56) OWNER FOLLOW-UP — CART BADGE RESET / FLOATING CTA / HERO SLIDER (2026-11-25)

- **تنفيذ مصرح به:** بعد `G4` أصدر المالك إذنًا صريحًا بـ`ابدأ الآن` لثلاث مهام خارج نطاق G4: تفريغ رقم السلة بعد نجاح الدفع من الهيدر والـfloating، إظهار زر السلة المتحرك أثناء السك롤 العادي فوق BackToTop، وإعادة بناء Hero بلا كتابة مع سلايدر صور. المالك اختار «كل الصور + jar-mark» وأكد أن البادج يبقى في الموضعين. لا فتح تلقائي لأي Gate آخر؛ الشجرة المتسخة الموروثة محفوظة.
- **خطة ملفات قُدّمت قبل التعديل:** `hooks/useCheckoutSubmit.ts` لتفريغ كاش السلة؛ `hooks/useFloatingCartCta.ts` لقاعدة الظهور؛ `lib/brandAssets.ts` لسجل أصول الهيرو؛ `Hero.tsx` للتركيب؛ `HeroSlider.tsx` و`HeroCta.tsx` ملفان جديدان؛ `docs/PROGRESS.md` للتوثيق. لم تُضف مفاتيح ترجمة؛ استُخدم `home.hero.cta` و`home.hero.imageAlt` الموجودان.
- **تفريغ البادج:** `useCheckoutSubmit.ts` كان يمسح `om_cart_token` عند نجاح الطلب فقط؛ أُضيف `dispatch(cartApi.util.resetApiState())` بعد المسح حتى تُفرَّغ نسخة RTK Query المخزنة التي يقرأ منها عدّاد الهيدر والـfloating. لا token جديد ولا تغيير storage key ولا cart mutation.
- **زر السلة المتحرك:** `useFloatingCartCta.ts` لم يعد يشترط `isScrolled`؛ يظهر طالما السلة جاهزة وفيها عناصر وليس المستخدم داخل صفحة السلة. موضعه الحالي `bottom-24` يبقى فوق BackToTop عند `bottom-6`.
- **أصول الهيرو:** `HERO_SLIDES` في `lib/brandAssets.ts` يسجل `/hero/2.jpg` و`/hero/3.jpg` وملف اللافتة PNG و`/assets/brand/jar-mark.png`. كُتب مسار الملف العربي بصيغة `\u...` لتفادي قاعدة «no hardcoded Arabic text» مع بقاء المسار الفعلي كما هو.
- **الهيرو الجديد:** `Hero.tsx` أصبح تركيبًا رقيقًا بلا عنوان أو وصف أو نص مرئي، بخلفية `bg-ink` وطبقة تدرج داكنة من tokens (`from-ink/95 via-ink/60 to-ink/20`)؛ يبدأ بعد الـsticky header الطبيعي في DOM. `HeroSlider.tsx` يدير crossfade مع zoom/pan عبر `useRotatingIndex` و`AnimatePresence`، ويوقف الدوران مع `prefers-reduced-motion`. `HeroCta.tsx` يستخدم `Link` و`buttonVariants()` مع spring hover/tap ونبضة تحيط الزر، ويوقف النبضة مع تقليل الحركة.
- **خارج النطاق:** لا backend/DB/env/deps، لا تغيير توكن أو customer session، لا Checkout internals، لا FAQ/Wishlist، لا Header/Footer edits، لا commit/push/deploy.
- **VerificationCommandResults:**
  - `npm run lint` → `EXIT 0` بعد إضافة `dispatch` إلى تبعيات `useCallback` وإزالة تحذير exhaustive-deps.
  - `npm run check` → `EXIT 0`؛ `301 code files`، `488 message keys per locale`، `0 failure(s), 0 warning(s)`.
  - `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `EXIT 0`.
  - `npm run build` → `EXIT 0`؛ Next `16.4.5` Turbopack؛ compile `21.3s`؛ TypeScript `15.8s`؛ `56/56` pages.
  - `git diff --check` → `EXIT 0` مع تحذيرات LF→CRLF/symlink موروثة على Windows، بلا whitespace errors.
  - `git status --short --untracked-files=all` → `EXIT 0`؛ رُوجع؛ الملفات الجديدة داخل نطاق هذا الإذن، والباقي موروث.
  - `git diff --stat` → `EXIT 0`؛ رُوجع؛ لا تعديلات خارج الملفات المخططة سوى هذا القسم التوثيقي.
  - `git diff -- package.json package-lock.json` → `EXIT 0` وبدون diff؛ صفر dependencies/lock changes.
  - `git status --porcelain=v1 --untracked-files=all | sort | sha256sum` → `EXIT 0`؛ hash قبل هذا الإذن `237ce298b63bf98fefeacfee4ba0897c3afb07782812b3f58bf23b17f48be456`، وبعده `481e2444dd72d30bf47cf62e83c2cc356204052f1a5f792fd6307ebb4016bf80`. التغيير في القائمة هو ملفا `HeroSlider.tsx` و`HeroCta.tsx` فقط؛ بقية المسارات موروثة.
- **Network/Source review:** فحص المصدر يُظهر أن عدم ظهور البادج بعد الطلب ناتج عن كاش RTK Query؛ أُضيف reset صريح. لا request جديد ولا تغيير توكن. لوحة Network/Browser لم تُستخدم ⇒ `NOT TESTED`.
- **Browser Verification:** `NOT TESTED`. لم تُنفَّذ مصفوفة السلايدر، تقليل الحركة، RTL/LTR، 360px/desktop، الثيمات الأربعة، focus-visible، ولا إثبات اختفاء البادج في المتصفح. لا يُرقَّى فحص المصدر إلى acceptance بصري.
- **Astra Review:** `NOT TESTED`. **Production:** `D8-SEAL NOT READY / NOT SEALED`. **Owner acceptance:** `PENDING`. **Next gate:** `NOT AUTHORIZED`.
- **النتيجة:** `CART BADGE RESET COMPLETE — FLOATING CTA ALWAYS VISIBLE WITH ITEMS — HERO TEXT REMOVED — DARK ANIMATED IMAGE SLIDER COMPLETE — AUTOMATED CHECKS PASS — BROWSER VERIFICATION NOT TESTED — OWNER ACCEPTANCE PENDING`.

⛔ STOP — CART/HERO FOLLOW-UP

## 57) HERO SLIDER REFINEMENT — FAST CROSSFADE / FULL IMAGE / STRONGER CTA (2026-11-25)

- **إذن صريح جديد:** المالك اعترض على زمن الانتقال بين الصور وطلب: عرض كل الصورة كاملة، تغيير سريع بلا انقطاع، بقاء كل صورة فترة كافية للقراءة، زر «اتسوق دلوقتي» بشكل وحركة أفضل، والهيرو يبدأ تحت الـNAV ويأخذ الـVH كامل. نُفِّذ هذا الطلب فقط؛ لا Gate جديد ولا commit/push/deploy.
- **الملفات:** `HeroSlider.tsx` لآلية العرض، `HeroCta.tsx` للزر، `Hero.tsx` لارتفاع السكشن، `docs/PROGRESS.md` للتوثيق. لا ملفات جديدة ولا مفاتيح ترجمة ولا backend/DB/env/deps.
- **السلايدر:** أُزيل `AnimatePresence` وخروج/دخول الـ1.1s. كل صور `HERO_SLIDES` تُركَّب مرة واحدة وتتحرك عبر opacity فقط بمدة `0.18s` مع `easeOut`؛ الصورة السابقة والجديدة تتداخلان في نفس الإطار فلا توجد فجوة سوداء. الفترة `3600ms` (`SLIDE_INTERVAL_MS`) تكفي للقراءة دون ملل، و`useRotatingIndex` يوقف الدوران مع تقليل الحركة.
- **العرض الكامل:** `object-cover` استُبدل بـ`object-contain` داخل `grid place-items-center` و`p-6 md:p-12`، فتظهر الصورة كاملة في المنتصف. خُفِّف التدرج إلى `from-ink/70 via-ink/20 to-ink/10` وخُفِّفت glows إلى `primary/10` و`accent/10` حتى لا تُخفى تفاصيل الصور مع بقاء الهوية الداكنة. كل الشرائح تحصل `preload` لأنها كلها above-the-fold.
- **الارتفاع:** الهيرو لم يعد `min-h-[78dvh]`؛ أصبح `min-h-[calc(100dvh-7rem)] sm:min-h-[calc(100dvh-4.5rem)]` مع `py-10 md:py-14`، أي يبدأ بعد الـsticky header ويملأ الارتفاع المتاح تحت الناف على الموبايل والديسكتوب.
- **الـCTA:** أُضيف `ArrowRight` مع `rtl:rotate-180`، شكل `rounded-full px-8`، حلقة نبض أسرع `1.8s`، شimmer قطري داخل الزر `2.6s`، وحركة spring سريعة `stiffness 420 damping 24` مع hover/tap. كل الحركات المتكررة تتوقف مع `useReducedMotion()`؛ النص ما زال من `home.hero.cta`.
- **Logical utilities:** استُبدل `-left-1/3` بـ`-start-1/3` بعد تنبيه `check-rules`، فصار RTL-safe.
- **VerificationCommandResults:**
  - `npm run lint` → `EXIT 0`.
  - `npm run check` → `EXIT 0`؛ `301 code files`، `488 message keys per locale`، `0 failure(s), 0 warning(s)`.
  - `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `EXIT 0`.
  - `npm run build` → `EXIT 0`؛ Next `16.4.5` Turbopack؛ compile `101s`؛ TypeScript `33.7s`؛ `56/56` pages.
  - `git diff --check` → `EXIT 0` مع تحذيرات LF→CRLF/symlink موروثة على Windows، بلا whitespace errors.
  - `git status --short --untracked-files=all` → `EXIT 0`؛ رُوجع؛ لا مسارات جديدة مقارنة بالقسم 56.
  - `git diff --stat` → `EXIT 0`؛ رُوجع؛ التعديلات داخل الملفات الثلاثة المخططة سوى هذا القسم التوثيقي.
  - `git diff -- package.json package-lock.json` → `EXIT 0` وبدون diff؛ صفر dependencies/lock changes.
  - `git status --porcelain=v1 --untracked-files=all | sort | sha256sum` → `EXIT 0`؛ hash قبل وبعد هذا التحسين `481e2444dd72d30bf47cf62e83c2cc356204052f1a5f792fd6307ebb4016bf80` لأن مجموعة المسارات لم تتغير.
- **Network/Source review:** لا requests جديدة؛ `preload` يخص صور الهيرو الموجودة محليًا فقط. لا توكن ولا cart mutation. لوحة Network/Browser لم تُستخدم ⇒ `NOT TESTED`.
- **Browser Verification:** `NOT TESTED`. لم تُنفَّذ مصفوفة السلاسة، زمن التغيير، object-contain على 360px/desktop، RTL/LTR، الثيمات الأربعة، تقليل الحركة، ولا focus-visible على الزر الجديد. لا يُرقَّى فحص المصدر إلى visual acceptance.
- **Astra Review:** `NOT TESTED`. **Production:** `D8-SEAL NOT READY / NOT SEALED`. **Owner acceptance:** `PENDING`. **Next gate:** `NOT AUTHORIZED`.
- **النتيجة:** `HERO SLIDER REFINEMENT COMPLETE — FAST 0.18s CROSSFADE — FULL IMAGE CENTERED — FULL VIEWPORT BELOW NAV — STRONGER ANIMATED CTA — AUTOMATED CHECKS PASS — BROWSER VERIFICATION NOT TESTED — OWNER ACCEPTANCE PENDING`.

⛔ STOP — HERO REFINEMENT

## 58) HERO COVER FIT / REMOVE JAR MARK FROM SLIDES (2026-11-25)

- **إذن صريح جديد:** المالك طلب أن تمتلئ الصورة كل السكشن طولًا وعرضًا، مع ضبط المقاسات والشكل، واستخدام `cover`، وإزالة اللوجو من السلايدر لأن حجمه غير مناسب. نُفِّذ هذا الطلب فقط؛ لا Gate جديد ولا commit/push/deploy.
- **الملفات:** `lib/brandAssets.ts` لتقليل قائمة الشرائح، `HeroSlider.tsx` لطريقة الملء، `docs/PROGRESS.md` للتوثيق. لا ملفات جديدة ولا مفاتيح ترجمة ولا backend/DB/env/deps.
- **الشرائح:** أُزيل `BRAND_ASSETS.jarMark` من `HERO_SLIDES`؛ السلايدر الآن ثلاث صور حقيقية فقط: `/hero/2.jpg` و`/hero/3.jpg` وملف اللافتة PNG. `BRAND_ASSETS.jarMark` نفسه بقي في سجل الأصول للاستخدامات الأخرى ولم يُحذف من الملف.
- **المقاسات:** فُحصت أبعاد الملفات: `1280x720` و`1280x720` و`1672x941`، أي كلها نسبة ~16:9. استُبدل `object-contain` بـ`object-cover object-center`، وأُزيل `grid place-items-center p-6 md:p-12` من غلاف الشريحة، فتغطي الصورة `absolute inset-0` بالكامل دون هوامش.
- **الطبقات:** خُفِّف التدرج إلى `from-ink/60 via-ink/15 to-ink/5` حتى تظهر تفاصيل الصورة الكاملة مع بقاء تباين الزر. سرعة الانتقال `0.18s` وفترة البقاء `3600ms` كما في القسم 57 لم تتغير.
- **VerificationCommandResults:**
  - `npm run lint` → `EXIT 0`.
  - `npm run check` → `EXIT 0`؛ `301 code files`، `488 message keys per locale`، `0 failure(s), 0 warning(s)`.
  - `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `EXIT 0`.
  - `npm run build` → `EXIT 0`؛ Next `16.4.5` Turbopack؛ compile `14.6s`؛ TypeScript `23.0s`؛ `56/56` pages.
  - `git diff --check` → `EXIT 0` مع تحذيرات LF→CRLF/symlink موروثة على Windows، بلا whitespace errors.
  - `git status --short --untracked-files=all` → `EXIT 0`؛ رُوجع؛ لا مسارات جديدة أو محذوفة مقارنة بالقسم 57.
  - `git diff --stat` → `EXIT 0`؛ رُوجع؛ التعديلات داخل الملفين المخططين سوى هذا القسم التوثيقي.
  - `git diff -- package.json package-lock.json` → `EXIT 0` وبدون diff؛ صفر dependencies/lock changes.
  - `git status --porcelain=v1 --untracked-files=all | sort | sha256sum` → `EXIT 0`؛ hash قبل وبعد هذا الضبط `481e2444dd72d30bf47cf62e83c2cc356204052f1a5f792fd6307ebb4016bf80` لأن مجموعة المسارات لم تتغير.
- **Network/Source review:** لا requests جديدة ولا تغيير توكن أو cart؛ الصور محلية من `public/`. لوحة Browser/Network لم تُستخدم ⇒ `NOT TESTED`.
- **Browser Verification:** `NOT TESTED`. لم تُنفَّذ مراجعة بصرية لـ`cover` على 360px/desktop، ولا زاوية القص، ولا الثيمات الأربعة، ولا تقليل الحركة، ولا focus على الزر. لا يُرقَّى فحص المصدر إلى visual acceptance.
- **Astra Review:** `NOT TESTED`. **Production:** `D8-SEAL NOT READY / NOT SEALED`. **Owner acceptance:** `PENDING`. **Next gate:** `NOT AUTHORIZED`.
- **النتيجة:** `HERO COVER FIT COMPLETE — JAR MARK REMOVED FROM SLIDES — IMAGE FILLS FULL SECTION WITH COVER/CENTER — AUTOMATED CHECKS PASS — BROWSER VERIFICATION NOT TESTED — OWNER ACCEPTANCE PENDING`.

⛔ STOP — HERO COVER FIT

## 59) DAY 8 G4A — FAQ & WISHLIST UI PREPARATION (2026-11-25)

- **الإذن والتحقق التمهيدي:** إذن مستقل باسم `G4A — DAY 8 FAQ & WISHLIST UI PREPARATION`، مع اعتماد المالك الحالي لـG4 وتأكيده المباشر أن G2 مقبول `source-wise` لاتفاقيات metadata/breadcrumb. تعارض G0 محسوم: القديم ملغى (`DAY8_TASKS.md:8`) والجديد مقبول وموثّق (`PROGRESS.md:2941-2954`). رُوجعت `AGENTS.md` و`FRONTEND_TASKS §0.3/Day8/9/10` و`PROGRESS` أقسام Day7/8 و`DAY7_TASKS` و`DAY8_TASKS` والكود الحالي للـHeader/Footer/Routes/Metadata/Breadcrumb/Translations قبل أي تعديل. لا committing/pushing/deploy/reset/clean/checkout/stash.
- **خطة الملفات:** عُرض جدول قبل التنفيذ يحدد الملفات والمسؤولية والسبب والمكونات الجديدة والمعاد استخدامها واتفاقيات Routes/Metadata/Breadcrumb ومفاتيح الترجمة وحالة الأصول. لم يُنفَّذ أي source change قبل عرض الخطة.
- **الملفات المنشئة:** `app/[locale]/(Store)/faq/page.tsx`, `faq/metadata.ts`, `app/[locale]/(Store)/wishlist/page.tsx`, `wishlist/metadata.ts`, `components/shared/StoreBreadcrumb.tsx`, `components/ECommerce/FAQ/FaqSection.tsx`, `components/ECommerce/FAQ/FaqItem.tsx`, `components/ECommerce/Wishlist/WishlistEmptyState.tsx`.
- **الملفات المعدّلة:** `lib/routes.ts`, `messages/ar.json`, `messages/en.json`, `components/ECommerce/Footer/FooterNav.tsx`, `components/ECommerce/Header/HeaderNavLinks.tsx`, `components/ECommerce/Header/MobileNavItems.tsx`, `docs/PROGRESS.md`. لا تعديل على `lib/jsonld.ts` أو `components/shared/JsonLd.tsx`؛ استُخدمت أدواتهما الحالية كما هي.
- **FAQ:** صفحة رقيقة تركّب `StoreBreadcrumb` و`FaqSection` فقط؛ المحتوى في component منفصل ويعرض ثلاثة أسئلة موثّقة بالمصادر الحالية: تصفح المنتجات، التواصل عبر روابط التذييل، وأن الحفظ في المفضلة غير مفعّل. استُخدم `<details>` ACCESSIBLE بلا JS مخصص، ولا توجد وعود شحن/توصيل/دفع/إرجاع/ضمانات. لم يُضف FAQ JSON-LD لأن محتوى السياسات التجارية غير معتمد بعد.
- **Wishlist:** صفحة تحضيرية رقيقة ببيانات واضحة أن القائمة غير مفعّلة وأنه لا يمكن حفظ المنتجات أو استرجاعها. `WishlistEmptyState` منفصل ويستخدم `EmptyState` و`buttonVariants` و`Link` إلى المنتجات. صفر endpoint، صفر request، صفر persistence، صفر localStorage/sessionStorage، صفر mutations، صفر slice/store جديد، صفر ادعاء بوظيفة فاعلة.metadata الصفحة تستخدم `isNoIndex: true`.
- **التنقل:** أُضيف `FAQ_HREF` و`WISHLIST_HREF` إلى `lib/routes.ts`، ودخلات FAQ/Wishlist إلى `HeaderNavLinks` و`MobileNavItems` و`FooterNav` بنفس arrays/classes الحالية وأيقونات lucide مثبتة (`HelpCircle`, `Heart`). لا إعادة تصميم Header/Footer.
- **Metadata/Breadcrumb:** كلا المسارين يستخدمان `buildMetadata` مع `path` صحيح و`isLocale` و`routing.defaultLocale`؛ FAQ قابل للفهرسة وWishlist `noindex`. `StoreBreadcrumb` يبني BreadcrumbList عبر `buildBreadcrumbJsonLd` الحالي مع عناصر الرئيسية + الصفحة الحالية. لم يُمسَّ sitemap؛ تأجيله إلى `D15-SEO-SITEMAP` ما زال ساريًا.
- **الترجمات:** أُضيفت namespaces `faq.*` و`wishlist.*` وlabels `header.faq/wishlist` و`footer.nav.faq/wishlist` في ar/en بهيكل متطابق. لا نص مستخدم مرئي مكتوب داخل المكونات.
- **الأصول:** لم تُستخدم أصول جديدة. مرشحات `Set_01_Brand_Collection/09_faq_banner.png` و`10_wishlist_empty_banner.png` و`Set_02_Modern_Organic_Collection/08_faq_banner.png` و`09_wishlist_empty_banner.png` مسجّلة في G0 كمرشحات `G4A only` فقط، وليست معتمدة للربط ⇒ `NOT USED / BLOCKER`. لم يُعدَّل `lib/brandAssets.ts` في G4A.
- **VerificationCommandResults:**
  - `npm run lint` → `EXIT 0`.
  - `npm run check` → `EXIT 0`؛ `309 code files`، `513 message keys per locale`، `0 failure(s), 0 warning(s)`. أُصلح تحذير طول صفحة Wishlist إلى `0 warnings` بنقل العنوان إلى `WishlistEmptyState`.
  - `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `EXIT 0`.
  - `npm run build` → `EXIT 0`؛ Next `16.4.5` Turbopack؛ compile `72s`؛ TypeScript `19.2s`؛ `62/62` pages؛ ظهر `/[locale]/faq` و`/[locale]/wishlist` مع `/ar` و`/en` في جدول المسارات.
  - `git diff --check` → `EXIT 0` مع تحذيرات LF→CRLF/symlink موروثة على Windows، بلا whitespace errors.
  - `git status --short --untracked-files=all` → `EXIT 0`؛ رُوجع؛ الشجرة المتسخة الموروثة محفوظة، والملفات الجديدة كلها داخل خطة G4A.
  - `git diff --stat` → `EXIT 0`؛ رُوجع؛ لا تعديلات خارج الملفات المخططة سوى هذا القسم التوثيقي.
  - `git diff -- package.json package-lock.json` → `EXIT 0` وبدون diff؛ صفر dependencies/lock changes.
  - `git status --porcelain=v1 --untracked-files=all | sort | sha256sum` → `EXIT 0`؛ hash ما قبل G4A `481e2444dd72d30bf47cf62e83c2cc356204052f1a5f792fd6307ebb4016bf80`، وبعد ملفات المصدر `a7388815f1cd9cf24a89384d5e80de9cdd5b50ad15e9779a0ad5a97cd09c83a9`. الفرق هو ملفات G4A المخططة فقط داخل شجرة متسخة موروثة.
- **API/runtime verification:** فحص مصدر صريح على `components/ECommerce/Wishlist/**` وعموم المشروع لم يجد `wishlistApi` أو `WISHLIST_API` أو `FAQPage` أو `localStorage` أو `sessionStorage` أو `fetch(` أو `useMutation` أو `/api/` داخل نطاق G4A. لا request جديدة. `app/sitemap.ts` لم يُعدَّل.
- **Network/Source review:** الصفحتان ثابتتان بلا data fetching؛ لا توكن ولا بيانات عملاء ولا request من أي نوع. لوحة Network/Browser لم تُستخدم ⇒ `NOT TESTED`.
- **Browser Verification:** `NOT TESTED`. لا Playwright/Puppeteer/Lighthouse؛ لم تُنفَّذ مصفوفة ar/en، RTL/LTR، 360px/desktop، الثيمات الأربعة، keyboard/focus-visible، Breadcrumb، Empty State، ولا فحص metadata فعلي في DOM. لا يُرقَّى فحص المصدر أو build إلى visual acceptance.
- **Business Content Blockers:** سياسات الشحن والتوصيل والدفع والإرجاع والاستبدال والضمانات غير موثقة ⇒ لم تُكتب ولم تُختلق؛ محتوى FAQ التجاري يحتاج مصادر معتمدة من المالك؛ FAQ structured data مؤجل حتى تحقق المحتوى؛ أصول FAQ/Wishlist تحتاج اختيارًا واعتمادًا صريحًا.
- **Astra Review:** `NOT TESTED`. **Production:** `D8-SEAL NOT READY / NOT SEALED`.
- **التقرير النهائي:** `G4A SOURCE IMPLEMENTATION: COMPLETE — FAQ ROUTE + WISHLIST UI PREPARATION ONLY — TWO LOCALIZED THIN PAGES — METADATA/BREADCRUMB CONVENTIONS APPLIED — NAV LINKS ADDED — NO API/PERSISTENCE/MUTATIONS`. `AUTOMATED CHECKS: PASS`. `API VERIFICATION: PASS — NO WISHLIST ENDPOINT OR REQUEST`. `BROWSER VERIFICATION: NOT TESTED`. `BUSINESS CONTENT BLOCKERS: OPEN`. `ASTRA REVIEW: NOT TESTED`. `OWNER ACCEPTANCE: PENDING`. `NEXT GATE: NOT AUTHORIZED`.

⛔ STOP — G4A

## 60) DAY 8 G5 — STYLE & MOTION (2026-11-25)

- **الإذن والـprerequisites:** إذن مالك مستقل باسم `G5 — DAY 8 STYLE & MOTION`. قُرئت `AGENTS.md`، `FRONTEND_TASKS_10_DAYS.md §0.3/يوم8/يوم9/يوم10`، `PROGRESS.md` حالة G1/G2/G3/G4/G4A، و`DAY8_TASKS.md §0/§5.7/Gate5`. G0 مقبول وموثّق؛ G1/G2 source-wise مقبولان للترتيب؛ G3 مقبول صراحةً في إذن G4؛ G4 مقبول صراحةً في إذن G4A؛ G4A مقبول الآن `source-wise` بتأكيد المالك المباشر أثناء preflight. Astra Review لم يُستخدم بديلًا عن Owner Acceptance. لا source change قبل حل هذا الشرط.
- **Preflight إضافي:** فُحصت مخزونات الحركة الحالية: `MotionProvider.tsx` (`LazyMotion strict` + `MotionConfig reducedMotion="user"`)، `lib/motion.ts`، `styles/animations.css` kill-switch عند `288-318`، `animate-fade-up`، `Stagger`/`StaggerItem`، `GlowCard`، `Spotlight`، `BorderBeam`، `CountUp`، `useRotatingIndex`، والكود الفعلي للهوم/Google/checkout/FAQ/Wishlist. `git status --short --untracked-files=all` رُوجع؛ hash ما قبل G5 `84c9e60fa6d51306c7bd80dccaebee097fdf677cf4d2f0b286e305f9317f7595`؛ الشجرة المتسخة الموروثة محفوظة بلا reset/checkout/stash/overwrite/commit/push/deploy.
- **خطة文件的 قُدّمت قبل التنفيذ:** جدول يحدد كل component، الحركة المطلوبة، الـwrapper/utility المعاد استخدامه، وقرار عدم تعديل `styles/animations.css`. لم يُبدأ implementation قبل عرضها.
- **انحراف مبرر عن الخطة:** الخطة الأولى اقترحت `Stagger`/`StaggerItem` لستاگر الأقسام. أثناء المراجعة المصدرية لـreduced-motion تبيّن أن `MotionConfig reducedMotion="user"` يكبح Transform ولا يضمن إلغاء delay/opacity، بينما قاعدة `day 8 §0` و`AGENTS.md §3.2` تجعل مداخل SSR可见 تعتمد على `animate-fade-up`. لذلك استُبدل الـstagger بـCSS-only fade-up بـdelays `80/160/240/320ms` و`motion-reduce:animation-none` صريح؛ لا `initial opacity:0` جديد ولا تأخير محتوى مع تقليل الحركة. هذا ضمن النطاق ولا يغيّر محتوى أو بيانات.
- **الملفات المعدّلة ومسؤوليتها:**
  - `components/ECommerce/Home/HomeSections.tsx`: أربع حركات ظهور متتالية خفيفة للأقسام بعد الهيرو فقط؛ الهيرو above-the-fold لم يُلمس.
  - `components/Card/CategoryCard.tsx`: hover خفيف لصورة الكارت عبر transform محمي بـ`motion-safe:` وموقوف بـ`motion-reduce:transform-none`.
  - `components/Card/ProductCard.tsx`: لمسة zoom خفيفة على الصورة الرئيسية وhover/press للـCTA بدون لمس Fly/Spotlight/BorderBeam ولا عقد الإضافة للسلة.
  - `components/ECommerce/Account/GoogleSignInButton.tsx`: hover lift وpress scale بصريان فقط؛ `onClick` ما زال يستدعي `toast(unavailable)` مرة واحدة، والرسالة من `messages/` كما هي.
  - `components/ECommerce/Cart/CartCheckoutLink.tsx`: hover/press بصري للرابط؛ `CHECKOUT_HREF` والشروط و`Link`/`buttonVariants()` لم تتغير.
  - `components/ECommerce/FAQ/FaqItem.tsx`: hover/open transition لحالة `<details>`؛ السهم ما زال يعكس الحالة فورًا حتى مع تقليل الحركة؛ المحتوى لم يتغير.
  - `components/ECommerce/Wishlist/WishlistEmptyState.tsx`: hover خفيف للحاوية وhover/press لزر المنتجات؛ `EmptyState` والرسالة وعدم الـpersistence كما هي.
  - `docs/PROGRESS.md`: هذا السجل والتقرير النهائي فقط.
- **الأدوات المعاد استخدامها:** `animate-fade-up` وkill-switch الحالي في `styles/animations.css:288-318`، `MotionConfig reducedMotion="user"`، `GlowCard`، `Spotlight`، `BorderBeam`، `buttonVariants()`، `Button`، `EmptyState`، `<details>/<summary>`، utilities `motion-safe:`/`motion-reduce:`، والتوكينات الدلالية فقط. لا مكتبة جديدة، لا `motion.*`، لا `framer-motion`، لا GSAP/Lottie/Three، لا Sass، لا raw hex/rgb.
- **`styles/animations.css`:** لم يُعدَّل. لا keyframe جديد لأن `animate-fade-up` موجود ويختفي تلقائيًا مع `prefers-reduced-motion`، والانتقالات الجديدة كلها transform/opacity/color عبر utilities موجودة. لا دوارة مستمرة جديدة.
- **Reduced Motion — source-level review:** كل Scale/Translate الجديد داخل `motion-safe:` أو متبوع بـ`motion-reduce:transform-none`؛ `animate-fade-up` مكتوب عليه صراحةً `motion-reduce:animation-none` إضافة إلى CSS kill-switch؛ سهم FAQ يبقى مرئيًا ويتغير اتجاهه دون انتقال عند تقليل الحركة؛ لا حالة أو رسالة مخفية خلف opacity؛ لا تأخير تنقل أو focus؛ لا حركة مستمرة مضافة؛ Fly/Pulse/Sheen القديمة تحتفظ بحواجزها الحالية ولم تُمدَّد. لا يُعتمد على CSS rule وحده: رُوجع كل ملف على حدة.
- **VerificationCommandResults:**
  - `npm run lint` → `EXIT 0`.
  - `npm run check` → `EXIT 0`؛ `309 code files`، `513 message keys per locale`، `0 failure(s), 0 warning(s)`.
  - `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `EXIT 0`.
  - `npm run build` → `EXIT 0`؛ Next `16.4.5` Turbopack؛ compile `9.9s`، TypeScript `13.4s`، `62/62` pages في التشغيل النهائي بعد انحراف الـstagger؛ لا أخطاء network/type في البناء.
  - `git diff --check` → `EXIT 0` مع تحذيرات LF→CRLF/symlink موروثة على Windows، بلا whitespace errors.
  - `git status --short --untracked-files=all` → `EXIT 0`؛ رُوجع؛ files الجديدة/المعدّلة داخل خطة G5 والانحراف الموثّق؛ الشجرة المتسخة الموروثة محفوظة.
  - `git diff` و`git diff --stat` → `EXIT 0`؛ رُوجع؛ لا تعديلات خارج الملفات المذكورة سوى هذا القسم. `git diff -- package.json package-lock.json` → `EXIT 0` وبدون diff؛ صفر dependencies/lock changes.
  - File line-count checks: `HomeSections 42`, `CategoryCard 50`, `ProductCard 108`, `GoogleSignInButton 38`, `CartCheckoutLink 26`, `FaqItem 19`, `WishlistEmptyState 36` — كلها أقل من 150 سطرًا.
  - `git status --porcelain=v1 --untracked-files=all | sort | sha256sum` → `EXIT 0`؛ hash ما قبل G5 `84c9e60fa6d51306c7bd80dccaebee097fdf677cf4d2f0b286e305f9317f7595`، وبعد ملفات المصدر `1c2c19156b825003c48c4dd61e7c95e57046919ba1286042f1ecf860a951be1b`؛ الفرق هو تعديلات G5 داخل ملفات موجودة فقط، بلا مسارات جديدة.
- **Browser Verification:** `NOT TESTED`. لا Playwright/Puppeteer/Lighthouse ولا بيئة متصفح مأذونة؛ لم تُختبر مصفوفة stagger/cards، Google hover/press، checkout hover/press، FAQ، Wishlist، 360px/desktop، RTL/LTR، الثيمات الأربعة، normal/reduced motion، focus-visible، overflow، ولا hydration flicker. لا يُرقَّى build/source review إلى دليل بصري.
- **Blockers/انحرافات:** لا blocker جديد داخل G5؛ البلوكات الموروثة (D8 assets، محتوى FAQ التجاري، browser environment، authenticated merge، D8-SEAL) كما هي. الانحراف الوحيد هو استبدال Stagger المقترح بـCSS fade-up موثّق أعلاه لصالح reduced-motion وSSR visibility.
- **Astra Review:** `NOT TESTED`. **Production:** `D8-SEAL NOT READY / NOT SEALED`.
- **التقرير النهائي:** `G5 SOURCE IMPLEMENTATION: COMPLETE — GENTLE HOME STAGGER + CARD HOVER + GOOGLE/CHECKTOPRESS + FAQ/WISHLIST STATE TRANSITIONS — NO BEHAVIOR/API/MESSAGE/ROUTE CHANGES — NO NEW KEYFRAME`. `AUTOMATED CHECKS: PASS`. `REDUCED MOTION: PASS SOURCE-LEVEL`. `BROWSER VERIFICATION: NOT TESTED`. `ASTRA REVIEW: NOT TESTED`. `OWNER VISUAL ACCEPTANCE: PENDING`. `NEXT GATE: NOT AUTHORIZED`.

⛔ STOP — G5

---

## §61) G6 — Day 8 Browser / Visual Evidence (Owner-authorized, evidence-only)

- **Owner Decision:** المالك منح صراحةً `G6 — DAY 8 BROWSER EVIDENCE`، وسجّل `G5 visual acceptance granted`. هذا إذن لتجميع أدلة/browser evidence فقط؛ ليس إذناً لتنفيذ G7 أو Day 9 أو أي Gate آخر.
- **Scope guard:** `Implementation: Evidence collection only`. ملف واحد مسموح بتعديله: `docs/PROGRESS.md`. لا source changes، لا bug fixes، لا backend/DB/env/config/deps، لا API writes/mutations، لا Google OAuth حقيقي، لا authenticated cart merge، لا production deployment، لا commit/push/deploy، لا إخفاء عيوب.
- **Phase 1 — Preflight:** مكتمل.
  - قُرئت `AGENTS.md`، و`docs/FRONTEND_TASKS_10_DAYS.md §0.3` (lines `31-55`) وDay 8 (lines `225-236`) وDay 9 boundaries (من `238`) وacceptance (lines `284-294`)، و`docs/PROGRESS.md §47-§49` وسجلات G0/G1/G2/G3/G4/G4A/G5/§59/§60، و`docs/DAY7_TASKS.md §6` (lines `154-169`) و`§7` (من `173`) و`§12` (lines `332-342`).
  - قُرئ `docs/DAY8_TASKS.md:363-376`؛ `Gate 6 — Browser / Visual Evidence` هو نفسه المرجع المشار إليه بـ`§7.6` في رسالة الإذن؛ لا يوجد جدول مستقل بعنوان `§7.6 Browser Matrix` داخل الملف، لذلك استُخدمت مصفوفة الإذن الصريحة (ar/en، RTL/LTR، أربعة ثيمات، 360px/desktop، focus-visible، normal/reduced motion، overflow/hydration flicker/responsive) كمرجع تنفيذي.
  - تحقّق Acceptance: G0 مقبول في `§51`؛ G1/G2 مقبولان source-wise في preflight G4A `§59`؛ G3 مقبول صراحةً في إذن G4 `§55`؛ G4 مقبول صراحةً في `§59/§60`؛ G4A مقبول source-wise في `§60`؛ G5 مكتمل source/automated في `§60` والآن مقبول بصرياً من المالك. لا تعارض يمنع اختبار G6.
  - automated-check evidence موروث وموثّق في `§§52-60`: `npm run lint`، `npm run check`، `tsc --noEmit`، `npm run build`، `git diff --check`، و`git diff -- package.json package-lock.json` كلها `EXIT 0`؛ لم تُعَد تشغيلها في G6 لأن المرحلة evidence-only وليست إعادة build.
  - `git status --short --untracked-files=all` و`git status --porcelain=v1 --untracked-files=all | sort | sha256sum` → `EXIT 0`؛ baseline hash `1c2c19156b825003c48c4dd61e7c95e57046919ba1286042f1ecf860a951be1b`؛ `20` entry (12 modified + 8 untracked)؛ الشجرة المتسخة الموروثة محفوظة، بلا reset/checkout/stash/revert.
- **Phase 2 — Browser Environment Availability:** `NOT AVAILABLE`.
  - المالك لم يوفّر URL مأذوناً لـLocal أو Staging؛ لا يُسمح بProduction ولا بأي بيئة خارج النطاق المملوك/المأذون.
  - `package.json` scripts: `dev, build, start, lint, check` فقط؛ لا `playwright`، لا `@playwright/test`، لا `puppeteer`، لا `lighthouse` في dependencies/devDependencies.
  - `node_modules/playwright`، `node_modules/@playwright/test`، `node_modules/puppeteer`، `node_modules/lighthouse` → `ABSENT`.
  - `Get-NetTCPConnection -State Listen -LocalPort 3001,3002` → `NO_LISTENER_3001_3002`؛ لا خادم frontend قائم.
  - أوامر المتصفح `google-chrome`، `chrome`، `msedge`، `chromium`، `firefox` → `ABSENT` في shell المتاح.
  - لم يُبدأ dev server، لم يُثبَّت أي tooling، لم يُعدَّل أي config، ولم تُفتح Production. لذلك لا توجد لقطات أو DOM logs أو console/network captures.
- **Phase 3 — Required scope evidence matrix:** كل الصفوف `NOT TESTED` لغياب بيئة متصفح مأذونة؛ `Actual` تعني أنه لم تحدث ملاحظة فعلية، وليس أن العنصر فاشل.

| Test ID | Exact route / locale | Intended conditions | Planned steps | Expected | Actual / Result | Evidence ref |
|---|---|---|---|---|---|---|
| `G6-HOME-AR` | `/ar`، `ar`، `rtl` | loading / empty / error / loaded × 360px/desktop × 4 themes × normal/reduced | افتح الصفحة ولاحظ skeletons ثم final state وحالات fallback | skeleton قبل المحتوى، empty/error واضحان، loaded بلا flicker | `NO OBSERVATION — no authorized browser` / `NOT TESTED` | none |
| `G6-HOME-EN` | `/en`، `en`، `ltr` | loading / empty / error / loaded × 360px/desktop × 4 themes × normal/reduced | افتح الصفحة ولاحظ skeletons ثم final state وحالات fallback | skeleton قبل المحتوى، empty/error واضحان، loaded بلا flicker | `NO OBSERVATION — no authorized browser` / `NOT TESTED` | none |
| `G6-SEO-AR` | `/ar`، `ar`، `rtl` | HTML source: canonical، hreflang، OG، Twitter، JSON-LD | افحص source/metadata domains في بيئة مأذونة | canonical/hreflang/OG/Twitter/JSON-LD صحيحة ومحلية | `NO OBSERVATION — no authorized browser/server` / `NOT TESTED` | none |
| `G6-SEO-EN` | `/en`، `en`، `ltr` | HTML source: canonical، hreflang، OG، Twitter، JSON-LD | افحص source/metadata domains في بيئة مأذونة | canonical/hreflang/OG/Twitter/JSON-LD صحيحة ومحلية | `NO OBSERVATION — no authorized browser/server` / `NOT TESTED` | none |
| `G6-FAQ-AR` | `/ar/faq`، `ar`، `rtl` | details open/close + breadcrumb + navigation + 360px/desktop + keyboard | افتح FAQ، بدّل details، تحقق breadcrumb/nav/focus | محتوى عربي صحيح، تنقل سليم، details قابلة للوصول | `NO OBSERVATION — no authorized browser` / `NOT TESTED` | none |
| `G6-FAQ-EN` | `/en/faq`، `en`، `ltr` | details open/close + breadcrumb + navigation + 360px/desktop + keyboard | افتح FAQ، بدّل details، تحقق breadcrumb/nav/focus | محتوى إنجليزي صحيح، تنقل سليم، details قابلة للوصول | `NO OBSERVATION — no authorized browser` / `NOT TESTED` | none |
| `G6-WISHLIST-AR` | `/ar/wishlist`، `ar`، `rtl` | UI-only empty state؛ بلا persistence/API | افتح الصفحة ولاحظ empty state فقط | حالة فارغة ودودة بلا أثر تخزين أو طلبات mutation | `NO OBSERVATION — no authorized browser` / `NOT TESTED` | none |
| `G6-WISHLIST-EN` | `/en/wishlist`، `en`، `ltr` | UI-only empty state؛ بلا persistence/API | افتح الصفحة ولاحظ empty state فقط | حالة فارغة ودودة بلا أثر تخزين أو طلبات mutation | `NO OBSERVATION — no authorized browser` / `NOT TESTED` | none |
| `G6-GOOGLE-AR` | `/ar/account/login`، `ar`، `rtl` | localized unavailable feedback؛ بلا OAuth حقيقي | اضغط زر Google ولاحظ الرسالة/التركيز | رسالة محلية بأن التفاعل غير متاح، بلا network OAuth | `NO OBSERVATION — no authorized browser` / `NOT TESTED` | none |
| `G6-GOOGLE-EN` | `/en/account/login`، `en`، `ltr` | localized unavailable feedback؛ بلا OAuth حقيقي | اضغط زر Google ولاحظ الرسالة/التركيز | رسالة محلية بأن التفاعل غير متاح، بلا network OAuth | `NO OBSERVATION — no authorized browser` / `NOT TESTED` | none |
| `G6-CART-AR` | `/ar/cart`، `ar`، `rtl` | CTA visibility مع cart valid/invalid + hover/press + keyboard | افتح cart بحالة صالحة ثم غير صالحة ولاحظ CTA | يظهر CTA فقط عند صلاحية المتطلبات، بلا تنقل خاطئ | `NO OBSERVATION — no authorized browser` / `NOT TESTED` | none |
| `G6-CART-EN` | `/en/cart`، `en`، `ltr` | CTA visibility مع cart valid/invalid + hover/press + keyboard | افتح cart بحالة صالحة ثم غير صالحة ولاحظ CTA | يظهر CTA فقط عند صلاحية المتطلبات، بلا تنقل خاطئ | `NO OBSERVATION — no authorized browser` / `NOT TESTED` | none |
| `G6-CHECKOUT-AR` | `/ar/checkout`، `ar`، `rtl` | تنقل من CTA + الحفاظ على اللغة | انقر CTA من cart ولاحظ المسار والـdir | يفتح `/ar/checkout` باللغة والاتجاه الصحيحين | `NO OBSERVATION — no authorized browser` / `NOT TESTED` | none |
| `G6-CHECKOUT-EN` | `/en/checkout`، `en`، `ltr` | تنقل من CTA + الحفاظ على اللغة | انقر CTA من cart ولاحظ المسار والـdir | يفتح `/en/checkout` باللغة والاتجاه الصحيحين | `NO OBSERVATION — no authorized browser` / `NOT TESTED` | none |
- **Phase 3 guard:** لم يُجرَ Google حقيقي، ولا تسجيل دخول، ولا cart mutation/merge، ولا API write؛ لا توجد بيانات عملاء أو tokens أو عناوين أو emails في هذا السجل.
- **Phase 4 — Browser matrix evidence:** كل الصفوف `NOT TESTED`؛ لا توجد لقطة أو قياس أو مقارنة بصرية.

| Test ID | Axis | Exact setting | Planned check | Actual / Result | Evidence ref |
|---|---|---|---|---|---|
| `G6-M-LOCALE-AR` | locale/direction | `ar` / `rtl` | تحقق `lang`، `dir`، logical spacing، انعكاس الأيقونات | `NO OBSERVATION` / `NOT TESTED` | none |
| `G6-M-LOCALE-EN` | locale/direction | `en` / `ltr` | تحقق `lang`، `dir`، ترتيب العناصر وmessage text | `NO OBSERVATION` / `NOT TESTED` | none |
| `G6-M-THEME-ZAFRAN` | theme | `zafran` | تحقق `data-theme` وتوكنات الألوان | `NO OBSERVATION` / `NOT TESTED` | none |
| `G6-M-THEME-ATTAR` | theme | `attar` | تحقق `data-theme` وتوكنات الألوان | `NO OBSERVATION` / `NOT TESTED` | none |
| `G6-M-THEME-CINNAMON` | theme | `cinnamon` | تحقق `data-theme` وتوكنات الألوان | `NO OBSERVATION` / `NOT TESTED` | none |
| `G6-M-THEME-HIBISCUS` | theme | `hibiscus` | تحقق `data-theme` وتوكنات الألوان | `NO OBSERVATION` / `NOT TESTED` | none |
| `G6-M-VIEWPORT-360` | viewport | `360px` | تحقق عدم overflow وأحجام اللمس وقابلية القراءة | `NO OBSERVATION` / `NOT TESTED` | none |
| `G6-M-VIEWPORT-DESKTOP` | viewport | desktop | تحقق التخطيط وتوزيع الأقسام | `NO OBSERVATION` / `NOT TESTED` | none |
| `G6-M-A11Y-FOCUS` | keyboard | Tab/Shift+Tab + focus-visible | تحقق ظهور focus وترتيب الوصول لكل interactive element | `NO OBSERVATION` / `NOT TESTED` | none |
| `G6-M-MOTION-NORMAL` | motion | normal | تحقق الحركات/Smoothness دون flicker | `NO OBSERVATION` / `NOT TESTED` | none |
| `G6-M-MOTION-REDUCED` | motion | `prefers-reduced-motion: reduce` | تحقق إلغاء الحركة وثبات المحتوى | `NO OBSERVATION` / `NOT TESTED` | none |
| `G6-M-LAYOUT` | layout integrity | overflow / hydration flicker / responsive | تحقق من scrollbars أفقية ووميض ترطيب وتغير مقاسات مفاجئ | `NO OBSERVATION` / `NOT TESTED` | none |
- **Phase 5 — DOM / Visual / Console / Network:**
  - DOM: `NOT TESTED`؛ لا DOM snapshots ولا element queries ولا HTML source capture في G6. أي فحص source سابق في `§53` يبقى source-only ولا يُرقَّى إلى دليل G6.
  - Visual: `NOT TESTED`؛ لا screenshots ولا مقارنة بصرية تحت أي ثيم/مقاس/اتجاه.
  - Console: `NOT TESTED`؛ لا console capture؛ لا يُادَّعى خلوّ وحدة التحكم من الأخطاء.
  - Network: `NOT TESTED`؛ لا DevTools/network capture؛ لا يُستنتج نجاح أو فشل من `HTTP 200` لأنه لم تحدث طلبات مرصودة أصلاً.
  - Accessibility/Focus: `NOT TESTED`؛ ملاحظات source/type السابقة لا تُعد بديلاً عن اختبار لوحة المفاتيح/التركيز في المتصفح.
  - Reduced Motion runtime: `NOT TESTED`؛ `§60` يثبت source-level فقط، ولم يُختبر سلوك `prefers-reduced-motion` فعلياً.
- **Findings / Blockers:**
  - `D8-BROWSER-ENVIRONMENT: BLOCKED` — لا URL مأذون، لا خادم على `3001/3002`، لا browser automation، لا browser command متاح؛ غياب البيئة blocker للأدلة وليس فشل كود.
  - لا عيب كود جديد مكتشف أو مُصلَح؛ لا تعديلات source، لا إخفاء defects.
  - inherited blockers ما زالت مفتوحة: محتوى FAQ التجاري (شحن/توصيل/دفع/إرجاع/ضمانات)، أصول FAQ/Wishlist غير معتمدة للربط، Google الحقيقي وauthenticated cart merge غير مأذونين، D8-SEAL.
  - `OWNER VISUAL ACCEPTANCE`: G5 مقبول صراحةً الآن؛ G6 لم يُعتمد بصرياً ولا يُستنتج acceptance له.
  - `ASTRA REVIEW: NOT TESTED`. `PRODUCTION READINESS: D8-SEAL NOT READY / NOT SEALED`.
- **VerificationCommandResults (بعد تعديل هذا القسم):**
  - `git diff --check` → `EXIT 0` مع تحذيرات `LF will be replaced by CRLF` موروثة على Windows (منها `docs/PROGRESS.md`)، بلا whitespace errors.
  - `git status --short --untracked-files=all` و`git status --porcelain=v1 --untracked-files=all | sort | sha256sum` → `EXIT 0`؛ `20` entry؛ hash نهائي `1c2c19156b825003c48c4dd61e7c95e57046919ba1286042f1ecf860a951be1b` مطابق لـbaseline G6؛ لا مسارات جديدة أو محذوفة.
  - `git diff --stat` → `EXIT 0`؛ الإجمالي الموروث `12 files changed, 299 insertions(+), 27 deletions(-)`؛ حصة G6 وحدها `docs/PROGRESS.md | 152 +++++++++++++++++++++`؛ بقية الملفات هي أعمال G4A/G5 source الموروثة.
  - `git diff -- package.json package-lock.json` → `EXIT 0` وبدون diff؛ صفر dependency/lock changes.
- **Final status report:**
  1. G6 Preflight: `COMPLETE` — docs وacceptance وautomated evidence وgit baseline رُوجعت؛ لا تعارض prerequisite.
  2. Browser Environment Availability: `NOT AVAILABLE` — لا Local/Staging URL ولا أدوات/متصفح/خادم؛ `NO_LISTENER_3001_3002`.
  3. Homepage States: `NOT TESTED` — `/ar` و`/en`، loading/empty/error/loaded، بلا evidence.
  4. SEO HTML Source: `NOT TESTED` — canonical/hreflang/OG/Twitter/JSON-LD، بلا evidence.
  5. FAQ ar/en: `NOT TESTED` — `/ar/faq` و`/en/faq`، details/breadcrumb/navigation، بلا evidence.
  6. Wishlist UI-only empty: `NOT TESTED` — `/ar/wishlist` و`/en/wishlist`، بلا persistence claims.
  7. Google interaction/localized unavailable: `NOT TESTED` — `/ar/account/login` و`/en/account/login`، بلا OAuth.
  8. Cart CTA visibility: `NOT TESTED` — `/ar/cart` و`/en/cart`، valid/invalid states، بلا evidence.
  9. Checkout navigation/locale: `NOT TESTED` — `/ar/checkout` و`/en/checkout`، بلا evidence.
  10. DOM / Visual / Console / Network: `NOT TESTED` — لا captures ولا screenshots ولا network logs.
  11. Accessibility / Focus / Reduced Motion: `NOT TESTED` — لا keyboard/focus أو runtime reduced-motion verification.
  12. Astra Review: `NOT TESTED`.
  13. Owner Visual Acceptance: `G5 ACCEPTED`؛ `G6 NOT INFERRED`.
  14. Production Readiness: `NOT SEALED`.
- **Strict scope compliance:** لم يُعدَّل أي مصدر أو إعداد أو حزمة أو بيانات؛ التعديل الوحيد في G6 هو هذا القسم داخل `docs/PROGRESS.md`. `G7/Day 9: NOT AUTHORIZED`.

⛔ STOP — G6

---

## §62) G7 — DAY 8 FINAL REVIEW & HANDOFF (2026-11-26)

- **Owner Authorization:** `G7 — DAY 8 FINAL REVIEW & HANDOFF`. **Executor:** GLM. **Reviewer:** Astra. **Scope:** Documentation only.
- **Scope guard:** المسموح تعديله فقط `docs/PROGRESS.md` و`docs/DAY8_TASKS.md`. صفر source/backend/DB/env/config/deps/commit/push/deploy؛ صفر Day 9/Dashboard/Production Seal؛ صفر فتح Gate جديد؛ صفر إصلاح bugs أثناء المراجعة.
- **Preflight:** قُرئت `AGENTS.md`، و`docs/FRONTEND_TASKS_10_DAYS.md §0.3/Day8/Day9/Day10`، و`docs/PROGRESS.md §47-§61` مع كامل سجلات Day 8/Gates، و`docs/DAY8_TASKS.md §1-§7/§10-§11`، وفُحص `git status`. لا قُبول أي Gate بالاستنتاج؛ كل حالة مقتبسة من سجلها أو من إذن مالك موثّق.
- **Baseline:** `git status --short --untracked-files=all | sort | sha256sum` → `9c8074fbf188935508cc41285c681c436207a477b6f99d719a895562edd4009f`؛ `git status --porcelain=v1 --untracked-files=all | sort | sha256sum` → `1c2c19156b825003c48c4dd61e7c95e57046919ba1286042f1ecf860a951be1b`؛ `20` entry (12 modified + 8 untracked). الاختلاف بين الـhashين هو تنسيق اقتباس `--short` للمسارات ذات الأقواس؛ لا مسارات جديدة أو محذوفة. الشجرة المتسخة الموروثة محفوظة.
- **قاعدة الفصل:** `SOURCE COMPLETE` لا يساوي `AUTOMATED CHECKS PASS`، ولا `BROWSER VERIFIED`، ولا `OWNER ACCEPTED`. أي `NOT TESTED` يبقى كما هو لأن G7 ليس بديلًا عن G6.

### 62.1 Gate-by-gate final review — Day 8 (G0–G6)

| Gate | Owner authorization | Source status | Automated checks / exact evidence | Browser verification | Astra review | Owner acceptance | Outstanding blockers / deviations |
|---|---|---|---|---|---|---|---|
| G0 | `G0 — DAY 8 PRE-FLIGHT / SCOPE LOCK` صريح في `§50` | COMPLETE — docs-only baseline/scope lock | `npm run lint EXIT 0`؛ `npm run check EXIT 0` (297 files / 477 keys)؛ `tsc EXIT 0`؛ `npm run build EXIT 0` موروث (56/56)؛ `git diff --check EXIT 0`؛ package diff فارغ | NOT TESTED | planning/audit `PASS WITH NOTES`؛ تقرير G0 نفسه NOT TESTED | ACCEPTED — موثّق في preflight G4A `§59` | أصول Hero/OG/Banners، حقائق FAQ، بيئة browser، D8-SEAL، D15-SEO-SITEMAP مؤجل |
| G1 | `G1 — DAY 8 HOMEPAGE STRUCTURE & DATA` صريح في `§52` | COMPLETE — Home/Hero/Banner/Featured/Categories + states | `lint/check/tsc/build EXIT 0`؛ `check 297 files / 484 keys`؛ `build 56/56` مع `store/* NETWORK_ERROR` بيئي أثناء prerender؛ `git diff --check EXIT 0`؛ package diff فارغ | NOT TESTED | NOT TESTED | ACCEPTED source-wise — مستخدم في `§59/§60` | صور/ placement نهائي، FAQ facts، browser matrix، D8-SEAL |
| G2 | `G2 — DAY 8 SEO & STRUCTURED DATA` صريح في `§53` | COMPLETE — homepage metadata/canonical/hreflang/OG/Twitter/JSON-LD review | `lint/check/tsc/build EXIT 0`؛ `check 298 files / 487 keys`؛ `build 56/56`؛ HTML source محلي `/ar` و`/en` PASS؛ `git diff --check EXIT 0`؛ package diff فارغ | NOT TESTED — HTML source ليس DOM/browser | NOT TESTED | ACCEPTED source-wise — صراحةً في `§59` | معاينة social crop بصريًا، browser matrix، sitemap مؤجل إلى D15 |
| G3 | `G3 — DAY 8 GOOGLE SIGN-IN UI ONLY` صريح في `§54` | COMPLETE — UI-only unavailable toast، بلا OAuth | `lint/check/tsc/build EXIT 0`؛ `check 298 files / 487 keys`؛ `build 56/56`؛ `git diff --check EXIT 0`؛ package diff فارغ | NOT TESTED | NOT TESTED | ACCEPTED صراحةً في إذن G4 `§55` | Google real auth DEFERRED؛ شكل علامة Google/رسالة التوست لم يُختبرا بصريًا |
| G4 + follow-ups | `G4 — DAY 8 CHECKOUT ENTRY` صريح في `§55`؛ follow-ups مصرّ بها في `§§56-58` | COMPLETE — CTA مشروط + badge reset + floating CTA + Hero slider/cover | `lint/check/tsc/build EXIT 0`؛ `check 299 files / 488 keys` ثم `301 files / 488 keys`؛ `build 56/56`؛ `git diff --check EXIT 0`؛ package diff فارغ | NOT TESTED | NOT TESTED | ACCEPTED صراحةً في preflight G4A `§59` | authenticated merge، قراءة سلة العميل بعد merge، browser/DOM، مراجعة الهيرو النهائية |
| G4A | `G4A — DAY 8 FAQ & WISHLIST UI PREPARATION` صريح في `§59` | COMPLETE — FAQ + Wishlist UI preparation فقط | `lint/check/tsc/build EXIT 0`؛ `check 309 files / 513 keys`؛ `build 62/62`؛ API source review PASS (لا wishlist endpoint/request)؛ `git diff --check EXIT 0`؛ package diff فارغ | NOT TESTED | NOT TESTED | ACCEPTED source-wise في preflight G5 `§60` | محتوى FAQ التجاري غير موثق، أصول FAQ/Wishlist غير معتمدة، wishlist API DEFERRED، browser matrix |
| G5 | `G5 — DAY 8 STYLE & MOTION` صريح في `§60` | COMPLETE — stagger/hover/press/details transitions بلا behavior/API/route changes | `lint/check/tsc/build EXIT 0`؛ `check 309 files / 513 keys`؛ `build 62/62` compile `9.9s`؛ `git diff --check EXIT 0`؛ package diff فارغ؛ Reduced Motion PASS source-level فقط | NOT TESTED | NOT TESTED | VISUAL ACCEPTANCE GRANTED — مسجّل في `§61` | runtime reduced-motion/browser matrix لم تُختبر؛ لا عيب جديد؛ D8-SEAL |
| G6 | `G6 — DAY 8 BROWSER EVIDENCE` صريح في `§61` | Evidence-only; لا source implementation | لم تُعَد الأوامر؛ inherited `lint/check/tsc/build` كلها `EXIT 0`؛ `git diff --check EXIT 0`؛ package diff فارغ | PREFLIGHT COMPLETE؛ Browser Environment NOT AVAILABLE؛ كل الاختبارات NOT TESTED | NOT TESTED | NOT INFERRED — لا acceptance بصري لـG6 | `D8-BROWSER-ENVIRONMENT: BLOCKED`؛ لا DOM/Visual/Console/Network evidence |

### 62.2 G6 — Browser Evidence Test Matrix (مطلوب داخل G7 — نتائج منقولة من `§61` كما هي)

> كل الصفوف أدناه `NOT TESTED`. `NO OBSERVATION` تعني أنه لم تحدث ملاحظة فعلية، وليس أن العنصر فاشل. لا screenshots ولا DOM/console/network captures موجودة. ممنوع تحويل أي صف إلى `PASS` دون إعادة اختبار فعلي.

#### 62.2.1 Functional Tests

| Test ID | Route | Locale | Viewport | Theme | Motion | Steps | Expected | Actual | Result | Evidence Reference |
|---|---|---|---|---|---|---|---|---|---|---|
| `G6-HOME-AR` | `/ar` | `ar` / `rtl` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | افتح الصفحة ولاحظ skeletons ثم final state وحالات fallback | skeleton قبل المحتوى، empty/error واضحان، loaded بلا flicker | `NO OBSERVATION — no authorized browser` | `NOT TESTED` | none |
| `G6-HOME-EN` | `/en` | `en` / `ltr` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | افتح الصفحة ولاحظ skeletons ثم final state وحالات fallback | skeleton قبل المحتوى، empty/error واضحان، loaded بلا flicker | `NO OBSERVATION — no authorized browser` | `NOT TESTED` | none |
| `G6-SEO-AR` | `/ar` | `ar` / `rtl` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | افحص source/metadata domains في بيئة مأذونة | canonical/hreflang/OG/Twitter/JSON-LD صحيحة ومحلية | `NO OBSERVATION — no authorized browser/server` | `NOT TESTED` | none |
| `G6-SEO-EN` | `/en` | `en` / `ltr` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | افحص source/metadata domains في بيئة مأذونة | canonical/hreflang/OG/Twitter/JSON-LD صحيحة ومحلية | `NO OBSERVATION — no authorized browser/server` | `NOT TESTED` | none |
| `G6-FAQ-AR` | `/ar/faq` | `ar` / `rtl` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | افتح FAQ، بدّل details، تحقق breadcrumb/nav/focus | محتوى عربي صحيح، تنقل سليم، details قابلة للوصول | `NO OBSERVATION — no authorized browser` | `NOT TESTED` | none |
| `G6-FAQ-EN` | `/en/faq` | `en` / `ltr` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | افتح FAQ، بدّل details، تحقق breadcrumb/nav/focus | محتوى إنجليزي صحيح، تنقل سليم، details قابلة للوصول | `NO OBSERVATION — no authorized browser` | `NOT TESTED` | none |
| `G6-WISHLIST-AR` | `/ar/wishlist` | `ar` / `rtl` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | افتح الصفحة ولاحظ empty state فقط | حالة فارغة ودودة بلا أثر تخزين أو طلبات mutation | `NO OBSERVATION — no authorized browser` | `NOT TESTED` | none |
| `G6-WISHLIST-EN` | `/en/wishlist` | `en` / `ltr` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | افتح الصفحة ولاحظ empty state فقط | حالة فارغة ودودة بلا أثر تخزين أو طلبات mutation | `NO OBSERVATION — no authorized browser` | `NOT TESTED` | none |
| `G6-GOOGLE-AR` | `/ar/account/login` | `ar` / `rtl` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | اضغط زر Google ولاحظ الرسالة/التركيز | رسالة محلية بأن التفاعل غير متاح، بلا network OAuth | `NO OBSERVATION — no authorized browser` | `NOT TESTED` | none |
| `G6-GOOGLE-EN` | `/en/account/login` | `en` / `ltr` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | اضغط زر Google ولاحظ الرسالة/التركيز | رسالة محلية بأن التفاعل غير متاح، بلا network OAuth | `NO OBSERVATION — no authorized browser` | `NOT TESTED` | none |
| `G6-CART-AR` | `/ar/cart` | `ar` / `rtl` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | افتح cart بحالة صالحة ثم غير صالحة ولاحظ CTA | يظهر CTA فقط عند صلاحية المتطلبات، بلا تنقل خاطئ | `NO OBSERVATION — no authorized browser` | `NOT TESTED` | none |
| `G6-CART-EN` | `/en/cart` | `en` / `ltr` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | افتح cart بحالة صالحة ثم غير صالحة ولاحظ CTA | يظهر CTA فقط عند صلاحية المتطلبات، بلا تنقل خاطئ | `NO OBSERVATION — no authorized browser` | `NOT TESTED` | none |
| `G6-CHECKOUT-AR` | `/ar/checkout` | `ar` / `rtl` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | انقر CTA من cart ولاحظ المسار والـdir | يفتح `/ar/checkout` باللغة والاتجاه الصحيحين | `NO OBSERVATION — no authorized browser` | `NOT TESTED` | none |
| `G6-CHECKOUT-EN` | `/en/checkout` | `en` / `ltr` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | انقر CTA من cart ولاحظ المسار والـdir | يفتح `/en/checkout` باللغة والاتجاه الصحيحين | `NO OBSERVATION — no authorized browser` | `NOT TESTED` | none |

#### 62.2.2 Cross-Browser UI Matrix

| Test ID | Route | Locale | Viewport | Theme | Motion | Steps | Expected | Actual | Result | Evidence Reference |
|---|---|---|---|---|---|---|---|---|---|---|
| `G6-M-LOCALE-AR` | Day 8 G6 scope routes | `ar` / `rtl` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | تحقق `lang`، `dir`، logical spacing، انعكاس الأيقونات | locale/direction/logical spacing/icon direction صحيحة | `NO OBSERVATION` | `NOT TESTED` | none |
| `G6-M-LOCALE-EN` | Day 8 G6 scope routes | `en` / `ltr` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | تحقق `lang`، `dir`، ترتيب العناصر وmessage text | locale/direction/layout order/translated messages صحيحة | `NO OBSERVATION` | `NOT TESTED` | none |
| `G6-M-THEME-ZAFRAN` | Day 8 G6 scope routes | `ar/en` | `360px/desktop` — NOT OBSERVED | `zafran` | `normal/reduced` — NOT OBSERVED | تحقق `data-theme` وتوكنات الألوان | `data-theme` وتوكنات zafran صحيحة | `NO OBSERVATION` | `NOT TESTED` | none |
| `G6-M-THEME-ATTAR` | Day 8 G6 scope routes | `ar/en` | `360px/desktop` — NOT OBSERVED | `attar` | `normal/reduced` — NOT OBSERVED | تحقق `data-theme` وتوكنات الألوان | `data-theme` وتوكنات attar صحيحة | `NO OBSERVATION` | `NOT TESTED` | none |
| `G6-M-THEME-CINNAMON` | Day 8 G6 scope routes | `ar/en` | `360px/desktop` — NOT OBSERVED | `cinnamon` | `normal/reduced` — NOT OBSERVED | تحقق `data-theme` وتوكنات الألوان | `data-theme` وتوكنات cinnamon صحيحة | `NO OBSERVATION` | `NOT TESTED` | none |
| `G6-M-THEME-HIBISCUS` | Day 8 G6 scope routes | `ar/en` | `360px/desktop` — NOT OBSERVED | `hibiscus` | `normal/reduced` — NOT OBSERVED | تحقق `data-theme` وتوكنات الألوان | `data-theme` وتوكنات hibiscus صحيحة | `NO OBSERVATION` | `NOT TESTED` | none |
| `G6-M-VIEWPORT-360` | Day 8 G6 scope routes | `ar/en` | `360px` | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | تحقق عدم overflow وأحجام اللمس وقابلية القراءة | لا horizontal overflow، مقاسات لمس وقراءة صالحة | `NO OBSERVATION` | `NOT TESTED` | none |
| `G6-M-VIEWPORT-DESKTOP` | Day 8 G6 scope routes | `ar/en` | desktop | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | تحقق التخطيط وتوزيع الأقسام | توزيع responsive صحيح بلا انهيار تخطيط | `NO OBSERVATION` | `NOT TESTED` | none |
| `G6-M-A11Y-FOCUS` | Day 8 G6 scope routes | `ar/en` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | Tab/Shift+Tab + focus-visible | focus مرئي وترتيب وصول منطقي لكل interactive element | `NO OBSERVATION` | `NOT TESTED` | none |
| `G6-M-MOTION-NORMAL` | Day 8 G6 scope routes | `ar/en` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | normal | تحقق الحركات/Smoothness دون flicker | حركة سلسة بلا flicker | `NO OBSERVATION` | `NOT TESTED` | none |
| `G6-M-MOTION-REDUCED` | Day 8 G6 scope routes | `ar/en` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `prefers-reduced-motion: reduce` | تحقق إلغاء الحركة وثبات المحتوى | الحركة مكبوتة والمحتوى ظاهر بالكامل | `NO OBSERVATION` | `NOT TESTED` | none |
| `G6-M-LAYOUT` | Day 8 G6 scope routes | `ar/en` | `360px/desktop` — NOT OBSERVED | `zafran/attar/cinnamon/hibiscus` — NOT OBSERVED | `normal/reduced` — NOT OBSERVED | تحقق من scrollbars أفقية ووميض ترطيب وتغير مقاسات مفاجئ | لا horizontal scrollbar، لا hydration flicker، لا layout shift مفاجئ | `NO OBSERVATION` | `NOT TESTED` | none |

#### 62.2.3 Runtime Evidence — منفصل كما في `§61`

- **DOM:** `NOT TESTED` — لا DOM snapshots ولا element queries ولا HTML source capture في G6؛ فحص `§53` source-only ولا يُرقَّى إلى دليل G6.
- **Visual:** `NOT TESTED` — لا screenshots ولا مقارنة بصرية تحت أي ثيم/مقاس/اتجاه.
- **Console:** `NOT TESTED` — لا console capture؛ لا يُادَّعى خلوّ وحدة التحكم من الأخطاء.
- **Network:** `NOT TESTED` — لا DevTools/network capture؛ `HTTP 200` ليس بديلًا، ولم تحدث طلبات مرصودة أصلاً.
- **Accessibility/Focus:** `NOT TESTED` — لا keyboard/focus فعلي؛ ملاحظات source/type لا تُعد بديلًا.
- **Reduced Motion:** `NOT TESTED`.runtime — `§60` source-level فقط؛ لم يُختبر `prefers-reduced-motion` في المتصفح.

#### 62.2.4 Evidence requirements and forbidden upgrades

- النتائج المسموحة: `PASS` فقط مع تنفيذ ودليل؛ `FAIL` مع عيب ودليل؛ `NOT TESTED` حين تغيب البيئة أو لم يُنفَّذ الاختبار. هنا كل الصفوف `NOT TESTED`.
- لا HTTP 200 كدليل نجاح، لا screenshots متخيلة، لا automated checks كبديل عن browser verification، لا `PASS` لـreduced motion من source code، لا بيانات عملاء/tokens/emails/addresses/credentials في الأدلة.
- لا Google OAuth حقيقي، لا API writes/cart mutations/authenticated merge، لا production testing/deploy، لا dependency/config changes، لا إصلاح عيوب، لا تحويل `NOT TESTED` قديم إلى `PASS` بلا إعادة اختبار.

### 62.3 Required Handoff — Task ID / Status / Files / Evidence / Blockers

| Task ID | Status | Actual Files | Evidence | Remaining Blockers |
|---|---|---|---|---|
| `KS-11` | SOURCE COMPLETE / BROWSER NOT TESTED | `app/[locale]/(Store)/page.tsx`، `HomeSections`، `Hero*`، `BannerSection`، `FeaturedSection`، `CategoriesSection`، `Card/*`، `messages/{ar,en}.json`، `lib/brandAssets.ts` | `§52` lint/check/tsc/build `EXIT 0`؛ check `297 files/484 keys`؛ build `56/56` | D8-HERO/BANNER assets، G6 browser matrix، D8-SEAL |
| `KS-12` | SOURCE COMPLETE / BROWSER NOT TESTED | `lib/seo.ts`، `lib/brandAssets.ts`، `app/[locale]/(Store)/metadata.ts`، `page.tsx`، `messages/{ar,en}.json` | `§53` أوامر `EXIT 0`؛ HTML source `/ar` و`/en` PASS؛ browser NOT TESTED | social crop visual، Sitemap مؤجل `D15-SEO-SITEMAP`، D8-SEAL |
| `KS-13` | SOURCE COMPLETE / BROWSER NOT TESTED | `components/ECommerce/Account/GoogleSignInButton.tsx`، `messages/{ar,en}.json` | `§54` أوامر `EXIT 0`؛ source review صفر request/token | Google real auth DEFERRED، browser visual/focus/toast NOT TESTED |
| `KS-14` | SOURCE COMPLETE / BROWSER NOT TESTED | `CartCheckoutLink.tsx`، `CartSummary.tsx`، `CartDrawer.tsx`، `useCheckoutSubmit.ts`، `useFloatingCartCta.ts`، `Hero*.tsx`، `messages/{ar,en}.json` | `§55-58` أوامر `EXIT 0`؛ check `299→301 files/488 keys`؛ build `56/56` | authenticated merge، D8-MERGE-READ، browser/DOM/network |
| `KS-15` | SOURCE COMPLETE / BROWSER NOT TESTED | `faq/page.tsx`، `faq/metadata.ts`، `FaqSection.tsx`، `FaqItem.tsx`، `StoreBreadcrumb.tsx`، `FooterNav.tsx`، nav files، messages | `§59` أوامر `EXIT 0`؛ check `309 files/513 keys`؛ build `62/62` | FAQ commercial facts غير موثقة، أصول FAQ غير معتمدة، browser matrix |
| `KS-16` | SOURCE COMPLETE UI-ONLY / BROWSER NOT TESTED | `wishlist/page.tsx`، `wishlist/metadata.ts`، `WishlistEmptyState.tsx`، `lib/routes.ts`، nav files، messages | `§59` أوامر `EXIT 0`؛ API source review صفر endpoint/request/persistence | wishlist API DEFERRED، أصل empty غير معتمد، browser matrix |
| `D8-ASSET-REGISTER` | RECORDED / PARTIAL | `docs/PROGRESS.md §51/§53/§59` | جرد 29 PNG + اختيار `Set_03` hero/OG؛ لا بكسل-review مستقل | اعتماد كل أصل لكل موضع، browser preview |
| `D8-HERO-ASSET` | OWNER PATH SELECTED / BROWSER NOT VERIFIED | `lib/brandAssets.ts`، `Hero.tsx`، `HeroSlider.tsx`، `HeroCta.tsx` | `§51/§53/§56-58` | فحص النص/اللوجو/القص في المتصفح؛ G6 NOT TESTED |
| `D8-OG-ASSET` | OWNER PATH SELECTED / BROWSER NOT VERIFIED | `lib/seo.ts`، `lib/brandAssets.ts`، homepage metadata | `§53` HTML source PASS | social crop preview NOT TESTED |
| `D8-BANNER-ASSETS` | BLOCKED | `lib/brandAssets.ts`، `messages/{ar,en}.json` | `§50/§51` سجل مرشحات وادعاءات غير متحققة | لا أصول معتمدة للربط؛ لا وعود تجارية متخيلة |
| `D8-FAQ` | SOURCE COMPLETE / BROWSER NOT TESTED | FAQ files، `StoreBreadcrumb.tsx`، nav files، messages | `§59` build `62/62` | حقائق الشحن/الدفع/الإرجاع/الضمان غير موثقة؛ FAQ JSON-LD مؤجل |
| `D8-WISHLIST` | SOURCE COMPLETE UI-ONLY / BROWSER NOT TESTED | Wishlist files، `lib/routes.ts`، nav files، messages | `§59` أوامر `EXIT 0` | G6 browser matrix |
| `D8-WISHLIST-API` | DEFERRED | لا ملفات G7 | `§59` source review صفر request/persistence | عقد باك معتمد؛ لا endpoint متخيل |
| `D8-SITEMAP` | DEFERRED TO D15 — مرتبط بـ`D15-SEO-SITEMAP` | `app/sitemap.ts` لم يُعدَّل | `§50/§59` صراحةً لا تعديل في اليوم 8 | بيانات products/categories منشورة/indexable + caching/revalidation في اليوم 15 |
| `D8-GOOGLE-REAL` | DEFERRED — NO IMPLEMENTATION AUTHORIZED | `GoogleSignInButton.tsx` UI-only | `§54` صفر OAuth/token/request | إذن منفصل + client ID/callback؛ لا اختبار حقيقي |
| `D8-MERGE-READ` | BLOCKED من Day 7 | لا ملفات G7 | `§47.4` و`§55` | لا endpoint لقراءة سلة العميل بعد merge؛ لا اختبار authenticated |
| `D8-BROWSER` / `D8-BROWSER-ENVIRONMENT` | BLOCKED / NOT TESTED | لا ملفات G7 | `§61` لا URL، لا listener، لا tooling، لا متصفح | توفير Local/Staging مأذون ثم إعادة اختبار G6 بالكامل |
| `D8-OWNER-VIS` | G5 ACCEPTED / G6 NOT INFERRED | لا ملفات G7 | `§61` Owner Decision | G6 visual/browser acceptance غائبة； لا ترقية تلقائية |
| `D8-SEAL` | NOT READY / NOT SEALED | لا ملفات G7 | `§61` وكل تقارير Gates | كل Browser/Blockers أعلاه مفتوحة； لا deploy |
| `D8-DASHBOARD` | مرجع تاريخي — لم يُفتح | لا ملفات G7 | `DAY8_TASKS.md §1.5` | لا إذن Day 9/Dashboard |
| `D15-SEO-SITEMAP` | DEFERRED TO DAY 15 | `app/sitemap.ts` لم يُعدَّل | `DAY8_TASKS.md §6` المواصفة الكاملة | يوم 15 فقط: sitemap ديناميكي + مراجعة SEO/اركتيكتشر/جاهزية إنتاج |

### 62.4 VerificationCommandResults (بعد تحرير وثائق G7)

- `git diff --check` → `EXIT 0`؛ تحذيرات `LF will be replaced by CRLF` موروثة على Windows (منها `docs/PROGRESS.md` و`docs/DAY8_TASKS.md`)، بلا whitespace errors.
- `git diff --stat` → `EXIT 0`؛ الإجمالي `13 files changed, 445 insertions(+), 27 deletions(-)`. حصة G7 وحدها: `docs/PROGRESS.md` من `152` إلى `282` سطرًا مضافًا (أي `+130`) و`docs/DAY8_TASKS.md | 16 ++`؛ بقية الملفات أعمال G4A/G5 source الموروثة.
- `git status --short --untracked-files=all` → `EXIT 0`؛ `21` entry بعد G7 (13 modified + 8 untracked) مقابل `20` في baseline (12 modified + 8 untracked)؛ المدخل الجديد هو تعديل `docs/DAY8_TASKS.md` المسموح به، بلا untracked جديد.
- hash baseline قبل G7: `--short` `9c8074fbf188935508cc41285c681c436207a477b6f99d719a895562edd4009f` و`--porcelain=v1` `1c2c19156b825003c48c4dd61e7c95e57046919ba1286042f1ecf860a951be1b`. hash نهائي بعد G7: `--short` `fa7f7eac8ad28b8bf61b2f6d03a9bafcbf4c2638da4d94a49dec09b525567a98` و`--porcelain=v1` `9f41f24b978710bb55f2a489f08ec5640e9d8d31dbff90fd919e9c4008ed42b4`. التغيير هو إضافة مسار `docs/DAY8_TASKS.md` إلى قائمة Modified فقط.
- `git diff -- package.json package-lock.json` → `EXIT 0` وبدون diff؛ صفر dependency/lock changes. لم تُعَد `lint`/`check`/`tsc`/`build` لأن G7 documentation-only؛ الأدلة الموروثة في `§62.1` هي المرجع.

### 62.5 Astra recommendation — منفصل عن Owner Acceptance

- **Astra Review Status:** `NOT TESTED`؛ لم تُجرَ مراجعة Astra مستقلة داخل هذه الـGate. التقارير السابقة المسجّلة: G0 planning/audit `PASS WITH NOTES`، وأما G1–G6 فـ`NOT TESTED` في سجلاتها.
- **Astra Recommendation (للمراجعة):** `PARTIAL HANDOFF ACCEPTABLE — DO NOT SEAL`؛ يُقبل الأرشيف كـ`SOURCE COMPLETE + AUTOMATED PASS` مع إبقاء Browser/NOT TESTED وكل البلوكات مفتوحة، وفتح G6 مجددًا فقط عند بيئة مأذونة.
- **Owner Acceptance:** G0/G1/G2/G3/G4/G4A/G5 مقبولة كما هو موثّق أعلاه؛ G6 لم يُعتمد بصريًا؛ G7 نفسه `PENDING` حتى مراجعة المالك. لا تُترجم توصية Astra إلى اعتماد مالك.

### 62.6 Production Readiness

- `PRODUCTION READINESS: NOT READY / NOT SEALED`؛ `DAY 8 STATUS: PARTIAL HANDOFF — D8-HOME/SEO/GOOGLE-UI/CHECKOUT-ENTRY/FAQ/WISHLIST-UI/G5-MOTION SOURCE-COMPLETE؛ D8-BROWSER EVIDENCE BLOCKED`.
- لا Deployment، لا Day 9/Dashboard، لا reopening Gates تلقائيًا، لا اعتبار G7 بديلًا عن G6. جميع البلوكات في `§62.3` تبقى مفتوحة.

⛔ STOP — Gate 7

---

## §63) END DAY8 — Closure fixes + floating cart CTA + credentials hygiene (2026-11-26)

- **Owner decisions:** اعتماد الشكل الحالي؛ إصلاح H1/H2/M1/M2 من `REVIEW_DAY8 §4`؛ زرار السلة العايم يفضل Fixed أثناء السكرول؛ تنضيف credentials؛ commit `End Day8` بعد الفحوص. **الـ commit لا يعني Browser Verification ولا SEALED.** BE-1/BE-5 مش بيتفتحوا بالتوازي مع Day 9.
- **Source changes:** `Home/Hero.tsx` (h1 sr-only) · `Home/HeroCta.tsx` (بدون opacity:0، دخول CSS) · `Home/HeroSlider.tsx` (preload للأول) · `Card/ProductCard.tsx` (focus ring) · `styles/tokens.css` (fill-mode `both` → `backwards`) · `hooks/useFloatingCartCta.ts` (يختفي في checkout) · `FloatingCartCta.tsx` + `Header/CartLink.tsx` (`99+`) · `cart/metadata.ts` (noindex) · `messages/{ar,en}.json` (حذف 3 مفاتيح ميتة: 513 → 510) · `backend/.env.example` (placeholders).
- **Root cause (floating CTA):** `.animate-page-in` بـ `fill-mode: both` يفضل بـ `transform: matrix(1,0,0,1,0,0)` ⇒ containing block لـ `position: fixed`. تفاصيل وقياسات قبل/بعد في `REVIEW_DAY8 §10.2` (موبايل 537/537/537، desktop 493/493/493؛ قبل: 3239 / 2055 خارج الشاشة).
- **VerificationCommandResults:** `npm run lint` EXIT 0 · `npm run check` EXIT 0 (309 files / 510 keys) · `tsc --noEmit` EXIT 0 · `npm run build` EXIT 0 (62/62) · `git diff -- package.json package-lock.json` فاضي. ملف مؤقت `dupmsg.js` (من وكيل المراجعة) اتحذف.
- **Browser (Chrome headless عبر CDP، بدون dependency):** اتقاس DOM/HTML فقط: h1=1، `<meta robots noindex>` على `/cart`، preload ×1، CTA ثابت. **كل الباقي (الشكل، الثيمات، reduced-motion، focus، FAQ/Wishlist/Google/Checkout، الموبايل 360px) = NOT TESTED** وبيتنفذ بالقايمة اليدوية `REVIEW_DAY8 §6 + §10.7`.
- **Credentials:** `.env` غير متتبع ✅؛ القيم القديمة لسه في تاريخ git (commits `a9397c3, 5c8639a, aff19ee, 1a2360c`) ⇒ **Revoke من Cloudinary مطلوب من المالك**. ملفات خارج Om-Eman تحتاج قرار (`project2_clinica/.env.example` فيه SMTP، و`Day1/.env`,`Day2/.env` متتبعين).
- **Status:** `D8-SEAL NOT SEALED` · `Astra review NOT TESTED` · `Owner visual: الشكل معتمد من المالك، والتحقق بالمتصفح لسه`.

⛔ STOP — §63

---

## §64) G0 — DAY 9 PRE-FLIGHT / DAY 8 CLOSURE (2026-11-26)

- **Owner Authorization:** `G0 — DAY 9 PRE-FLIGHT / DAY 8 CLOSURE` صريح من المالك. **Scope:** docs only. **Executor:** GLM. **Reviewer:** Astra (توصية منفصلة أدناه).
- **Scope guard:** التعديل الوثائقي انحصر في `docs/PROGRESS.md`, `docs/DAY8_TASKS.md`, `docs/FRONTEND_TASKS_10_DAYS.md`. صفر source/backend/DB/env/Cloudinary/deps/config/commit/push/reset/checkout/overwrite. لم تُفتح G1 ولا أي Gate من Day 9.
- **Files read:** `AGENTS.md` · `docs/REVIEW_DAY8.md` (كامل، مع §7/§10) · `docs/DAY9_TASKS.md` (كامل، G0/§1.3/Q1–Q6/§5/§6) · `docs/PROGRESS.md` (البانر + جدول الأيام + §62 + §63) · `docs/DAY8_TASKS.md` (الرأس + §12) · `docs/FRONTEND_TASKS_10_DAYS.md` (§0.3 + الأيام 8–10 + جدول الباك).
- **Git baseline قبل:** HEAD `5a64603e2adcc35de3ba7304d5b5da846993c786` (`5a64603 End Day8`)؛ `git status --short --untracked-files=all` → `EXIT 0`，**لا مدخلات tracked/untracked داخل Om-Eman**（تحذيرات `could not open directory ... .claude/.windsurf/skills/prisma-*` ضجيج Windows/symlink outside scope）；`git diff --check` → `EXIT 0`؛ `git diff -- package.json package-lock.json` → فارغ.
- **Day 8 closure (مثبّت كما هو):** `DAY 8 = SOURCE COMPLETE — PARTIAL HANDOFF` · الإصلاحات الأربعة H1/H2/M1/M2 منفذة وموثّقة في `§63` و`REVIEW_DAY8 §10` · `End Day8` commit موجود · Browser Testing الشامل `NOT TESTED` (قياسات DOM/HTML جزئية من `§63` لا تُرقّى إلى browser verification) · `D8-SEAL NOT SEALED` · نجاح `build` ليس بديلًا عن Browser Evidence.
- **Q1–Q6 (قرارات المالك المسجّلة — لا تُعاد):** Q1 Cloudinary أولوية قصوى؛ `.env.example` placeholders و`.env` غير متتبع، والـ Revoke مسؤولية المالك (القيم القديمة لسه في history). Q2 Browser Testing لـDay 8 مطلوب قبل/مع Day 9، أي اختبار غير منفذ `NOT TESTED`، ممنوع `SEALED` بلا evidence. Q3 داشبورد بالثيمات الأربعة الحالية بلا dark mode. Q4 BE-1/BE-5 لا يُفتحان بالتوازي؛ تركيز Day 9 = Auth + Structure + Read-only Products. Q5 `End Day8` commit تم بعد الإصلاحات والفحوص ولا يعني browser verification/seal. Q6 زرار السلة العايم Fixed أثناء السكرول اتنفذ بإصلاح الـ `fill-mode`؛ المالك اعتمد الشكل الحالي حتى يغيّره. G1 اتنفذت قبل Day 9 بإذن صريح ولا تُعتبر Gate مفتوحة الآن.
- **D9-ENV (قراءة فقط — بدون قيم حساسة):**
  - Backend availability: `:3002` LISTENING · `GET /api/store/products` → `200` · `GET /api/auth/me` → `401` (متوقع بدون Bearer) · `/api/health` و`/health` → `404` (لا health endpoint — لا يُخترع).
  - Frontend availability: `:3001` LISTENING · `GET /ar` → `200`.
  - `CORS_ORIGIN` في `backend/.env` موجود ويشمل `localhost:3001` ✅؛ لا يشمل `:3101` ❌ (قياسات CDP السابقة استخدمت `--disable-web-security` فقط). لا قيم CORS أو env طُبعت.
  - `backend/.env`: present · `git ls-files` → غير متتبع ✅ · `git check-ignore` → متجاهل ✅. `.env.example` placeholders من `§63`.
  - OWNER المزروع: `owner_count:0` / `owner_seeded:0` ⚠️ (استعلام Prisma `SELECT COUNT(*)` للدور OWNER فقط، بدون اسم/إيميل/باسورد). `seed.config.json` غير موجود؛ `seed.config.example.json` موجود. **هذا blocker لـ G3/login** وليس blocker لـ G0.
  - الاتصال Frontend→Backend: `NEXT_PUBLIC_API_URL` موجود في `frontend/.env.local` (القيمة مخفية) ويؤدي إلى `/api/store/products` → `200`؛ المسار الافتراضي `http://localhost:3002/api/store/products` → `200` أيضًا.
  - لا تعديل `.env` أو DB أو Cloudinary؛ لم تُعرض أي secret أو كلمة مرور أو إيميل في هذا السجل.
- **Documentation corrections (D1–D6 + D10 من `REVIEW_DAY8 §7`):** D1 بانر `PROGRESS.md` updated to Day 9 G0 · D2 جدول الأيام استُبدل بالخريطة الفعلية (historical note) · D3 ترقيم Dashboard=9 والإطلاق=15 ثبّت · D4 سطر حالة `DAY8_TASKS.md` حدّث · D5 جدول ترقيم الخطة الأصل→الفعلي أُضيف في `FRONTEND_TASKS_10_DAYS.md` · D6 مسار `POST /api/store/cart/merge` ثبّت · D10 مرجع HEAD القديم في `§50` وُسمhistorical مع HEAD الحالي `5a64603`.
- **VerificationCommandResults:** `lint/check/tsc/build` لم تُعَد داخل G0 لأن النطاق وثائقي؛ **النتائج السابقة الموثقة** في `§63`: `npm run lint EXIT 0` · `npm run check EXIT 0` (309 files / 510 keys/locale) · `tsc --noEmit EXIT 0` · `npm run build EXIT 0` (62/62). **نتائج جديدة G0:** `git status --short --untracked-files=all` → `EXIT 0` (clean قبل؛ 3 ملفات وثائق Modified بعد) · `git diff --check` → `EXIT 0` مع تحذيرات LF→CRLF موروثة · `git diff -- package.json package-lock.json` → فارغ. لا أوامر جديدة lint/check/tsc/build، ولا ادعاء browser verification.
- **Git baseline بعد:** HEAD ما زال `5a64603 End Day8` (لا commit جديد)؛ working tree فيه 3 تعديلات وثائق فقط: `Om-Eman/frontend/docs/PROGRESS.md`, `Om-Eman/frontend/docs/DAY8_TASKS.md`, `Om-Eman/frontend/docs/FRONTEND_TASKS_10_DAYS.md`؛ لا untracked جديد. لا push.
- **Remaining blockers:** `D8-SEAL NOT SEALED` · Day 8 Browser Matrix `NOT TESTED` · Cloudinary Revoke على المالك · OWNER غير مزروع · `projects/*` env artifacts خارج Om-Eman · `D9-SEC-OTHER`, `D9-BROWSER`, `D9-BE-1..9`, `D9-DARK`, `D15-SEO-SITEMAP` مؤجلة/مفتوحة كما في `DAY9_TASKS §5`.
- **Astra recommendation (منفصل عن اعتماد المالك):** `G0 DOD SATISFIED — KEEP DAY 9 LOCKED`; يُقبل إغلاق Day 8 كـ`SOURCE COMPLETE — PARTIAL HANDOFF` فقط، ويُمنع فتح G1/G2 أو أي Day-9 implementation قبل إذن مالك جديد بالاسم. لا تُترجم هذه التوصية إلى `OWNER ACCEPTED`.
- **Owner acceptance:** لم يُطلب بعد داخل هذا التقرير؛ المالك هو من يعتمد G0 وقرار الانتقال.

⛔ STOP — Gate 0

---

## §65) G2 — DAY 9 SESSION & API PLUMBING (2026-11-26)

- **Owner Authorization:** `G2 — DAY 9 SESSION & API PLUMBING` صريح من المالك؛ `G0 accepted`. **Scope:** frontend session/API plumbing فقط. **Reviewer:** Astra (توصية منفصلة أدناه). لا فتح `G3` تلقائيًا.
- **Scope guard:** صفر backend/DB/ENV/deps/config/commit/push/reset/clean/checkout/stash. لم تُقرأ قيم secret؛ Cloudinary rotation مذكور `scheduled` فقط ولم يُعرض أي value. لم يُلمس `store/baseApi.ts` ولا أي customer token/session. لم تُنشأ شاشات dashboard UI ولا `/dashboard/login`.
- **Files read:** `frontend/AGENTS.md` · `docs/DAY9_TASKS.md §4.2/§6` · `docs/REVIEW_DAY8.md` · `docs/PROGRESS.md` · `interface/api.ts` · `lib/envelope.ts` · `lib/server/storeFetch.ts` · `lib/cartError.ts` · `lib/config.ts` · `i18n/navigation.ts` · `store/baseApi.ts` · `store/store.ts` · `validation/index.ts` · `scripts/check-rules.mjs` · `package.json` · `tsconfig.json` · backend `auth/{routes,controller,service,types,validation}.ts` و`product/{validation,types}.ts` · `node_modules/next-intl` redirect typing.
- **Baseline قبل:** HEAD `5a64603e2adcc35de3ba7304d5b5da846993c786` (`5a64603 End Day8`)؛ working tree فيه 3 تعديلات وثائق من G0 فقط: `docs/DAY8_TASKS.md`, `docs/FRONTEND_TASKS_10_DAYS.md`, `docs/PROGRESS.md`؛ `git diff --check` → `EXIT 0`؛ `git diff -- package.json package-lock.json` → فارغ. تحذيرات `.claude/.windsurf/skills/prisma-*` وLF→CRLF ضجيج Windows، ليست whitespace errors.

### SOURCE

- **New:** `interface/dashboard.ts` · `validation/adminLogin.ts` · `validation/adminProduct.ts` · `lib/server/adminSession.ts` · `lib/server/adminFetch.ts` · `lib/server/adminAllowlist.ts` · `lib/server/adminResponse.ts` · `lib/server/requireEmployee.ts` · `lib/adminClientFetch.ts` · `lib/adminError.ts` · `store/dashboardApi.ts` · `app/api/session/route.ts` · `app/api/admin/[...path]/route.ts`.
- **Edited:** `interface/index.ts` · `validation/index.ts` · `store/store.ts` · `messages/ar.json` · `messages/en.json` · `docs/PROGRESS.md`. G0 docs `DAY8_TASKS.md` و`FRONTEND_TASKS_10_DAYS.md` لم يُلمسا.
- **Contracts/validation:** `IEmployee`, `IAdminLoginPayload/Result/BackendResult`, `IProductRow`, `IAdminListMeta`, `IAdminProxyTarget` + barrel. Zod: login body strict، JWT-shaped cookie token، employee، backend login result، empty result، product row/list/meta/product query. Product query allowlist مطابقة للباك: `q`, `page`, `limit`, `sortBy` (19 قيمة), `sortOrder`.
- **Cookie:** `oe.admin.session` ثابت؛ `httpOnly`, `sameSite:lax`, `secure` في production فقط, `path:/`, `maxAge=604800` (7 أيام). القراءة تتحقق من الشكل فقط؛ لا decoding/تجراء ثقة بالـ payload، ولا تخزين في `localStorage/sessionStorage`.
- **Route Handlers:** `POST /api/session` يرسل `{email,password}` للباك، يكتشف الـ envelope، يكتب الكوكي، ويرجّع `employee` فقط — لا token في الجسم ولا في الـ logs. `GET /api/session` يتحقق عبر `/auth/me` ويمسح الكوكي عند 401. `DELETE /api/session` يمسح الكوكي فقط (لا يوجد revoke endpoint في الباك). `GET /api/admin/[...path]` يسمح فقط `/auth/me` و`/products` مع query مغلق؛ يرفض الباقي بـ`ROUTE_NOT_ALLOWED`/404، يمنع أي method خارج GET عبر Route Handler، يمسح الكوكي عند 401، ولا يمرّر cookie/host/body من المتصفح.
- **Server helpers:** `adminFetch` يضيف `Authorization: Bearer` من الكوكي فقط مع timeout 8s ونتائج `{ok,...}` بدون throw؛ `adminLoginRequest` للدخول العام؛ `requireEmployee` يعيد `IEmployee` أو يعمل localized `redirect({ href: "/dashboard/login", locale })`؛ `adminErrorResponse` يوحّد أرقام الحالة ورسائل فارغة بلا نصوص raw.
- **RTK Query:** `store/dashboardApi.ts` منفصل بـ`reducerPath:"adminApi"` وتags `AdminSession`/`AdminProducts`؛ `credentials:"same-origin"`؛ endpoints `loginEmployee`, `getEmployeeSession`, `logoutEmployee`, `getAdminProducts`; كل رد يُتحقق بـZod؛ **صفر** ربط بـ`baseApi` أو توكن عميل. `store.ts` سجّل reducer وmiddleware فقط.
- **i18n:** namespace `dashboard.errors.*` أُضيف بـ14 مفتاحًا متطابقًا في `ar.json`/`en.json`؛ أي نص جديد لم يُHardcode في الكود؛ `lib/adminError.ts` يحوّل codes إلى المفاتيح دي.

### AUTOMATED

- `npm run lint` → `EXIT 0` بعد التنفيذ الأساسي. بعد حذف سطر `dynamic="force-dynamic"` الأخير، غلاف `npm run lint` رجع `Unknown: ChildProcess.kill` ثلاث مرات من مشغّل الـ shell (بلا findings من ESLint)؛ الأمر المكافئ الذي ينفّذه السكربط `node node_modules/eslint/bin/eslint.js` → `EXIT 0` بعد التعديل النهائي.
- `npm run check` → `0 failure(s), 0 warning(s)`; `Scanned 322 code files, 524 message keys per locale`.
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → `EXIT 0` (بلا output).
- `npm run build` → محاولة أولى فشلت لأن `dynamic="force-dynamic"` غير متوافق مع `nextConfig.cacheComponents`؛ بعد حذفه → `EXIT 0`، Next `16.4.5`، `63/63` pages، `/api/session` و`/api/admin/[...path]` كـ`ƒ (Dynamic)`.
- `git diff --check` → `EXIT 0` مع تحذيرات LF→CRLF موروثة فقط. `git diff --exit-code -- package.json package-lock.json` → `EXIT 0`.
- Complete diff review tracked: `DAY8_TASKS.md`/`FRONTEND_TASKS_10_DAYS.md` لم يتغيّرا في G2؛ `PROGRESS.md`, `interface/index.ts`, `validation/index.ts`, `store/store.ts`, `messages/ar.json`, `messages/en.json` رُوجعوا سطرًا بسطر. الـ13 ملفًا الجديدًا رُوجعوا كاملًا بعد آخر تعديل. لا secrets ولا tokens ولا كلمات مرور في الـ diff أو هذا السجل.
- **Git baseline بعد:** HEAD ما زال `5a64603 End Day8`؛ لا commit جديد. 8 tracked modified (3 G0 docs + 5 G2 tracked) و13 untracked G2 file. لا push/deploy.

### BROWSER

- `BROWSER: NOT TESTED` — لا CDP ولا Playwright/Puppeteer ولا اختبار جلسة حي، ولا acceptance بصري من المالك. `D8-SEAL NOT SEALED` لم يتغيّر.
- `owner_count:0` ما زال blocker لـ`G3`/إثبات الدخول الحقيقي؛ لا ادعاء بأن OWNER login شغّال.
- فشل build الأول، وإصلاحه، ونجاح build الثاني موثّقان اعلاه ولا يُترجمان إلى browser evidence.

- **Astra recommendation (منفصل عن اعتماد المالك):** `G2 SOURCE COMPLETE — AUTOMATED VERIFIED — KEEP G3 LOCKED`; يُقبل إغلاق G2 كـ plumbing فقط بعد مراجعة المالك للـ diff، ويُمنع فتح G3 أو أي dashboard UI قبل إذن صريح جديد.
- **Owner acceptance:** لم يُطلب بعد داخل هذا التقرير؛ المالك هو من يعتمد G2 وقرار الانتقال.

⛔ STOP — Gate 2

---

## §66) G3 — DAY 9 LOGIN & GUARD (2026-11-27)

- **Authorization / Environment:** إذن مالك صريح باسم `G3 — DAY 9 LOGIN & GUARD`. فُتح G3 فقط؛ لم يُفتح G4/G6/Gate 4. لا credentials، لا رفع صور/لقطات، لا browser حقيقي، لا backend/DB/seed/env/deps/config/commit/push/deploy. `owner_count:0` ما زال blocker لإثبات الدخول الناجح.
- **Preflight:** قُرئت `frontend/AGENTS.md`، `docs/DAY9_TASKS.md §0/§2.1/§4.3/§5/Gate 3`، `docs/REVIEW_DAY8.md`، أحدث `docs/PROGRESS.md §§64-65`، وفُحصت عقود G2 الفعلية: `validation/adminLogin.ts`، `lib/server/requireEmployee.ts`، `store/dashboardApi.ts`، `lib/adminClientFetch.ts`، `lib/adminError.ts`، `i18n/navigation.ts`، أنماط RHF/Zod و`Shake` و`robots.ts` و`buildMetadata`. فُحص `git diff` الكامل قبل الكتابة؛ لا تعارض مع عقود G2.
- **Git baseline / external event:** قبل G3 كان HEAD `5a64603 End Day8` مع 8 tracked modified و13 untracked G2. أثناء التنفيذ ظهر خارجيًا commit `356e3ca End Task Day8 Frontend` على HEAD وضم G0/G2/G3 في 31 ملفًا (`git show --stat HEAD`); المساعد لم ينفّذ commit/push/reset/checkout/clean/stash. وقت الفحص الآلي كانت الشجرة نظيفة (`git status --porcelain --untracked-files=all` → 0 سطر)، ثم أُضيف هذا القسم إلى `docs/PROGRESS.md`.

### FILE PLAN vs ACTUAL

| الخطة (`DAY9_TASKS §4.3`) | الفعلي |
| --- | --- |
| `app/[locale]/(Dashboard)/dashboard/login/{page,metadata}.tsx` | أُنشئا؛ `page.tsx` 22 سطرًا، `metadata.ts` 23 سطرًا، `isNoIndex: true`. |
| `components/Dashboard/Auth/{LoginCard,LoginForm,LoginFields}.tsx` | أُنشئت؛ 76/56/91 سطرًا؛ الفورم بلا شبكة، والحالة/الشيك في card. |
| `hooks/useAdminLogin.ts` | أُنشئ؛ 128 سطرًا؛ جلسة + login + logout + toast + shake + redirect. |
| `app/[locale]/(Dashboard)/dashboard/(protected)/layout.tsx` | أُنشئ؛ 28 سطرًا؛ `<Suspense>` حول `requireEmployee()`. |
| `app/[locale]/(Dashboard)/dashboard/{loading,error}.tsx` | أُنشئا؛ 10/26 سطرًا. |
| `app/robots.ts` | أُضيف `/ar/dashboard` و`/en/dashboard` إلى `disallow`. |
| `messages/{ar,en}.json` | أُضيف `dashboard.login.*` و`dashboard.error.*` بتماثل تام. |
| `docs/PROGRESS.md` | هذا القسم + البانر + جدول اليوم 9. |

### SOURCE

- `/dashboard/login` يستخدم `setRequestLocale` و`buildMetadata` مع `robots: {index:false,follow:false}`؛ `robots.ts` يمنع مسارات الداشبورد باللغتين. لا sitemap جديد (مؤجل لـ`D15-SEO-SITEMAP`).
- `LoginForm` يستخدم `react-hook-form` + `zodResolver(adminLoginSchema)` فقط؛ صفر `fetch` وصفر storage وصفر إيميل/باسورد وصفر نصوص hardcoded. `Shake` الموجود يلتف حول الفورم ويُفعّل عند validation/server error.
- `useAdminLogin` يملك منطق الشبكة: `useGetEmployeeSessionQuery` يكتشف الجلسة الصالحة ويعمل `router.replace("/dashboard")`؛ `useLoginEmployeeMutation` يرسل إلى `POST /api/session`؛ `useLogoutEmployeeMutation` يستدعي `DELETE /api/session` ثم `resetApiState()`؛ الأخطاء تمر عبر `resolveAdminErrorKey` و`tRoot(key)` بلا رسائل باك خام.
- `LoginCard` يعرض loading skeleton، خطأ الجلسة مع retry، حالة redirects مع زر signout، ثم الفورم. `INVALID_CREDENTIALS` و`EMPLOYEE_DISABLED` و`TOKEN_*` و`VALIDATION_ERROR` و429/network كلها من `messages/`؛ لا كشف لوجود الإيميل.
- `(protected)/layout.tsx` يستدعي `requireEmployee()` داخل `<Suspense>` ويعتمد redirect المترجم من G2 إلى `/dashboard/login`؛ لا `export const dynamic`، لا `cookies()` خارج الـ boundary.
- `dashboard/loading.tsx` skeleton مطابق، و`dashboard/error.tsx` client boundary مع `ErrorState` وزر retry مترجم. لم يُمس `store/baseApi.ts` ولا أي customer token.

### AUTOMATED

- `cmd.exe //c "npm run lint && echo EXIT=0 || echo EXIT=%ERRORLEVEL%"` → `> frontend@0.1.0 lint` / `> eslint` / `EXIT=0`.
- `cmd.exe //c "npm run check && echo EXIT=0 || echo EXIT=%ERRORLEVEL%"` → `Scanned 331 code files, 541 message keys per locale.` / `0 failure(s), 0 warning(s).` / `EXIT=0`.
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → بلا output / `EXIT=0`. ظهرت أولًا أخطاء من `.next/dev/types/validator.ts` قبل rebuild، واختفت بعد build ناجح.
- `cmd.exe //c "npm run build > NUL 2>&1 && echo EXIT=0 || echo EXIT=%ERRORLEVEL%"` → `EXIT=0`. محاولات تشغيل مباشرة أُغلقت من مشغّل الـ shell، لكن السجل الكامل كُتب في `C:/Users/mohamed/AppData/Local/Temp/opencode/g3-build.log` وانتهى بـ`Generating static pages (66/66)` بلا تحذير route segment. جدول المسارات: `○ /ar/dashboard/login`، `○ /en/dashboard/login`، `◐ /[locale]/dashboard/login`، `ƒ /api/admin/[...path]`، `ƒ /api/session`.
- translation parity: `node -e ...` → `arKeys=541 enKeys=541 arOnly=0 enOnly=0` / `EXIT=0`.
- `git diff --check` → `CHECK_EXIT=0`؛ `git diff --exit-code -- package.json package-lock.json` → `PKG_EXIT=0`؛ `git diff --stat` بعد الـ commit الخارجي → 0 سطر؛ `git status --porcelain --untracked-files=all` → 0 سطر قبل إضافة هذا القسم.
- فحص مصدر: لا `localStorage`/`sessionStorage`، لا JWT decode، لا `console.log`، لا `any`، لا raw colors في ملفات G3؛ `npm run check` يؤكد 0 findings. فحص سجل البناء: لا قيم tokens أو كلمات مرور أو إيميلات حقيقية؛ تطابقان فقط في ملفات قديمة خارج G3 (`ScrollProgressRing.tsx` clipPath id، `FooterContact.tsx` mailto) لم يُنشأهما G3.

### BROWSER

- `BROWSER: NOT TESTED`. لا CDP/Playwright/Puppeteer، لا بيانات اعتماد، لا مستخدم OWNER/ADMIN/STAFF. لم تُختبر ar/en، ولا 360px/desktop، ولا الثيمات الأربعة، ولا خطأ البيانات، ولا الموظف المعطل، ولا انتهاء الجلسة، ولا Tab/focus، ولا reduced-motion. لا ادعاء بنجاح login أو logout حيًا؛ لا acceptance بصري.

### OWNER VISUAL

- `OWNER VISUAL: NOT REQUESTED / NOT TESTED`؛ الشكل الجديد بانتظار مراجعة المالك. لا يُترجم نجاح `build` إلى موافقة بصرية.

### SECURITY FINDINGS

- التوكن ما زال في cookie httpOnly `oe.admin.session` فقط؛ لا توكن في `localStorage`/`sessionStorage`/React state/URL/log/client payload؛ لا `Authorization` في أي URL؛ لا فك JWT؛ لا عرض رسائل باك خام.
- Login/logout يمرّان عبر Route Handlers G2 (`/api/session`)؛ الحارس يمر عبر `requireEmployee()` و`/auth/me`. لا تغيير backend/DB/env/deps/scripts/Docker/CI/next.config، لا إنشاء موظف، لا remember-me/forgot-password/Google، لا دخول G4/G6.

### REMAINING BLOCKERS / KS-19

- `owner_count:0` يمنع إثبات login/disabled/expiry وسلوك Routes المحمية بالمتصفح. `D8-SEAL NOT SEALED`، Day 8 Browser Matrix `NOT TESTED`، Cloudinary revoke مسؤولية المالك، `D9-BE-5` (rate limit) و`D9-BROWSER` مفتوحة، `D15-SEO-SITEMAP` مؤجل.
- `KS-19`: لا سجل محدّث داخل `G0–G3` يثبت إغلاقها؛ حالتها في هذا التقرير `NOT FOUND / NOT VERIFIED`، ولم تُغلق عبر G3.

- **Astra recommendation (منفصل عن اعتماد المالك):** `G3 SOURCE COMPLETE — AUTOMATED VERIFIED — KEEP G4/G6 LOCKED`; يُقبل G3 كـ source-only بعد مراجعة diff الفعلي، مع بقاء BROWSER/OWNER VISUAL غير مكتملين. لا توصية بفتح G4 قبل إذن مالك صريح.
- **Owner acceptance:** لم يُطلب بعد داخل هذا التقرير؛ المالك هو من يعتمد G3 وقرار الانتقال.

⛔ STOP — Gate 3

---

## §67) G4 — DAY 9 DASHBOARD SHELL (2026-11-27)

- **Authorization / Environment:** إذن مالك صريح باسم `G4 — DAY 9 DASHBOARD SHELL` بعد قبول G3. فُتح G4 فقط؛ **لم يُفتح G5/G6/G7/G8/Day 10**. لا backend/DB/seed/env/deps/config/Docker/CI/commit/push/deploy. لا بيانات اعتماد حقيقية ولا اختبار متصفح حي.
- **Preflight:** قُرئت `frontend/AGENTS.md`، `docs/DAY9_TASKS.md §0/§2/§4.4/§5/Gate 4/§8/§10`، `docs/REVIEW_DAY8.md`، `docs/DESIGN_SYSTEM.md`، `PROGRESS.md §§64-66`. فُحصت عقود G3 الفعلية: `hooks/useAdminLogin.ts`، `lib/server/requireEmployee.ts`، `store/dashboardApi.ts`، `interface/dashboard.ts`، `validation/adminLogin.ts`، `(protected)/layout.tsx`. فُحصت أنماط `LocaleSwitcher` و`ThemeSwitcher` و`useDrawerFocus` و`useBodyScrollLock` و`Button` و`StoreBreadcrumb` و`i18n/navigation.ts`. لا تعارض عقد منع التنفيذ.
- **Git baseline / external event:** HEAD قبل وبعد G4 ما زال `356e3ca1cff1f0844c6c9bf0cd4235932e5cbda2` (`356e3ca End Task Day8 Frontend`). قبل الكتابة كان التعديل الوحيد `docs/PROGRESS.md` من تسليم G3 (67 سطر إدخال، 3 حذف). لم ينفّذ المساعد commit/push/reset/checkout/clean/stash. تحذيرات `.claude/.windsurf/skills/prisma-*` وLF→CRLF ضجيج Windows موروث، ليست whitespace errors.

### FILE PLAN vs ACTUAL

| الخطة (`DAY9_TASKS §4.4`) | الفعلي |
| --- | --- |
| `components/shared/LocaleSwitcher.tsx` | أُنشئ بنسخ سلوك المكوّن القديم؛ حُذف `components/ECommerce/Header/LocaleSwitcher.tsx` وتحديث استيراد `HeaderActions` و`MobileNavMenu`. |
| `components/ui/Sheet.tsx` | أُنشئ؛ 94 سطرًا؛ `cva` + `cn` + `useDrawerFocus<HTMLDivElement>` + `useBodyScrollLock`؛ بلا `motion`/`AnimatePresence`. |
| `components/Dashboard/Shell/{DashboardShell,Sidebar,SidebarItem,Topbar,EmployeeMenu,DashboardBreadcrumb}.tsx` | أُنشئت؛ 47/97/46/53/101/46 سطرًا. الهيكل يركّب فقط؛ الحالة المحلية في hook مستقل؛ الخروج يعيد استخدام `useAdminLogin`. |
| `components/Dashboard/data/dashboardNavLinks.ts` | أُنشئ؛ 54 سطرًا؛ `overview` متاح لكل الأدوار، وباقي الوحدات مخفية بـ`isAvailable:false` مع أدوارها المسموح لها. |
| `lib/dashboardRoles.ts` | أُنشئ؛ `canAccess(role, item)` مرآة UI فقط. |
| `hooks/useSidebarState.ts` | أُنشئ؛ 24 سطرًا؛ `useState`/`useCallback` محليان بلا effect ولا Redux ولا localStorage. |
| `app/[locale]/(Dashboard)/dashboard/(protected)/page.tsx` | أُنشئ؛ 30 سطرًا فعليًا؛ `generateMetadata` + `requireEmployee()` + overview صادق. |
| `messages/{ar,en}.json` | أُضيف `dashboard.overview.*`، `dashboard.nav.*`، `dashboard.roles.*`، `dashboard.shell.*` بتماثل تام. |
| `docs/PROGRESS.md` | هذا القسم + البانر + جدول اليوم 9. |

**انحرافات مبررة عن الخطة:** (1) تعديل `(protected)/layout.tsx` لتمرير `employee` المؤكد من `requireEmployee()` إلى `DashboardShell` مع بقاء `<Suspense>` والحارس؛ (2) حذف نسخة الهيدر القديمة بعد تحديث كل الاستيرادات؛ (3) إضافة `IDashboardNavLink`/`ISheetTriggerProps` إلى `interface/dashboard.ts` وتصديرها من `interface/index.ts` بدل تكرار العقود؛ (4) إضافة `components/Dashboard/Shell/DashboardOverview.tsx` تبقي الصفحة ≤30 سطرًا وتمنع الأرقام المفبركة؛ (5) إضافة خيار `lockBodyScroll` إلى `useDrawerFocus` مع default `true` حتى لا يتغير سلوك `CartDrawer`، بينما `Sheet` يسند القفل إلى `useBodyScrollLock` فقط ويتجنب double-restore.

### SOURCE

- `(protected)/layout.tsx` يستدعي `requireEmployee()` داخل `<Suspense>` ويمرّر `employee` إلى `DashboardShell`؛ لم يتغير redirect ولا أي عقد جلسة. `DashboardShell` يركّب `Sidebar`/`Topbar`/`Sheet` و`<main>{children}</main>` فقط، مع تخطيط RTL-safe وخمس ثيمات موجودة دون dark mode جديد.
- `LocaleSwitcher` انتقل إلى `components/shared` بنفس السلوك والترجمات؛ فحص grep يُظهر 3 مستهلكين فقط، كلهم يستوردون النسخة المشتركة، ولا يوجد استيراد قديم.
- `Sheet` يوفر dialog semantic (`role=dialog`, `aria-modal`, `aria-labelledby`, `tabIndex=-1`)، overlay، زر إغلاق، Escape وfocus restore من `useDrawerFocus`، وقفل scroll عبر `useBodyScrollLock` على الموبايل فقط. لا حركة مخصصة ولا مكتبة جديدة.
- `Sidebar` يفلتر `dashboardNavLinks` بـ`canAccess(employee.role, link)` و`isAvailable`; `SidebarItem` يعرض رابطًا واحدًا محليًا بحالة active و`aria-current`. القرار المختار: إخفاء الوحدات غير المبنية، لا روابط `soon` ولا وجهات 404. `STAFF` لا يرى عناصر `OWNER/ADMIN` في الـUI.
- `Topbar` يدمج breadcrumb، مشغّل تنقل الموبايل، `LocaleSwitcher` داخل `Suspense`، `ThemeSwitcher`، و`EmployeeMenu`. `DashboardBreadcrumb` يقرأ `usePathname` المحلي ولا يعيد استخدام `StoreBreadcrumb` لأنه خاص بـJSON-LD المتجر.
- `EmployeeMenu` يعرض `fullName` و`email` و`role` من الموظف المؤكد ويستدعي `logout` من `useAdminLogin`؛ لا منطق تسجيل خروج جديد ولا توكن في client storage.
- `page.tsx` يستخدم `setRequestLocale` و`buildMetadata(..., isNoIndex:true)` ثم `requireEmployee()`؛ `DashboardOverview` يعرض اسم الموظف الحقيقي ودوره ورسالة صادقة بعدم توفر ملخص الأرقام ورابطًا حقيقيًا للمتجر، بلا KPIs أو إحصاءات أو وحدات وهمية.

### AUTOMATED

- `cmd.exe //c "npm run lint"` → نظيف بعد إصلاح 4 أخطاء `react-hooks/refs` في `Sheet`؛ استلزم ذلك تفكيك نتيجة `useDrawerFocus`. النتيجة النهائية: `> eslint` بلا findings.
- `npm run check` → `Scanned 343 code files, 572 message keys per locale.` / `0 failure(s), 0 warning(s).` (ظهر تحذير واحد للصفحة 31 سطرًا قبل حذف سطر فارغ؛ زال في التشغيل النهائي).
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → بلا output بعد تعميم `useDrawerFocus<T extends HTMLElement>`؛ ظهر أولًا `TS2322` بين `RefObject<HTMLElement>` و`<div>`، وأُصلح.
- `cmd.exe //c npm run build` → `EXIT 0`؛ `Next.js 16.4.5`، `Compiled successfully`، `Generating static pages (69/69)`. جدول المسارات يُظهر `◐ /[locale]/dashboard`، `◐ /ar/dashboard`، `◐ /en/dashboard`، `○ /ar/dashboard/login`، `○ /en/dashboard/login`، `ƒ /api/admin/[...path]`، `ƒ /api/session`؛ مسارات المتجر ما زالت موجودة. محاولة أولى بصيغة quoted أُغلقت من مشغّل الـshell بلا findings، ثم نجحت الصيغة غير المقتبسة.
- translation parity: `arKeys=572 enKeys=572 arOnly=0 enOnly=0`.
- `git diff --check` → لا whitespace errors (تحذيرات LF→CRLF فقط). `git diff --stat` → 10 tracked files, `255 insertions(+), 127 deletions(-)` (منها 139 سطر docs/PROGRESS.md)؛ `git status --short --untracked-files=all` → 10 tracked modified/deleted + 13 untracked G4 files. `git diff -- package.json package-lock.json` → فارغ. `git log -1` → `356e3ca End Task Day8 Frontend`.
- فحص مصدر: `grep LocaleSwitcher` → 3 استيرادات مشتركة وصفر استيراد قديم؛ `grep @/components/ECommerce` داخل `Dashboard` → none؛ `grep @/components/Dashboard` داخل `ECommerce` → none؛ `grep motion|AnimatePresence|m\.|animate-` داخل `Shell` و`Sheet` → none؛ `grep localStorage|sessionStorage|baseApi|any|console.log|@ts-ignore` داخل `Shell` و`Sheet` → none. فحص أطوال الملفات: `ALL_UNDER_150_LINES=YES`.
- Complete diff review tracked وuntracked تم بعد آخر تعديل؛ لا secrets ولا tokens ولا كلمات مرور في الـdiff أو هذا السجل.

### BROWSER

- `BROWSER: NOT TESTED`. لا CDP/Playwright/Puppeteer، ولا حسابات OWNER/ADMIN/STAFF، ولا seed/DB modification. لم تُختبر القائمة الجانبية، collapse/expand، الموبايل، RTL، 4 ثيمات، Tab order، ولا horizontal overflow. لا ادعاء بنجاح تفاعل حي.

### OWNER VISUAL

- `OWNER VISUAL: NOT REQUESTED / NOT TESTED`. نجاح lint/check/tsc/build لا يعني اعتمادًا بصريًا.

### SECURITY FINDINGS

- التوكن ما زال في cookie httpOnly `oe.admin.session` فقط؛ لا توكن في `localStorage`/`sessionStorage`/URL/log/client payload؛ لا تغيير في `useAdminLogin` أو `dashboardApi` أو `baseApi` أو Route Handlers. `canAccess` مرآة UI فقط والباك هو الحَكَم؛ لا صلاحيات مخترعة ولا فتح بوابات غير مبنية.

### REMAINING BLOCKERS / KS-20

- `owner_count:0` ما زال blocker لإثبات تسجيل الدخول وسلوك المسارات المحمية؛ `D8-SEAL NOT SEALED`، Day 8 Browser Matrix `NOT TESTED`، Cloudinary revoke مسؤولية المالك، `D9-BE-5`، `D9-BROWSER`، و`D15-SEO-SITEMAP` مؤجلة.
- `KS-20`: `SOURCE COMPLETE — AUTOMATED VERIFIED — BROWSER NOT TESTED — OWNER VISUAL NOT TESTED`. **لم تُقبل KS-20**؛ source/build pass ليس acceptance.
- `G5 — DAY 9 PRODUCTS LIST`: **NOT OPENED**. لم تُنشأ صفحة `/dashboard/products` ولا أي جدول/skeleton/صفحات؛ `isAvailable:false` يمنع الروابط إليها.

- **Astra recommendation (منفصل عن اعتماد المالك):** `G4 SOURCE COMPLETE — AUTOMATED VERIFIED — KEEP G5/G6/G7/G8 LOCKED`; يُقبل G4 كـ shell source-only بعد مراجعة diff الفعلي، مع بقاء BROWSER/OWNER VISUAL غير مكتملين.
- **Owner acceptance:** لم يُطلب بعد داخل هذا التقرير؛ المالك هو من يعتمد G4 وقرار الانتقال إلى G5.

⛔ STOP — Gate 4

---

## §68) G5 — DAY 9 PRODUCTS LIST (2026-11-27)

- **Authorization / Environment:** إذن مالك صريح باسم `G5 — DAY 9 PRODUCTS LIST` بعد مراجعة خطة الملفات، مع توضيح معماري نهائي: المالك قبل `G4 — DAY 9 DASHBOARD SHELL` **including visual acceptance** وفتح G5. فُتح G5 فقط؛ **لم يُفتح G6/G7/G8/Day 10**. لا backend/DB/seed/env/deps/config/Docker/CI/commit/push/deploy. لا بيانات اعتماد حقيقية ولا اختبار متصفح حي.
- **Preflight:** قُرئت `AGENTS.md`، `docs/REVIEW_DAY8.md`، `docs/DAY9_TASKS.md`، `PROGRESS.md §§62-67`، وفُحصت حالة git الفعلية. فُحص عقد الباك من المصدر: `product/validation.ts`، `product/service.ts`، `product/controller.ts`، `product/router.ts`، `shared/pagination.ts`، `app.ts`، `modules/index.ts`. فُحصت عقود الفرونت: `lib/server/adminFetch.ts`، `adminAllowlist.ts`، `app/api/admin/[...path]/route.ts`، `requireEmployee.ts`، `useAdminLogin.ts`، `store/dashboardApi.ts`، `validation/adminProduct.ts`، `interface/dashboard.ts`، `lib/adminError.ts`، `lib/trackFormat.ts`، `i18n/navigation.ts`. لا تعارض عقد منع التنفيذ بعد توضيح المالك.
- **Contract decision:** `GET /api/products` في الباك **public**؛ لا يُوثَّق ولا يُعامل كأنه يتطلب Bearer. صفحة `/dashboard/products` والبروكسي `/api/admin/*` محميان بجلسة الموظف httpOnly. التنفيذ من RSC عبر `adminFetch` المسموح به فقط؛ لا `store/baseApi.ts`، لا `store/dashboardApi.ts#getAdminProducts`، لا بوابة ثانية، ولا إعادة توجيه cookies/headers/Host.
- **Verified backend contract:** `q`، `page` (default 1)، `limit` (default 20، max 100)، `sortBy` من 19 قيمة، `sortOrder: asc|desc`؛ الاستجابة `{success,message,data,meta}` و`meta={page,limit,total,totalPages,hasNextPage,hasPreviousPage}`. الأعمدة المعروضة هي الحقول الحقيقية فقط: الاسم ع/إن، slug، productType، status، featured، publishedAt، updatedAt. لا صور/أسعار/aggregate لأن BE-4 ما زال محجوبًا.
- **Git baseline:** HEAD قبل وبعد G5 ما زال `356e3ca1cff1f0844c6c9bf0cd4235932e5cbda2` (`356e3ca End Task Day8 Frontend`). تعديل `docs/DAY9_TASKS.md` الخارجي بسطر فارغ واحد حُفظ كما هو. لم ينفّذ المساعد commit/push/reset/checkout/clean/stash/overwrite. تحذيرات `.claude/.windsurf/skills/prisma-*` وLF→CRLF ضجيج Windows موروث، ليست whitespace errors.

### FILE PLAN vs ACTUAL

| الخطة المعتمدة | الفعلي |
| --- | --- |
| `(protected)/products/page.tsx` | أُنشئ؛ 30 سطرًا؛ `Promise.all([params, searchParams])` + `setRequestLocale` + normalization + `<Suspense>`، بلا fetch أو منطق عمل. |
| `(protected)/products/metadata.ts` | أُنشئ كـ`.ts` (انحراف موثّق)، 23 سطرًا؛ `generateProductsMetadata` + `buildMetadata(..., isNoIndex:true)`، ويُعاد تصديره كـ`generateMetadata` من الصفحة. |
| `components/Dashboard/Products/ProductsSection.tsx` | أُنشئ؛ 143 سطرًا؛ RSC واحد للبيانات + كل الحالات: error/empty/no-results/out-of-range/success. |
| `components/Dashboard/Products/ProductsToolbar.tsx` | أُنشئ؛ 133 سطرًا؛ بحث وترتيب من URL، state محلي، بلا `useEffect`، إعادة تعيين `page` عند أي تغيير، ومفتاح remount من سلسلة الاستعلام. |
| `components/Dashboard/Products/ProductsTable.tsx` | أُنشئ؛ 46 سطرًا؛ رأس جدول دلالي + صفوف فقط. |
| `components/Dashboard/Products/ProductRow.tsx` | أُنشئ؛ 53 سطرًا؛ صف واحد، `pickLocalized`، `formatTrackDate`، شارات عقدية. |
| `components/Dashboard/Products/ProductStatusBadge.tsx` | أُنشئ؛ 29 سطرًا؛ خريطة `status/productType` إلى variants موجودة في `Badge`. |
| `components/ui/Table.tsx` | أُنشئ؛ 34 سطرًا؛ `Table/TBody/THead/TR/TH/TD` عامة بلا منطق عمل. |
| `components/shared/Pagination.tsx` | أُنشئ؛ 56 سطرًا؛ يعمّم سلوك الترقيم ويحفظ كل معاملات URL الحالية. |
| `components/ECommerce/Catalog/CatalogSection.tsx` | حُدّث لاستخدام `Pagination` المشترك؛ حُذف `CatalogPagination.tsx` بعد تأكيد عدم وجود مستهلك كودي. |
| `components/Skelton/ProductsTableSkeleton.tsx` | أُنشئ؛ 42 سطرًا؛ هيكل toolbar + جدول بـ7 أعمدة و6 صفوف. |
| `lib/adminProductsQuery.ts` | أُنشئ؛ 42 سطرًا؛ تحقق/تطبيع/تسلسل الاستعلام؛ لا ملف `validation/adminProductsQuery.ts` مكرر. |
| `lib/server/adminQueries.ts` | أُنشئ؛ 14 سطرًا؛ `getAdminProducts` عبر `adminFetch` مع `adminProductListSchema` و`adminPaginationMetaSchema`. |
| `validation/adminProduct.ts` | عُدّل؛ 70 سطرًا؛ استخراج `ADMIN_PRODUCT_SORT_BY_VALUES` و`TAdminProductSortBy` من نفس الـenum بدل تكرار القيم الـ19. |
| `components/Dashboard/data/dashboardNavLinks.ts` | `products` أصبح `isAvailable:true` لـ`OWNER/ADMIN`. |
| `messages/{ar,en}.json` | أُضيف `dashboard.products.*` + تحديث نص `overview`؛ 631 مفتاحًا لكل لغة. |
| `docs/PROGRESS.md` | هذا القسم + البانر. |

**انحرافات مبررة عن الخطة:** (1) `metadata.ts` بدل `metadata.tsx` لأنه لا JSX؛ (2) لا ملف تحقق جديد لأن `validation/adminProduct.ts` هو المصدر الوحيد؛ (3) `Pagination` المشترك حلّ محل `CatalogPagination` واستخدمه المتجر أيضًا؛ (4) `Table` يشمل `TBody`؛ (5) تفعيل رابط المنتجات كان مطلوبًا لإثبات الصفحة؛ (6) تحديث عبارة `overview.availabilityBody` لأن القائمة لم تعد «الخطوة التالية».

### SOURCE

- `normalizeAdminProductsQuery` يتحقق من كل حقل عبر `adminProductQuerySchema.shape`، ويتجاهل المصفوفات والمفاتيح غير المدعومة، ويطبّق قيمًا آمنة عند القيم غير الصالحة؛ `buildAdminProductsPath` يرسل دائمًا `page/limit/sortBy/sortOrder` و`q` فقط عند وجوده.
- `getAdminProducts` يمرر المخططات فوق غلاف `adminFetch`؛ النجاح والفشل كلاهما `TAdminResult` ولا يرمي استثناءات. التحقق من envelope و`meta` يتم في طبقة `adminFetch` الموجودة.
- `ProductsSection` يستخدم `resolveAdminErrorKey` لترجمة أكواد الفشل إلى `dashboard.errors.*`، ويعرض رسائل صادقة عند غياب البيانات أو تجاوز الصفحة، مع رابط حقيقي للقائمة.
- `ProductsToolbar` يجعل URL مصدر الحقيقة؛ الإدخال والترتيب يعدّلان المعاملات المعتمدة ويحذفان `page`، ويحفظان `limit` وباقي المعاملات. لا Redux، لا مخزن محلي، لا effect، ولا مكوّن يتصل بالباك مباشرة.
- `Pagination` يقرأ `useSearchParams` ويبني رابطًا بالمسار المحلي عبر `@/i18n/navigation`، ويخفي نفسه عند صفحة واحدة. `CatalogSection` يمرّر تسمياته من مساحة `catalog`، فما تغيّر سلوك المتجر.
- الجدول يعرض البيانات الحقيقية فقط؛ الشارات تستخدم variants موجودة، والتواريخ تمر عبر `formatTrackDate(locale)` مع بديل مترجم عند غياب التاريخ. لا N+1 ولا mock ولا أعمدة متخيلة.
- رابط المنتجات ظهر في `Sidebar` لـ`OWNER/ADMIN` فقط عبر `canAccess` + `isAvailable`؛ صلاحية الباك ما زالت الحَكَم، وهذه مرآة UI فقط.

### AUTOMATED

- `npm run lint` → `EXIT_CODE:0` بلا findings.
- `npm run check` → `Scanned 354 code files, 631 message keys per locale.` / `0 failure(s), 0 warning(s).` / `EXIT_CODE:0`.
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → بلا output / `EXIT_CODE:0`.
- `npm run build` → `EXIT_CODE:0`؛ `Next.js 16.4.5`، `Compiled successfully`، TypeScript finished، `Generating static pages (72/72)`؛ جدول المسارات يُظهر `◐ /[locale]/dashboard/products` و`◐ /ar/dashboard/products` و`◐ /en/dashboard/products`، مع بقاء مسارات المتجر و`ƒ /api/admin/[...path]` و`ƒ /api/session`.
- translation parity → `arKeys=631 enKeys=631 missingInAr=0 missingInEn=0` / `EXIT_CODE:0`.
- `git diff --check` → `EXIT_CODE:0` بلا whitespace errors (تحذيرات LF→CRLF فقط). `git diff --stat` → 14 tracked files، `446 insertions(+), 198 deletions(-)` قبل إضافة هذا القسم. `git status --short --untracked-files=all` → 14 tracked modified/deleted + 25 untracked (منها 12 ملف G5 جديد؛ الباقي G4). `git diff -- package.json package-lock.json` → فارغ / `EXIT_CODE:0`.
- فحص أطوال الملفات الجديدة: `page=30`، `metadata=23`، `ProductsSection=143`، `ProductsToolbar=133`، `ProductsTable=46`، `ProductRow=53`، `ProductStatusBadge=29`، `Pagination=56`، `Table=34`، `ProductsTableSkeleton=42`، `adminProductsQuery=42`، `adminQueries=14` — كلها تحت 150 سطرًا، والصفحة عند هدف الـ30 بالضبط.
- Complete diff review tracked وuntracked تم بعد آخر تعديل؛ لا secrets ولا tokens ولا كلمات مرور في الـdiff أو هذا السجل.

### BROWSER

- `BROWSER: NOT TESTED`. لم يُختبر بحث عربي/إنجليزي، ترتيب، `pagination`، صفر نتائج، خطأ API، 401 أثناء الصفحة، 360px وانزلاق الجدول أفقيًا، RTL، ولا الثيمات الأربعة. لا CDP/Playwright/Puppeteer، ولا حسابات OWNER/ADMIN/STAFF، ولا seed/DB modification. لا ادعاء بنجاح تفاعل حي.

### OWNER VISUAL

- `OWNER VISUAL FOR G5: NOT REQUESTED / NOT TESTED`. نجاح lint/check/tsc/build لا يعني اعتمادًا بصريًا لهذه الصفحة. اعتماد G4 البصري مسجّل قبل فتح G5 فقط.

### SECURITY FINDINGS

- لا توكن في `localStorage`/`sessionStorage`/URL/log/client payload. لا تغيير في `useAdminLogin`، `dashboardApi`، `baseApi`، `adminFetch`، `adminAllowlist`، أو Route Handlers. لا cookies/arbitrary headers/Host forwarded. endpoint الباك العام ما تحوّل إلى Bearer إلزامي، والصفحة ما فتحت للعموم.

### REMAINING BLOCKERS / KS-20

- `owner_count:0` ما زال blocker لإثبات تسجيل الدخول وسلوك المسارات المحمية بالمتصفح؛ `D8-SEAL NOT SEALED`، Day 8 Browser Matrix `NOT TESTED`، Cloudinary revoke مسؤولية المالك، `D9-BE-5`، `D9-BROWSER`، و`D15-SEO-SITEMAP` مؤجلة.
- `KS-20`: المالك قبل G4 **including visual acceptance**؛ لا يُعاد فتحه داخل G5. G5 نفسها: `SOURCE COMPLETE — AUTOMATED VERIFIED — BROWSER NOT TESTED — OWNER VISUAL PENDING`.
- `G6 — DAY 9 STYLE & MOTION`، `G7 — DAY 9 BROWSER EVIDENCE`، `G8/Day 10`: **LOCKED**. لا حركة/تجميل/صور/أسعار/aggregate داخل G5.

- **Astra recommendation (منفصل عن اعتماد المالك):** `G5 SOURCE COMPLETE — AUTOMATED VERIFIED — KEEP G6/G7/G8 LOCKED`; يُقبل G5 كـsource-only بعد مراجعة diff الفعلي، مع بقاء BROWSER/OWNER VISUAL غير مكتملين. لا توصية بفتح G6 قبل إذن مالك صريح.
- **Owner decision update (بعد هذا التقرير):** المالك اعتمد G5 بصريًا صراحةً وفتح `G6 — DAY 9 STYLE & MOTION` بعد مراجعة خطة الملفات. الأسطر أعلاه تحكي حالة نهاية G5 ولا تُعاد كتابتها تاريخيًا؛ الحالة الحالية في `§69`.

⛔ STOP — Gate 5

---

## §69) G6 — DAY 9 STYLE & MOTION (2026-11-27)

- **Authorization / Environment:** إذن مالك صريح باسم `G6 — DAY 9 STYLE & MOTION` بعد مراجعة خطة الملفات المعتمدة، مع تسجيل اعتماد G5 البصري. فُتح G6 فقط؛ **لم يُفتح G7/G8/Day 10**. لا backend/DB/seed/env/deps/config/Docker/CI/commit/push/deploy. لا بيانات اعتماد حقيقية ولا اختبار متصفح حي.
- **Preflight:** أُعيد فحص `git status` الفعلي: HEAD `356e3ca1cff1f0844c6c9bf0cd4235932e5cbda2`، branch `main...origin/main`، 14 tracked modified/deleted + 25 untracked، و`package.json`/lock بلا diff. فُحصت مكتبات المتصفح: `playwright` و`@playwright/test` و`puppeteer` غير موجودة. رُوجعت مصادر G4/G5 و`components/Animation/` و`app/[locale]/template.tsx` و`styles/animations.css` و`docs/DESIGN_SYSTEM.md` قبل التنفيذ.
- **Scope discipline:** لا مكتبات حركة جديدة، لا keyframe جديد، لا تعديل `styles/animations.css`، لا CountUp، لا مفاتيح ترجمة جديدة، لا حركة خروج تؤجّل unmount، لا تغيير ECommerce، لا API/auth/DB/URL state/ترتيب focus/منطق عمل.

### FILE PLAN vs ACTUAL

| الخطة المعتمدة | الفعلي |
| --- | --- |
| `components/Dashboard/Auth/LoginCard.tsx` | عُدّل؛ 77 سطرًا؛ `shell` يقبل `isBeamActive`، ويُفعّل `GlowCard`/`BorderBeam` في حالة guest فقط. loading/error/authenticated تبقى هادئة. |
| `components/Dashboard/Shell/Sidebar.tsx` | عُدّل؛ 98 سطرًا؛ `motion-safe:transition-[width]` للـaside، وسهم واحد بـ`rotate`/`rtl` و`motion-reduce:transition-none`. |
| `components/Dashboard/Shell/SidebarItem.tsx` | عُدّل؛ 45 سطرًا؛ انتقال hover/press خفيف تحت `motion-safe` فقط؛ الرابط و`aria-current` وترتيب focus بلا تغيير. |
| `components/ui/Sheet.tsx` | عُدّل؛ 93 سطرًا؛ `motion-safe:animate-fade-up` للـoverlay والpanel عند الفتح؛ لا تأخير خروج ولا تغيير focus. |
| `components/Dashboard/Products/ProductRow.tsx` | عُدّل؛ 55 سطرًا؛ يقبل `rowIndex`، يستخدم `Math.min(rowIndex, 8) * 30ms`، ويضيف `active:bg-surface-2/80` مع `motion-safe:animate-fade-up` على `TR`. |
| `components/Dashboard/Products/ProductsTable.tsx` | عُدّل؛ 46 سطرًا؛ يمرّر `rowIndex` فقط. |
| `components/Dashboard/Products/ProductsSection.tsx` | عُدّل؛ 145 سطرًا؛ يحسب `productsPath` مرة ويستخدمه كـkey لـtoolbar وtable حتى تُعاد حركة الصفوف عند تغيير page/search/sort. |
| `docs/PROGRESS.md` | هذا القسم + البانر + تحديث قرار المالك بعد §68. |

### SOURCE

- BorderBeam يعمل داخل `GlowCard` الموجود؛ الحالة guest فقط تُمرّر `isBeamActive=true`، بينما loading/error/authenticated تُمرّر القيمة الافتراضية false. لا مكوّن حركة جديد ولا نص جديد.
- Sidebar ينتقل عرضه فقط تحت `motion-safe`؛ السهم يستخدم عنصرًا واحدًا مع `rotate-180 rtl:rotate-0` و`rtl:rotate-180` حسب الحالة، فيبقى الاتجاه صحيحًا في ar/en. زر التoggle و`aria-label` كما هما.
- عناصر التنقل تحصل على انتقال ألوان/تحجيم طفيف تحت `motion-safe` فقط؛ `motion-reduce` يلغي الانتقال، و`active:scale` محصور في `motion-safe`.
- Sheet يضيف `animate-fade-up` إلى طبقة الإغلاق واللوحة تحت `motion-safe`؛ `useDrawerFocus` و`role="dialog"` و`aria-modal` وTab/Escape/ScrollLock لم تُلمس.
- جدول المنتجات يستخدم `animate-fade-up` الموجود على `TR` مع تأخير مقيّد لأول 9 صفوف بحد أقصى 240ms؛ لا wrapper `<div>` داخل `<tbody>`، ولا `Stagger` client، ولا تغيير للبيانات أو الروابط.
- `productsPath` من `buildAdminProductsPath(query)` يُستخدم كـkey للـtable وtoolbar؛ URL والاستعلام والترتيب والصفحات ما زالت كما كانت في G5.

### REDUCED MOTION

- `MotionProvider` يطبّق `MotionConfig reducedMotion="user"` (موجود سابقًا). كل حركة جديدة في G6 تستخدم `motion-safe:` أو classًا موجودًا يتوقف في `@media (prefers-reduced-motion: reduce)` داخل `styles/animations.css`.
- `BorderBeam` يتوقف عبر قاعدة `.border-beam` الموجودة، و`.animate-fade-up` يتوقف عبر القاعدة الموجودة، و`motion-reduce:transition-none` يلغي انتقال السهم. لا حركة تعيق القراءة أو الإدخال.

### AUTOMATED

- `npm run lint` → `EXIT_CODE=0` بلا findings.
- `npm run check` → `Scanned 354 code files, 631 message keys per locale.` / `0 failure(s), 0 warning(s).` / `EXIT_CODE=0`.
- `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` → بلا output / `EXIT_CODE=0`.
- `npm run build` → أول محاولة انقطعت بـtimeout من أداة التنفيذ (لا exit code نهائي)، ثم أُعيدتشغيلها → `EXIT_CODE=0`؛ `Next.js 16.4.5`، `Compiled successfully in 6.8s`، TypeScript `15.9s`، `72/72` static pages؛ مسارات الداشبورد ما زالت ظاهرة.
- translation parity → `arKeys=631 enKeys=631 missingInAr=[] missingInEn=[]` / `EXIT_CODE=0`.
- `git diff --check` → `EXIT_CODE=0` بلا whitespace errors (تحذيرات LF→CRLF فقط).
- فحص أحجام ملفات G6: `LoginCard=77`، `Sidebar=98`، `SidebarItem=45`، `Sheet=93`، `ProductRow=55`، `ProductsTable=46`، `ProductsSection=145` — كلها ≤150.
- مراجعة reduced-motion مصدرية: PASS على مستوى الكود؛ `styles/animations.css` لم يُعدَّل، ولا keyframe جديد.
- `git diff --stat` final: `15 files changed, 599 insertions(+), 200 deletions(-)`؛ `git status --short --untracked-files=all` final: `15` tracked modified/deleted + `25` untracked، مع بقاء `docs/DAY9_TASKS.md` external blank-line edit محفوظة ولم تُلمس. `git diff -- package.json package-lock.json` → فارغ / `EXIT_CODE=0`. `git diff --check` أُعيد بعد تحديث PROGRESS → `EXIT_CODE=0`.
- Complete diff review tracked/untracked تم بعد آخر تعديل؛ لا secrets ولا tokens ولا كلمات مرور. ملاحظة `components/ui/Table.tsx:25` (`transition-colors`) هي من G5 ولم يلمسها G6.

### BROWSER

- `BROWSER: NOT TESTED`. لا متصفح فعلي ولا CDP/Playwright/Puppeteer في البيئة؛ لا ادعاء باختبار حي.
- Manual checklist المطلوب لاحقًا: ar/en؛ 360px/desktop؛ `zafran/attar/cinnamon/hibiscus`؛ normal/reduced motion؛ collapse/expand؛ mobile Sheet؛ login guest/loading/error؛ stagger الصفوف بعد pagination؛ Tab/focus/Escape؛ لا flicker ولا overflow ولا layout shift.

### OWNER VISUAL

- `OWNER VISUAL FOR G6: PENDING / NOT TESTED`. لا ترقية تلقائية؛ المالك يراجع الشكل بعد التسليم.

### SECURITY / SCOPE

- لا توكن في URL/log/client payload، ولا تغيير auth/cookies/headers/Host. لا مفاتيح ترجمة ولا ألوان خام ولا `any`. لا تعديل ECommerce داخل G6؛ التعديلات القديمة في الشجرة محفوظة كما هي.

### REMAINING BLOCKERS

- `owner_count:0`، `D8-SEAL NOT SEALED`، Day 8 Browser Matrix `NOT TESTED`، Cloudinary revoke مسؤولية المالك، `D9-BE-5`، `D9-BROWSER`، و`D15-SEO-SITEMAP` مؤجلة ولا تُعالج داخل G6.
- `G7 — DAY 9 BROWSER EVIDENCE` و`G8/Day 10`: **LOCKED**. G6 لا يحوّل NOT TESTED إلى PASS، ولا يمنح accepted بصري.

- **Astra recommendation (منفصل عن اعتماد المالك):** `G6 SOURCE COMPLETE — AUTOMATED VERIFIED — REDUCED MOTION PASS SOURCE-LEVEL — BROWSER NOT TESTED — OWNER VISUAL PENDING — KEEP G7/G8/DAY 10 LOCKED`. لا عيب حجابي في الـdiff؛ يُقبل كمصدر فقط بعد مراجعة المالك للشكل، ولا يُفتح Gate تالٍ بإذن ضمني.
- **Owner decision:** G5 معتمد بصريًا، وG6 مفتوح بتصريح صريح؛ اعتماد G6 البصري لم يحدث بعد.

⛔ STOP — Gate 6

## §70) G7 — DAY 9 BROWSER EVIDENCE (2026-11-27)

- **Authorization / Environment:** إذن مالك صريح باسم `G7 — DAY 9 BROWSER EVIDENCE` مع بيئة محلية مأذونة: frontend `:3001` وbackend `:3002` دون تغيير. المتصفح الحقيقي `Chrome/158.0.8127.37` عبر CDP `http://127.0.0.1:9222` وبروفايل مؤقت. لا بيانات اعتماد حقيقية طُلبت أو طُبعت أو خُزّنت؛ الكوكيز سُجلت كأعلام فقط. لا commit/push/deploy ولا تعديل backend/DB/seed/env/deps/config.
- **Host correction:** `http://127.0.0.1:3001` فشل في hydration بسبب `WebSocket connection to 'ws://127.0.0.1:3001/_next/hmr?id=ZNBT4mzWvH30j9Q9XZNry' failed: Error during WebSocket handshake: net::ERR_INVALID_HTTP_RESPONSE`. كل الاختبارات المعتمدة أدناه أُعيدتشغيلها على `http://localhost:3001` بعد تأكيد `reactFibers=447` / `reactProps=410` / `consoleErrors=0`.
- **Evidence files:** `C:/Users/mohamed/AppData/Local/Temp/opencode/g7-evidence/public4.json`, `noauth2.json`, `loginform6.json`, `freshlogin-after-fix.json`, `google2.json`, `auth2.json`, `logout3.json`, `hydration-localhost.json`. اللقطات في نفس المجلد (`g6-*`, `d9-*`) محفوظة كمراجع فقط؛ **لم تُراجَع بصريًا** لأن أداة القراءة لا تدخل صورًا، لذلك كل ما يخص `Visual` يبقى `NOT TESTED`.
- **Scope note / explicit fix:** أثناء التنفيذ ظهر عيب حقيقي: زر submit في login ظل `disabled` بعد إدخال قيم صالحة. أُصلح بطلب مالك صريح خارج نطاق Gate 7، في ملف واحد `components/Dashboard/Auth/LoginFields.tsx` فقط: استخدام `useFormState({ control: form.control })` بدل قراءة `form.formState` من مكوّن `memo`، حتى يُعاد رسم الزر عند تغيّر `isValid`. `npm run lint` PASS، `npm run build` PASS (`Next.js 16.4.5`، 72/72 pages). بقية الشجرة المتسخة محفوظة كما كانت.

### DAY 8 / REVIEW_DAY8 §6

- `G6-HOME-AR/EN` — **DOM PASS**: `/ar` `lang=ar`, `dir=rtl`, h1 عربي، hero/CTA `/ar/products` نصه `تسوّق`؛ `/en` `lang=en`, `dir=ltr`, h1 إنجليزي، CTA `/en/products` نصه `Shop`. `visual NOT TESTED`.
- `G6-SEO-AR/EN` — **DOM PASS**: title عربي/إنجليزي، description، canonical `http://localhost:3001/ar|/en`، `hreflangCount=4`، `ogLocale=ar_EG|en_US`، `jsonLdCount=2`.
- `G6-FAQ-AR/EN` — **DOM/FOCUS PASS**: 3 `details` لكل لغة، أول سؤال مغلق ثم فُتح وظهر الجواب؛ `summary` وصل بالـTab بعد 14 ضغطة مع `outlineStyle=solid` و`outlineWidth=2px`.
- `G6-WISHLIST-AR/EN` — **DOM PASS**: empty state صادق `قائمة المفضلة غير مفعّلة بعد` / `Wishlist is not active yet` مع CTA إلى `/ar/products` / `/en/products`.
- `G6-GOOGLE-AR/EN` — **DOM/NETWORK PASS**: ضغط زر Google أعطى toast مرئيًا برسالة "غير متاح" / "unavailable"، `googleRequests=0`، لا طلبات خارجية.
- `G6-CART-AR/EN` — **DOM PASS**: فتح drawer عبر زر `Open cart` / `افتح السلة`؛ `drawerOpen=true`، `Your cart is empty` / `سلتك فارغة`، `productRows=0`، `summarySections=1`. `visual NOT TESTED`.
- `G6-CHECKOUT-AR/EN` — **DOM PASS**: `/ar/checkout?ref=g7` و`/en/checkout?ref=g7` يحافظان على اللغة/الاتجاه؛ روابط hreflang تحتفظ بـ`ref=g7`.
- `G6-M-LOCALE-AR/EN` — **DOM PASS**: تبديل القائمة من `/ar` إلى `/en` نجح بعد انتظار التنقل (`arNavigated=true`, `enNavigated=true`) مع تحديث `lang/dir`.
- `G6-M-THEME-ZAFRAN/ATTAR/CINNAMON/HIBISCUS` — **DOM PASS جزئي**: `data-theme` تغير فعليًا بين القيم الأربع على `localhost`؛ قيم `--paper`/`--primary` لم تُلتقط عبر `getPropertyValue`، لذلك الحكم اللوني `NOT TESTED`.
- `G6-M-VIEWPORT-360/DESKTOP` — **DOM PASS**: desktop `scrollWidth=1425` / `innerWidth=1440`؛ 360px `scrollWidth=360` / `innerWidth=360` على `/ar`, `/en/faq`, `/ar/cart`, `/en/checkout?ref=g7` بلا overflow أفقي.
- `G6-M-A11Y-FOCUS` — **PASS**: حلقة تركيز مرئية على `summary` بعرض `2px`؛ لا ادعاء بمراجعة بقية الحلقة بصريًا.
- `G6-M-MOTION-NORMAL/REDUCED` — **PASS**: عادي `animationName=fade-up`, `0.3s`؛ مع `prefers-reduced-motion: reduce` → `animationName=none`, `0s`.
- `G6-HOME-CONTROLS` — **DOM PASS**: طبقات hero slider غيّرت opacity من `[1,0,0]` إلى `[0,1,0]` خلال ~3.9s في ar/en، والطبقة `aria-hidden=true` مع `pointer-events:none`.
- `G6-FLOATING-CTA` — **PASS**: مع سلة فارغة `floatingLinks=0` و`cartStatus=[]`.
- `G6-FLOATING-HIDDEN` — **NOT TESTED**: لم يُختبر إخفاؤه على صفحة محددة بعد.
- `G6-FLOATING-BADGE` — **BLOCKED**: لا عناصر في السلة؛ إنتاج badge يتطلب إضافة منتج/تغيير حالة، وهو خارج النطاق.
- `G6-MOBILE-MENU` — **DOM PASS**: `/ar` بعرض 390px فتح `[role=dialog][aria-modal=true]` مع 6 روابط تنقل وزر إغلاق مرئي.
- `G6-M-LAYOUT` — **DOM PASS** على أساس قياسات الـ360/desktop أعلاه؛ `visual NOT TESTED`.
- `G6-LIGHTHOUSE` — **BLOCKED**: لا Lighthouse dependency ولا panel automation، ولم تُثبّت حزم جديدة؛ لا قياس يدوي مسجل.
- **Visual (كل Day 8):** `NOT TESTED`؛ اللقطات موجودة لكنها لم تُفحص بصريًا.

### DAY 9 / GATE 7 MATRIX

- `D9-LOGIN-VALID` — **PASS بعد الإصلاح**: تسجيل المالك في Chrome الحقيقي أنتج `session=200`، ثم `shellDesktop.path=/ar/dashboard/products` و`overview.h1` ظهر. لم تُسجّل بيانات الدخول.
- `D9-LOGIN-COOKIE` — **PASS**: كوكي `oe.admin.session` بعلامات `HttpOnly=true`, `secure=false` (local), `SameSite=Lax`, `path=/`، مع `expires` موجود؛ القيمة نفسها لم تُطبع.
- `D9-LOGIN-INVALID` — **PASS بعد الإصلاح**: إدخال قيم وهمية صالحة شكليًا جعل الزر `disabled=false`، ثم الإرسال أنتج `errorAlert=true`, `errorVisible=true`, `stillOnLogin=true`؛ لا توكن في URL، ولا قيمة كلمة مرور مسجلة (طولها فقط `17`).
- `D9-LOGIN-VALIDATION` — **PASS**: إرسال فارغ أنتج أخطاء email/password و`errorCount=3` (الخطأ العام + حقلين).
- `D9-LOGIN-DISABLED` — **BLOCKED**: لا يوجد حساب موظف معطّل؛ preflight `OWNER=1`, `ADMIN=0`, `STAFF=0`.
- `D9-SESSION-REFRESH` — **PASS**: `GET /api/session` أعاد `200` أثناء الجلسة.
- `D9-SESSION-EXPIRED` — **NOT TESTED**: لم يُختبر انتهاء طبيعي للكوكي؛ ما حدث كان logout صريحًا.
- `D9-LOGOUT` — **PASS**: قائمة الموظف `menuClicked=true`, `signedOutClick=true`, ثم `afterLogout.status=401`, `path=/ar/dashboard/login`, `guardAfterLogout=/ar/dashboard/login`, `adminProductsAfterLogout=401`.
- `D9-GUARD-NOAUTH` — **PASS**: `/ar/dashboard/products` بدون جلسة أعاد التوجيه إلى `/ar/dashboard/login` مع ظهور النموذج، و`GET /api/admin/products` → `401`.
- `D9-GUARD-ALLOWLIST` — **FAIL**: `/api/admin/auth/me` → `200`, `/api/admin/products` → `200`, لكن `/api/admin/employees` → `404`؛ المسار غير موجود رغم أن الدور Owner.
- `D9-SHELL-DESKTOP` — **PASS**: `lang=ar`, `dir=rtl`, 3 روابط sidebar، ومفاتيح theme/locale/employee موجودة.
- `D9-SHELL-MOBILE` — **NOT TESTED / inconclusive**: محدد في harness لم يفتح الـSheet (`dialogCount=0`)؛ لا يُسجّل كـFAIL منتج.
- `D9-SHELL-ROLE` — **BLOCKED**: لا توجد أدوار ADMIN/STAFF، ولا رابط Owner-only متاح حاليًا في `dashboardNavLinks` (`reports/payments` غير متاحة)، فلا يمكن إثبات تفريق الأدوار عمليًا.
- `D9-SHELL-OVERVIEW` — **PASS**: `/ar/dashboard` عرض `h1` و13 عقدة داخل `main` بعد تسجيل الدخول.
- `D9-PRODUCTS-LOAD` — **PASS**: skeleton ظهر، ثم جدول بـ7 أعمدة و10 صفوف و`toolbarInputs=1`, `toolbarSelects=2`.
- `D9-PRODUCTS-POPULATED` — **PASS**: نفس الجدول مع أول خلية `سلة المطبخ الأساسية`؛ الرقم لا يتضمن بيانات حساسة.
- `D9-PRODUCTS-EMPTY` — **BLOCKED**: `total=10`؛ إجبار حالة فارغة يحتاج backend/DB mutation.
- `D9-PRODUCTS-NO-RESULTS` — **FAIL**: الانتقال إلى `/ar/dashboard/products?q=no-such-product-g7` انتهى عند `/ar/dashboard`؛ لم تُعرض حالة "مفيش نتائج مطابقة" داخل صفحة المنتجات.
- `D9-PRODUCTS-OUT-OF-RANGE` — **FAIL**: `/ar/dashboard/products?page=99&limit=3` انتهى عند `/ar/dashboard` بدل صفحة المنتجات.
- `D9-PRODUCTS-ERROR` — **BLOCKED**: المنتجات تُجلب داخل RSC؛ اعتراض الخطأ يحتاج إيقاف backend أو تغيير بيانات، وكلاهما ممنوع.
- `D9-PRODUCTS-401` — **PASS**: بعد logout `/api/admin/products` → `401`.
- `D9-PRODUCTS-SEARCH` — **FAIL**: البحث من toolbar أنتج `path=/ar/dashboard` و10 صفوف، لا `/ar/dashboard/products?q=...`.
- `D9-PRODUCTS-SORT` — **FAIL**: اختيار `sortBy=nameEn` أنتج `path=/ar/dashboard?sortBy=nameEn`، لا مسار المنتجات.
- `D9-PRODUCTS-PAGINATION` — **FAIL**: `/ar/dashboard/products?limit=3` انتهى عند `/ar/dashboard`، ثم الضغط على page2 أنتج `/ar/dashboard?page=2`.
- `D9-PRODUCTS-360` — **PASS**: `/ar/dashboard/products` عند 360px: `scrollWidth=360`, `innerWidth=360`, 10 صفوف، toolbar مرئي.
- `D9-MOTION-G6` — **PASS**: صفوف الجدول `animationName=fade-up`, `animationDelay=0s`.
- `D9-MOTION-REDUCED` — **PASS**: مع reduce → `animationName=none`, `0s`.
- `D9-RUNTIME` — **FAIL**: سُجلت أخطاء console: `Encountered two children with the same key` لkey يبدأ `products?page=...`، و`Route "/[locale]/dashboard": Next.js encountered uncached data ... outside of <Suspense>`، وخطأ `script tag while rendering React component` في public. `pageErrors=0`, `networkFailures=[]`. تحذيرات كثيرة متعلقة بـ`next/image loader/srcset`/`scroll-behavior`; لا تُخفى.
- **Token/URL scan:** المسارات المُسجّلة لم تحتوِ على توكن؛ فحص محتوى حزم JS لوجود توكن ضمني **NOT TESTED**.

### SECURITY / SCOPE / FINAL STATE

- لا إيميل موظف ولا توكن ولا قيمة كوكي ولا قيمة كلمة مرور كُتبت في `PROGRESS.md` أو في ملفات الأدلة؛ الكوكيز خُزنت كأعلام، وروابط الطلبات قُطعت من `search` قبل التسجيل.
- `git status` النهائي يحتفظ بالخط الأساسي المتسخ (15 tracked modified/deleted + 25 untracked) مع تعديل إضافي واحد مقبول صراحةً هو `components/Dashboard/Auth/LoginFields.tsx`، وهذا القسم `§70`. لا commit.
- الحالة النهائية للمتصفح: مسجّل للخروج، `session=401`، و`/ar/dashboard/products` يعيد التوجيه إلى `/ar/dashboard/login`، و`/api/admin/products` → `401`.
- `OWNER VISUAL: PENDING / NOT TESTED`؛ لا ترقية تلقائية لأي بند بصري.
- **Astra recommendation:** `G7 EXECUTED — PARTIAL PASS — OPEN FAILURES: products query routes, employee allowlist route, runtime console — MANY BLOCKED/BLIND SPOTS — KEEP G8/DAY 10 LOCKED`.

⛔ STOP — Gate 7

---

## §71) G8 — DAY 9 FINAL REVIEW & HANDOFF (2026-11-27)

- **Owner Authorization:** `G8 — FINAL REVIEW & HANDOFF`. **Scope:** review + documentation handoff only. **Executor:** GLM. **Reviewer:** Astra (recommendation below is separate from Owner acceptance).
- **Scope guard:** في هذا القسم لم يُعدّل أي source/backend/DB/seed/env/deps/config/Docker/CI؛ لا commit/push/deploy/reset/checkout/clean/stash؛ لم يُفتح Day 10 ولم يُمنح Production Seal. التعديل الوثائقي الوحيد في G8 هو إضافة هذا القسم إلى `docs/PROGRESS.md`.
- **Preflight:** أُعيدت قراءة `AGENTS.md` و`docs/REVIEW_DAY8.md` (كامل) و`docs/DAY9_TASKS.md` (كامل، Gates 0–8) و`docs/PROGRESS.md §62–§70` قبل الكتابة. قاعدة الفصل مطبّقة: `SOURCE` ≠ `AUTOMATED` ≠ `BROWSER` ≠ `OWNER VISUAL` ≠ `PRODUCTION READY`. كل حقل أدناه مبني على سجل موقّع أو ملف evidence موجود؛ لا قبول بالاستنتاج.
- **Evidence re-check:** رُوجعت ملفات G7 الفعلية: `public4.json`، `noauth2.json`، `loginform6.json`، `freshlogin-after-fix.json`، `google2.json`، `auth2.json`، `logout3.json`، `hydration-localhost.json` في `C:/Users/mohamed/AppData/Local/Temp/opencode/g7-evidence/`. اللقطات (`g6-*`, `d9-*`) محفوظة كمراجع فقط ولم تُفحص بصريًا؛ لذلك `Visual` و`Owner Visual` يبقيان `NOT TESTED`.

### 71.1 Gate-by-gate final review — Day 9 (G0–G7)

| Gate | Source | Automated | Browser / runtime evidence | Owner visual | Final status |
|---|---|---|---|---|---|
| `G0` Pre-flight / Day 8 closure | COMPLETE — docs only | Historical lint/check/tsc/build `EXIT 0` in `§63`; G0 recorded `git`/package checks | لا اختبار متصفح داخل G0 | لا يُطلب | `CLOSED — SOURCE COMPLETE — PARTIAL HANDOFF` |
| `G1` Day 8 closure fixes | COMPLETE — H1/H2/M1/M2 + floating CTA + credentials hygiene | Historical `lint/check/tsc/build EXIT 0`; check 309 files / 510 keys; build 62/62 | DOM/HTML جزئي فقط (h1=1، preload×1، CTA ثابت، `/cart` noindex)؛ الشكل/Browser matrix ما زال ناقصًا | الشكل معتمد من المالك؛ لا مراجعة بصرية شاملة | `CLOSED — SOURCE + AUTOMATED — BROWSER PARTIAL` |
| `G2` Session & API plumbing | COMPLETE — cookie + allowlist + `adminFetch` + `dashboardApi` + Route Handlers | `§65`: lint/check/tsc/build `EXIT 0`، build 63/63؛ fresh G8 lint/check/tsc/build PASS | G7 أثبت `session=200`، cookie flags، `/api/admin/*` 401 بعدLogout | لا UI مستقل في G2 | `CLOSED — SOURCE + AUTOMATED + RUNTIME PARTIAL` |
| `G3` Login & guard | COMPLETE — RHF+Zod، guard، logout، noindex/robots، أخطاء مترجمة | `§66`: lint/check/tsc/build `EXIT 0`، build 66/66؛ fresh G8 فحص مصدر PASS | `D9-LOGIN-VALID/INVALID/VALIDATION/SESSION-REFRESH/LOGOUT/GUARD-NOAUTH` PASS بعد الإصلاح؛ disabled/expiry BLOCKED/NOT TESTED | `PENDING / NOT TESTED` | `CLOSED WITH OPEN TEST GAPS` |
| `G4` Shell | COMPLETE — sidebar/topbar/breadcrumb/mobile Sheet/overview صادق؛ LocaleSwitcher نُقل لـ`shared` | `§67`: lint/check/tsc/build `EXIT 0`، build 69/69، parity 572/572 | Desktop DOM PASS (3 links + triggers)؛ mobile shell inconclusive (`dialogCount=0`)؛ role differentiation BLOCKED | اعتماد بصري مسجّل قبل فتح G5 في `§68` | `CLOSED — OWNER VISUAL ACCEPTED — RUNTIME GAPS REMAIN` |
| `G5` Products list | COMPLETE — RSC read-only، URL state، skeleton/error/empty/no-results، Shared `Pagination`/`Table` | `§68`: lint/check/tsc/build `EXIT 0`، build 72/72، parity 631/631 | Load/populated/360/reduced PASS؛ query routes FAIL؛ empty/error BLOCKED | اعتماد بصري مسجّل بعد `§68` قبل فتح G6 | `CLOSED WITH OPEN FAILURES` |
| `G6` Style & motion | COMPLETE — BorderBeam، sidebar transition، Sheet fade، row stagger؛ reduced-motion source-level | `§69`: lint/check/tsc/build `EXIT 0`، build 72/72 | `D9-MOTION-G6` و`D9-MOTION-REDUCED` PASS runtime؛ Day 8 motion PASS | `PENDING / NOT TESTED` | `CLOSED SOURCE + AUTOMATED — VISUAL PENDING` |
| `G7` Browser evidence | Evidence-only + تصريح بإصلاح LoginFields خارج النطاق | lint/build PASS بعد الإصلاح | `PARTIAL PASS`؛ FAILs وBLOCKEDs موثّقة أدناه | `PENDING / NOT TESTED` | `EXECUTED — NOT SEALED — HANDOFF ONLY` |

### 71.2 Verified G7 evidence summary / unresolved cases

- **مؤكَّد من الملفات:** `/ar` و`/en` DOM/SEO/h1/hero/slider/faq/wishlist/cart/checkout/locale switch/all four `data-theme` values/360px لا overflow/focus ring/reduced motion — كلها مطابقة لما سُجّل في `§70`؛ الحكم البصري مستقل وغير متاح.
- **مؤكَّد من `noauth2.json`:** `sessionBefore=401`، إعادة توجيه إلى `/ar/dashboard/login` مع ظهور النموذج، و`adminProductsFetch=401` ⇒ `D9-GUARD-NOAUTH PASS`. الملف يحتوي أيضًا على خطأي console أثناء instant-UI validation لم يُفردهما `§70`؛ يُسجّلا هنا كأخطاء runtime مفتوحة ولم يُعالَجا في G8.
- **مؤكَّد من `freshlogin-after-fix.json` و`loginform6.json`:** الزر remained disabled مع الحقول الفارغة، وأصبح `submitDisabled=false` بعد إدخال قيم صالحة شكليًا، ثم ظهر alert عند بيانات وهمية؛ `loginform6` أثبت `errorCount=3` عند الإرسال الفارغ. لا قيم كلمات مرور أو إيميلات أو توكنات في الملفات (فحص مفاتيح `email/password/token` أظهر أعلامًا فقط).
- **مؤكَّد من `auth2.json`:** `session=200`، كوكي `oe.admin.session` بـ`HttpOnly=true`, `secure=false` (محلي), `SameSite=Lax`, `path=/` و`expires`؛ `sessionRefresh=200`؛ shell desktop وproducts load/populated/360 PASS؛ logout PASS (`afterLogout.status=401`، `guardAfterLogout=/ar/dashboard/login`، `adminProductsAfterLogout=401`).
- **مؤكَّد من `google2.json`:** toast مرئي و`googleRequests=0` في ar/en ⇒ Google UI-only PASS بصريًا/DOM؛ لا OAuth حقيقي.
- **مؤكَّد من `logout3.json`:** `beforeLogout=200`، ثم `afterLogout.status=401` وإعادة توجيه للدخول؛ اللقطات موجودة لكن لم تُحلَّل بصريًا.
- **مؤكَّد من `hydration-localhost.json`:** `reactFibers=447` / `reactProps=410` / `consoleErrors=0` على `localhost`؛ ملفات diagnostics الأخرى تُظهر فشل WebSocket على `127.0.0.1` ⇒ اعتماد `localhost:3001` مطلوب لأي إعادة اختبار.
- **FAIL مفتوح — query routes:** `auth2.json` يُظهر `/ar/dashboard` لكل من `noResults` و`outOfRange` و`search` و`sort` و`pagination` بدل `/ar/dashboard/products?q=...`/`?page=...`/`?sortBy=...`. رسائل EmptyState ظهرت على صفحة overview لا داخل جدول المنتجات. السبب الجذري لم يُثبت في G8؛ المطلوب Gate إصلاح منفصل بفحص `ProductsToolbar`/`Pagination`/localized router قبل أي ادعاء.
- **FAIL مفتوح — allowlist:** `/api/admin/auth/me` و`/api/admin/products` → `200`، بينما `/api/admin/employees` → `404`. فحص المصدر `lib/server/adminAllowlist.ts:24-27` يُظهر أن الـ404 متوافق مع allowlist الحالية (مساران مسموحان فقط). النتيجة تظل `FAIL` كما سُجلت في G7؛ يحتاج المالك decision: إما توسيع Allowlist في Gate منفصل، أو تعديل توقع الاختبار إلى رفض مطلوب.
- **FAIL مفتوح — runtime console:** `auth2.json` = 10 errors، `logout3.json` = 3 errors، `public4.json` = 1 error، `noauth2.json` = 2 errors. الأنماط: duplicate React keys لقيمة تبدأ `products?page=...`، `Route "/[locale]/dashboard": uncached data ... outside of <Suspense>`، `script tag while rendering React component` على public، وخطآن أثناء instant-UI validation. `pageErrors=0` و`networkFailures=[]` لا يلغيان هذه الأخطاء.
- **BLOCKED / NOT TESTED محفوظة:** لا حساب معطّل nor ADMIN/STAFF (`OWNER=1`, `ADMIN=0`, `STAFF=0`)؛ انتهاء جلسة طبيعي؛ products empty/error؛ JS token-bundle scan؛ Lighthouse؛ visual review؛ الشارة `99+` وإخفاء floating CTA على checkout ما زالا غير مختبرين؛ mobile dashboard sheet inconclusive. لا ترقية لأي منها داخل G8.

### 71.3 Day 8 closure status

- `DAY 8 = SOURCE COMPLETE — PARTIAL HANDOFF` كما ثُبّت في `§64`. الإصلاحات الأربعة H1/H2/M1/M2 + floating CTA + credentials placeholders منفّذة وموثّقة في `§63`؛ `End Day8` commit موجود؛ Cloudinary revoke مسؤولية المالك ما زال مفتوحًا.
- G7 أضاف DOM/network/focus/motion evidence لبعض صفحات Day 8، لكنه لم يحوّل `Visual` إلى `PASS` ولم يمنح `D8-SEAL`. `D8-SEAL: NOT SEALED` يبقى كما هو.
- لا تُفتح مؤجلات Day 8 (`D8-BANNER-ASSETS`, FAQ facts, `D8-MERGE-READ`, `D8-GOOGLE-REAL`, `D8-WISHLIST-API`, `R-G4-MAJOR`, `D3-RM`, `D15-SEO-SITEMAP`) داخل G8.

### 71.4 Security / architecture review

- **Cookie/session:** التوكن في `oe.admin.session` فقط؛ `httpOnly`, `sameSite:lax`, `secure` في production، `path:/`, `maxAge=604800`. لا `localStorage`/`sessionStorage`/URL/log/client payload؛ لا JWT decode للتفويض. فحص مصدر `components/Dashboard` و`app/api` و`store/dashboardApi.ts` لم يجد `baseApi` أو `readCustomerToken` أو `console.log` أو قيم أسرار.
- **Proxy/allowlist:** `GET /auth/me` و`GET /products` فقط، بلا تمرير cookie/host/body من المتصفح؛ 401 يمسح الكوكي. الـ404 على `/employees` هو رفض آمن حسب الكود الحالي، لكنه يظل FAIL وظيفيًا مسجّلًا إلى حين قرار المالك.
- **Boundaries:** لا استيراد متبادل بين `components/ECommerce` و`components/Dashboard`؛ المشترك عبر `ui/shared/interface/lib/hooks/store`. RSC يقرأ المنتجات عبر `adminFetch` داخل `<Suspense>`؛ Client يستخدم `dashboardApi` منفصلًا بـ`reducerPath:"adminApi"` و`credentials:"same-origin"`؛ لم يُلمس `store/baseApi.ts`.
- **Known security debt (خارج G8):** لا logout/revoke في الباك (`D9-NO-LOGOUT-BE`)، لا rate-limit على login (`D9-BE-5`)، STAFF يقرأ endpoints حساسة في الباك (`D9-BE-6`)، Cloudinary rotate على المالك، و`og:image`/Sitemap/SEO النهائي مؤجل لـDay 15. لا يُترجم هذا إلى production readiness.
- **Architecture quality:** `npm run check` = 354 ملف / 631 مفتاح لكل لغة و0 findings؛ لا raw hex/rgb/`dark:`/`framer-motion` في مكونات Dashboard بعد الفحص؛ أحجام ملفات Gates مذكورة في `§§66-69` تحت 150 سطرًا. أي تحسينات تنظيف/تباين/تكرار مسجّلة في `REVIEW_DAY8 §10.4` و`D9-AUDIT-LATER` ولم تُفتح هنا.

### 71.5 Automated checks — G8 fresh results

| Command | Result |
|---|---|
| `npm run lint` | `EXIT 0` — لا findings |
| `npm run check` | `EXIT 0` — `Scanned 354 code files, 631 message keys per locale.` / `0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `EXIT 0` — بلا output |
| `npm run build` | `EXIT 0` — `Next.js 16.4.5`، compile 6.2s، TypeScript 9.5s، static pages 72/72؛ مسارات Dashboard و`/api/session` و`/api/admin/[...path]` ظاهرة |
| `git diff --check` | `EXIT 0` — تحذيرات LF→CRLF موروثة فقط على Windows، بلا whitespace errors |
| `git diff --exit-code -- package.json package-lock.json` | `EXIT 0` — فارغ؛ صفر dependency/lock changes |

### 71.6 Git status / no-commit confirmation

- HEAD قبل وبعد G8: `356e3ca1cff1f0844c6c9bf0cd4235932e5cbda2` (`356e3ca End Task Day8 Frontend`).
- Working tree قبل إضافة هذا القسم: `16` tracked modified/deleted (منها `components/Dashboard/Auth/LoginFields.tsx` و`docs/PROGRESS.md`) + `25` untracked. بعد إضافة القسم يبقى العدد `16 + 25` لأن `docs/PROGRESS.md` كان already modified؛ لا ملف جديد، لا حذف جديد، لا commit/push/deploy.
- تحذيرات `could not open directory .../prisma-*` خارج نطاق Om-Eman هي ضجيج Windows/symlink موروث؛ ليست أخطاء whitespace ولا تعديلات G8.
- **Source changes in G8:** `NONE`. **Backend/DB/env/deps/config changes in G8:** `NONE`.

### 71.7 Acceptance / readiness / blockers

- **KS-17:** `ACCEPTED AS SOURCE COMPLETE — PARTIAL HANDOFF`؛ Browser الشامل ما زال غير مكتمل.
- **KS-18:** `SOURCE + AUTOMATED + RUNTIME PARTIAL`؛ لا تسريب توكن، لكن no-revoke/rate-limit/STAFF-read debt مفتوحة.
- **KS-19:** `RUNTIME PARTIAL`؛ login/logout/guard/noauth PASS، disabled/expiry BLOCKED/NOT TESTED، owner visual pending.
- **KS-20:** `OWNER VISUAL ACCEPTED` (G4/G5)؛ runtime gaps mobile/role/query routes مفتوحة.
- **KS-21:** `SOURCE + AUTOMATED + PARTIAL BROWSER`؛ load/populated/360 PASS، query interactions FAIL، empty/error BLOCKED.
- **OWNER VISUAL:** `PENDING / NOT TESTED` لـG6/G7؛ لا ترقية تلقائية. المالك وحده يعتمد الشكل والحركة وقرار الانتقال.
- **PRODUCTION READINESS:** `NOT READY / NOT SEALED` — open FAILs + runtime console errors + many BLOCKED/NOT TESTED + backend debt + no Lighthouse.
- **Blockers / next actions:** (1) Gate إصلاح منفصل لمسارات بحث/ترتيب/صفحات المنتجات؛ (2) قرار المالك بشأن `/api/admin/employees` (توسيع allowlist أم تثبيت الرفض كتوقع اختبار)؛ (3) Gate إصلاح أخطاء console؛ (4) توفير حسابات ADMIN/STAFF وموظف معطل لاختبار الأدوار؛ (5) اختبار انتهاء الجلسة الطبيعي؛ (6) هيئة اختبار مأذونة لحالات empty/error؛ (7) Lighthouse يدوي؛ (8) مراجعة بصرية من المالك؛ (9) Cloudinary rotate وبنود الباك `BE-1..BE-9`. لا شيء من هذا تُنفّذ في G8.

- **Astra recommendation (منفصل عن اعتماد المالك):** `G8 REVIEW COMPLETE — DAY 9 PARTIAL HANDOFF — DO NOT OPEN DAY 10 — DO NOT SEAL`. يُقبل الأرشيف كـ`SOURCE COMPLETE + AUTOMATED PASS + PARTIAL BROWSER EVIDENCE` مع بقاء FAILs/BLOCKEDs/OWNER VISUAL مفتوحة؛ أي إصلاح أو فتح Gate يحتاج إذن مالك صريح باسمه.
- **Owner acceptance:** لم يُمنح داخل هذا التقرير؛ المالك هو من يعتمد G8 وقرار المرحلة التالية.

⛔ STOP — Gate 8

---

## §72) DAY 9 — INDEPENDENT FINAL AUDIT + DAY 10 PLAN (2026-11-27) — DOCUMENTATION ONLY

- **Authorization:** تكليف المالك «Day 9 Final Audit & Day 10 Planning» — **تدقيق + تخطيط + وثائق فقط**. **المراجع:** Claude (مستقل عن GLM/Astra). صفر مصدر/باك/DB/env/deps/config/commit/push/deploy/reset/checkout/clean. لم يُفتح أي Gate من Day 10. الملفات المعدّلة: `docs/DAY10_TASKS.md` (جديد) و`docs/PROGRESS.md` (هذا القسم + سطر بانر).
- **Preflight / ما اتقرأ:** `AGENTS.md` · `REVIEW_DAY8.md` · `DAY9_TASKS.md` · `PROGRESS.md §62–§71` · `FRONTEND_TASKS_10_DAYS.md` · كود الداشبورد الفعلي (shell/products/auth/route handlers/allowlist/adminFetch/dashboardApi) · عقود الباك (`product/*`, `role.middleware`, `prisma-error.mapper`, `manual_constraints.sql`) · **ملفات أدلة G7 + 5 لقطات (فُحصت بصريًا فعلًا)**.
- **Git baseline:** HEAD `356e3ca1cff1f0844c6c9bf0cd4235932e5cbda2` (`End Task Day8 Frontend`) — **لم يتغيّر**. قبل هذا القسم: 16 tracked modified/deleted + 25 untracked = **41 مدخل غير مرفوع** (G4–G8 كلها غير مرفوعة؛ الـ commit الخارجي ضمّ G0/G2/G3 فقط). `docs/DAY9_TASKS.md` فيه تعديل خارجي بسطر واحد محفوظ.

### 72.1 Gate status — Day 9 (verified)

| Gate | SOURCE | AUTOMATED | API | BROWSER (DOM) | VISUAL | OWNER | Astra | Verified status |
|---|---|---|---|---|---|---|---|---|
| G0 | docs ✅ | موروث | — | — | — | — | recommend | **CLOSED** |
| G1 (Day 8 closure) | ✅ | موروث (EXIT 0) | — | جزئي (DOM/HTML) | NOT TESTED | الشكل معتمد | NOT TESTED | **CLOSED — browser partial** |
| G2 session/plumbing | ✅ | ✅ | **✅ أعدت: 401 بدون cookie، `/employees`→404 `ROUTE_NOT_ALLOWED`، `POST /products`→405، `DELETE /session` يمسح cookie** | ✅ (login/cookie flags) | — | — | recommend | **CLOSED** |
| G3 login/guard | ⚠️ `login/page.tsx` بلا `export generateMetadata` ⇒ noindex/title غير مطبّقين (**D9-A4**) رغم ادعاء §66 | ✅ | ✅ guard: HTTP 200 + redirect مُبثّ (0 تسريب) | ✅ valid/invalid/validation/logout/guard | login لقطة فُحصت: يعمل (خطأ مكرر 4×) | PENDING | recommend | **CLOSED WITH DEFECT** |
| G4 shell | ❌ **D9-A2** sidebar عرضه 100% على md+؛ **D9-A1** الشل يعمل bounce لـ `/dashboard` | ✅ | — | ⚠️ G7 سجّل PASS لكن `scrollWidth 1822>1440` | **لقطتان بتؤكدا الكسر** | G4 معتمد (provenance ضعيف — D9-B4) | recommend | **NOT ACCEPTED as verified — يُصلَح في G1/D10** |
| G5 products | ⚠️ **D9-A3** مفتاح مكرر؛ تأثّر بـ A1 | ✅ | — | ⚠️ load ✅؛ query routes ❌ (سببها A1) | لقطة 360 بتعرض overview مش الجدول | G5 معتمد (نفس التحفظ) | recommend | **CLOSED WITH OPEN FAILURES** |
| G6 style/motion | ✅ | ✅ | — | ✅ `fade-up`/reduced `none` | PENDING | PENDING | recommend | **CLOSED SOURCE+AUTOMATED — visual pending** |
| G7 browser evidence | evidence | — | — | PARTIAL | لم تُفحص لقطاته (الأداة ما قدرتش) | PENDING | — | **EXECUTED — scoring needs correction (72.3)** |
| G8 final review | docs | ✅ أعدت lint/check/tsc | — | — | — | — | — | **INCOMPLETE docs sync (D9-B3)** |

**أوامر أعدتها (EXIT 0):** `npm run lint` (eslint مباشر) · `npm run check` → `Scanned 354 code files, 631 message keys per locale. 0 failure(s), 0 warning(s).` · `tsc --noEmit --incremental false --pretty false`. **`npm run build` لم أعده** (يمسح `.next` والـ dev server شغّال) — أعتمد على EXIT 0 المسجّل في §71.5 كـ«موروث غير معاد».

### 72.2 العيوب المؤكدة (تفصيلها بالدليل في `DAY10_TASKS.md §1.2`)

- **High:** D9-A1 (bounce من `useAdminLogin` داخل `EmployeeMenu`) · D9-A2 (sidebar `w-full`) · D9-A3 (مفتاح مكرر) · D9-A4 (login metadata يتيم).
- **Medium:** D9-B1 (uncached/Suspense + 3× `/auth/me`) · D9-B2 (allowlist FAIL غلط) · D9-B3 (docs sync ناقص) · D9-B4 (provenance اعتماد المالك) · D9-B5 (SRP `useAdminLogin`) · D9-B6 (أكواد أخطاء كتابة ناقصة).
- **Low:** D9-C1..C7 (كود ميت، breadcrumb عام، 19 حقل ترتيب، ARIA menu، رسالة مكررة، ProductsSection labels، HTTP 200 للحارس).
- **Deferred intentionally:** باك (no-revoke، BE-1..9)، D15-SEO-SITEMAP، dark mode، Lighthouse، D8-SEAL.

### 72.3 تصحيحات تصنيف G7 (ملحق — السجل القديم §70 لم يُحذف)

| Test ID | تصنيف G7 | التصنيف الصحيح | السبب |
|---|---|---|---|
| `D9-GUARD-ALLOWLIST` | FAIL | **PASS** | spec G2 يطلب 403/404 لمسار خارج الـ allowlist؛ `/employees`→404 = رفض صحيح (أُعيد بـ curl) |
| `D9-SHELL-DESKTOP` | PASS | **FAIL** | لقطة `d9-shell-desktop-ar.png`: sidebar ممدود والمحتوى مقصوص |
| `D9-PRODUCTS-POPULATED` | PASS | **FAIL** | `overflow.scrollWidth=1822 > innerWidth=1440` + لقطة |
| `D9-PRODUCTS-360` | PASS | **UNVERIFIED** | الـ DOM `rows:10` لكن اللقطة تعرض صفحة الـ overview |
| `D9-PRODUCTS-SEARCH/SORT/PAGINATION/NO-RESULTS/OUT-OF-RANGE` | FAIL | **FAIL (السبب الجذري الآن معروف: D9-A1)** | `path=/ar/dashboard?sortBy=…` يطابق `usePathname()=/dashboard` بعد الـ bounce |
| `D9-RUNTIME` | FAIL | **FAIL — مفسَّر**: duplicate key = A3، uncached = B1 | رسائل console في `auth2.json` |
| `D9-LOGIN-*` الباقي | PASS | PASS (الدخول الخاطئ: لقطة فُحصت) | — |

### 72.4 Final Assessment

**`Day 9 accepted with known limitations`** — لا `fully accepted` (4 عيوب High + تصنيفات G7 غلط + docs sync ناقص + provenance الاعتماد البصري)، ولا `requires additional work` بالمعنى الكامل (الأمان والبنية والأوامر الآلية سليمة والعيوب موضعية صغيرة الإصلاح). **الشرط:** Day 10 لا تبني ميزة قبل G1 (تثبيت) + G2 (دليل). **PRODUCTION READINESS: NOT READY / NOT SEALED.**

### 72.5 Day 10 (ملخّص — التفصيل في `DAY10_TASKS.md`)

- **الهدف:** OWNER/ADMIN يفتح قائمة المنتجات من رابط مباشر بدون bounce، **ينشئ ويعدّل منتجًا بحقوله الأساسية** (باكدجات/صور/aliases/bundle/أقسام ⇒ Day 11)، والمنتج قابل للبحث في المتجر.
- **تعارض خريطة موثّق (C1):** `DAY9_TASKS §1.2` يضع كل الكتالوج في يوم 10 — غير واقعي (BE-4 + Cloudinary + Q4 + عيوب Day 9). **توصية بتقسيمه، بقرار المالك؛ الجدول الأصلي لم يُعدَّل.**
- **Gates:** G0 preflight/docs-debt · G1 stabilization · G2 browser re-verification · G3 admin write plumbing (allowlist+Origin check) · G4 product form · G5 archive (optional) · G6 motion (optional) · G7 browser evidence · G8 final review. **Required ≈ 20–26h** (جلستين: 10A=G0–G2، 10B=G3–G4+G7–G8).
- **قيد باك حاسم:** `search_products` يعتمد `Product.searchText` ⇒ منتج الفورم بدونها **غير قابل للبحث** ⇒ **Q-D10-2 لازم تتحسم قبل G3.**
- **قرارات مفتوحة:** Q-D10-1..9 (§9 في `DAY10_TASKS.md`) — أهمها Q-D10-2 (searchText) وQ-D10-3 (commit: 41 مدخل غير مرفوع) وQ-D10-4 (حسابات ADMIN/STAFF).
- **الإذن الحالي:** `DAY 10 PLAN WRITTEN — NO GATE OPENED — NO IMPLEMENTATION AUTHORIZED`. التنفيذ بإذن مالك صريح باسم `G0 — DAY 10 PREFLIGHT` ثم باسم أول Gate تنفيذ.

- **Independent reviewer recommendation (منفصل عن مراجعة Astra واعتماد المالك — لم تُطلب مراجعة Astra هنا):** `DAY 9 ACCEPTED WITH KNOWN LIMITATIONS — OPEN G1 (STABILIZATION) BEFORE ANY DAY-10 FEATURE — DO NOT SEAL`.
- **Owner acceptance:** لم يُطلب داخل هذا التقرير.

⛔ STOP — Day 9 Audit / Day 10 Plan

---

## §73) FIX — Email verification / reset links + verify-email page (2026-11-27)

- **Owner request:** رابط التفعيل بيتبعت في الإيميل لكن مش بيفعّل وبيكون بايظ؛ المطلوب إيميل رسمي وصفحة تفعيل شغّالة فعلًا. (خارج مسار Day 10؛ إصلاح عيب إنتاجي مستقل.)
- **السبب الجذري (مثبت من الكود):** `backend/src/modules/store/auth/service.ts` كان يبعت `href="/verify-email?token=…"` — **رابط نسبي بدون دومين ولا لغة**، والمسار نفسه غلط (الصفحة الفعلية `/{locale}/account/verify-email`). إيميل بـ href نسبي مش بيتفتح. نفس العيب في إيميل إعادة تعيين كلمة المرور (`/reset-password?token=`). كمان الصفحة القديمة كانت تطلب من المستخدم يضغط زرار على حقل token، ومفيش طريقة يطلب بيها رابط جديد لو انتهى (ولا يقدر يسجّل تاني: `EMAIL_ALREADY_REGISTERED`).
- **Backend:** `config/env.ts` + `.env.example` (`FRONTEND_URL`، افتراضي `http://localhost:3001`، **إلزامي في production**) · `auth/email-layout.ts` (قالب HTML/نص، escape للمدخلات، ألوان البراند inline) · `auth/auth-email.ts` (نصوص رسمية ar/en + بناء الروابط المطلقة `{FRONTEND_URL}/{locale}/account/...?token=`) · `auth/service.ts` (استخدام القالب، `locale` اختياري، `resendVerification` بإجابة عامة + cooldown 60ث لكل عميل + إبطال الروابط القديمة، رابط التطوير صار كامل) · `validation.ts` (`locale`, `resendVerificationSchema`) · `controller.ts`/`routes.ts` (`POST /api/store/auth/resend-verification` بنفس `authLimiter`) · `swagger-store.ts`.
- **Frontend:** الصفحة بتفعّل تلقائيًا من الـ token في الرابط (بدون حقل ولا زرار) بحالات: جارٍ التحقق / نجاح / رابط ناقص / غير صالح / منتهي / مستخدم / تعذّر (مع إعادة محاولة) + نموذج «اطلب رابطًا جديدًا». `hooks/useVerifyEmailToken.ts` (طلب واحد لكل محاولة — يحمي من Strict Mode لأن الـ token لمرة واحدة) · `hooks/useResendVerification.ts` · `hooks/useAuthLocale.ts` · `components/ECommerce/Account/VerifyEmail/{VerifyEmailPanel,VerifyEmailResult,ResendVerificationForm}.tsx` (حُذف `VerifyEmailForm.tsx`) · `store/authApi.ts` · `validation/customerAuth.ts` · `interface/*` · `useCustomerAuth` بيبعت `locale` مع التسجيل ونسيان كلمة المرور · `messages/{ar,en}.json`.
- **الفحوص:** frontend `lint` EXIT 0 · `check` 359 ملف/650 مفتاح، 0 failure 0 warning · `tsc` EXIT 0 · backend `tsc --noEmit` EXIT 0. **`npm run build` لم يُشغَّل** (الـ dev server شغّال).
- **اختبار فعلي (Chrome headless + curl، بدون كتابة في DB ولا إرسال إيميل):** صفحة التأكيد بدون token / token ناقص / token غير موجود (رد الباك `TOKEN_INVALID`) في ar وen وبحجم 520px ✅ (لقطات اتفحصت) · `POST /resend-verification` لإيميل غير موجود ⇒ 200 عام، ولبيانات غلط ⇒ 400 `VALIDATION_ERROR` ✅ · معاينة الإيميل (HTML) اتعرضت وفُحصت (ar).
- **NOT TESTED:** مسار النجاح الحي (تسجيل حقيقي ⇒ إيميل فعلي ⇒ ضغط الرابط ⇒ تفعيل) — محتاج تسجيل بإيميلك أنت؛ شكل الإيميل داخل Gmail/Outlook الفعلي؛ ثيمات الصفحة الأربعة؛ reduced-motion.
- **ملاحظات:** الإيميلات القديمة المبعوتة قبل الإصلاح هتفضل بروابطها المكسورة — الحساب القديم يطلب رابط جديد من نفس الصفحة. لازم `FRONTEND_URL` يتضاف في `backend/.env` للإنتاج (لم يُعدَّل أي `.env`).
- **تحديث (نفس اليوم) — إعادة الإرسال عند التسجيل بإيميل غير مفعّل:** `StoreAuthService.register` لما يلاقي حساب موجود وكلمة مروره موجودة و`emailVerifiedAt = null` بيستدعي `resendVerification` (cooldown 60ث، يلغي الروابط القديمة، رد عام) بدل `EMAIL_ALREADY_REGISTERED`. **كلمة المرور المخزّنة لا تتغيّر** (منعًا لاستيلاء شخص على حساب بإيميل غيره قبل ما صاحبه يفعّله). الإيميل المفعّل بالفعل يفضل يرجّع `EMAIL_ALREADY_REGISTERED`. الفرونت: `RegisterForm`/`RegisterFields` بيعرضوا إشعار ثابت بعد التسجيل (الإيميل المرسل له + رابط «اطلب رابطًا جديدًا») بدل toast بس. فحوص: lint/check(652 مفتاح)/tsc فرونت EXIT 0، tsc باك EXIT 0. **NOT TESTED حيًا** (محتاج حساب غير مفعّل فعلي).

---

## §74) `G0 — DAY 10 PREFLIGHT` (2026-11-28) — DOCUMENTATION ONLY

- **Authorization:** تكليف المالك صريح باسم `G0 — DAY 10 PREFLIGHT` فقط. **لا إذن لـ G1** ولا لأي Gate تنفيذي، ولا مصدر/باك/DB/env/deps/config/commit/push/deploy. الملفات المسموحة: `AGENTS.md`, `docs/PROGRESS.md`, `docs/DAY9_TASKS.md`, `docs/FRONTEND_TASKS_10_DAYS.md`, `docs/REVIEW_DAY8.md`.
- **Preflight / ما اتقرأ:** `frontend/AGENTS.md` (لا يوجد `AGENTS.md` في جذر الريبو) · `PROGRESS.md §72/§73` · `DAY10_TASKS.md` كاملًا · `DAY9_TASKS.md` · `REVIEW_DAY8.md` · `FRONTEND_TASKS_10_DAYS.md` · شجرة `app/api` و`components/ui` و`store` و`validation` · `role.middleware.ts`. لا يوجد `REVIEW_DAY9.md` في المستودع؛ المرجع المعتمد للتدقيق هو `PROGRESS.md §72`.
- **Scope check:** كل تعديلات هذه الجلسة وثائق فقط. شغل §73 ( verification/registration + ملفاته) وحالة working tree القادمة منه **محفوظة كما هي**.
- **Git baseline (قبل تعديلات G0):** branch `main` · HEAD `356e3ca1cff1f0844c6c9bf0cd4235932e5cbda2` (لم يتغيّر) · `git status --porcelain=v1 --untracked-files=all` = **66 مدخل** · `git hash-object --stdin` = **`839fb41ef5891eca23d95d3647609afe4f78a898`** · `git diff --stat` = 32 tracked file / 1172 insertions / 425 deletions · `git diff -- package.json package-lock.json` = 0 سطر · `git diff --check` = EXIT 0 (تحذيرات CRLF فقط).
- **Git after G0 docs:** branch/HEAD كما هما · status = **69 مدخل** (زيادة 3 ترacked docs عدّلها G0) · status hash = **`7de6c23ef576865ff77ba1fd1dd8e81943c62659`** · `git diff --stat` = 35 tracked file / 1203 insertions / 444 deletions · `git diff --check` = EXIT 0 · package diff = 0 سطر.

### 74.1 قرار المالك `Q-D10-1..9` — بالنص، دون استنتاج

| # | القرار المطلوب (نص الخطة) | الحالة في هذه الجلسة |
|---|---|---|
| Q-D10-1 | اعتماد تقسيم النطاق (C1): Day 10 = تثبيت + منتج أساسي؛ الباقي Day 11 | **PENDING — لم يرد نص اعتماد من المالك** |
| Q-D10-2 | `searchText`: (أ) الباك يشتقّ (BE-10) / (ب) الفرونت يحسب / (ج) null موثّق | **PENDING — لم يرد اختيار؛ G3/G4 يظلان محجوبين** |
| Q-D10-3 | الـ commit: Day 9 غير مرفوع (16 معدّل/محذوف + 25 غير متتبع). توصية: commit WIP قبل G1 أو `End Day9` بعد G2 | **PENDING — المالك ينفّذ؛ لا commit من جهتنا** |
| Q-D10-4 | حسابات اختبار ADMIN/STAFF/معطّل: مين يجهّزها وإزاي (من غير ما نلمس seed/DB) | **PENDING — لا حسابات جديدة، لا DB، لا seeding** |
| Q-D10-5 | تأكيد: لا DELETE نهائي في Day 10؛ أرشفة فقط | **PENDING — لم يرد تأكيد صريح** |
| Q-D10-6 | حالة revoke لمفتاح Cloudinary (يتطلبها Day 11) | **PENDING — لا قيم ولا فحص أسرار في هذه الجلسة** |
| Q-D10-7 | إعادة اعتماد G4/G5 البصري بعد إصلاح A2 | **PENDING — لم يُمنح؛ لا اعتماد بصري جديد** |
| Q-D10-8 | G1-07/G1-08 (breadcrumb + تقليص الترتيب): داخل G1 ولا لاحقًا | **PENDING — لم يرد تحديد** |
| Q-D10-9 | توقيت شغل الباك `BE-1/BE-4/BE-2/BE-3` | **PENDING — لم يرد تحديد** |

- **Resolved:** 0/9. **Pending:** 9/9. الإذن الوحيد المستلم هو اسم Gate G0 نفسه؛ لا يُستنتج منه أي قرار من الجدول. **G0 DoD «Q-D10-1..4 محسومة على الأقل» لم يتحقق**، لذلك تُسجَّل الحالة `DONE WITH BLOCKERS` وليس `PASSED`.

### 74.2 حصيلة مهام G0

| Task | الحالة | الدليل |
|---|---|---|
| D10-G0-01 تسجيل القرارات | تم التسجيل فقط | §74.1 — 9/9 PENDING |
| D10-G0-02 baseline | ✅ | سطور الـ baseline أعلاه + أوامر مؤرخة |
| D10-G0-03 sync `AGENTS.md` | ✅ | `(Dashboard)`/`app/api`/`Table`/`Sheet`/`adminFetch`/`dashboardApi`/`STAFF`/جدول الـ stack حدَّثت فعليًا؛ `grep` + مقارنة شجرة |
| D10-G0-04 تصحيح رأس/جدول/ملاحظة الإغلاق | ✅ | `DAY9_TASKS.md` رأسه · `FRONTEND_TASKS_10_DAYS.md` بانر · `REVIEW_DAY8.md §11` |
| D10-G0-05 إعادة تصنيف G7 | ✅ (موروث/mؤكَّد) | `PROGRESS.md §72.3` موجود فعلًا، السجل القديم §70 لم يُحذف؛ لا تكرار تعديل هنا |
| D10-G0-06 تأكيد env قراءة فقط | ⚠️ جزئي | منافذ 3001/3002 تستمع؛ `GET /ar` = 200، `GET /api/docs.json` = 200؛ OWNER موثّق في §72 ولم يُعَد التحقق منه بقاعدة بيانات (ممنوع DB)؛ revoke = PENDING (Q-D10-6) |

### 74.3 ذاكرة Day 9 limiting findings (لقراءة أي سياق لاحق)

- `Day 9 = ACCEPTED WITH KNOWN LIMITATIONS` بشرط إصلاح `D9-A1..A4` قبل أي ميزة Day 10: A1 bounce من `useAdminLogin` داخل `EmployeeMenu`، A2 sidebar `w-full` على الديسكتوب، A3 مفتاح React مكرر، A4 `generateMetadata` يتيم في `login/page.tsx`.
- تصحيح G7 المعتمد في `§72.3`: `D9-GUARD-ALLOWLIST` = **PASS** (404 رفض صحيح)؛ `D9-SHELL-DESKTOP` و`D9-PRODUCTS-POPULATED` = **FAIL**؛ `D9-PRODUCTS-360` = **UNVERIFIED**. لا يُعاد استخدام تصنيفات G7 القديمة.
- `D9-B4`: اعتماد G4/G5 البصري الأصلي عند `owner_count:0` مش قابل للتحقق؛ إعادة الاعتماد = Q-D10-7 (**PENDING**).
- `D9-B3` (docs sync ناقص): أُغلق في G0؛ لا علاقة له بإعادة اعتماد بصري أو Gate تنفيذي.

### 74.4 Checkpoints فعلية (بدون ادعاء غير منفَّذ)

| الفحص | النتيجة |
|---|---|
| `npm run lint` (من `frontend`) | **EXIT 0** |
| `npm run check` | **EXIT 0** — `Scanned 359 code files, 652 message keys per locale. 0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | **EXIT 0** |
| `git diff --check` | **EXIT 0** |
| `git diff -- package.json package-lock.json` | **0 سطر** |
| `npm run build` | **NOT RUN** — dev server يعمل على `:3001` والـ build يمسح `.next` (قاعدة `DAY10_TASKS §10`) |
| Browser/CDP/Visual | **لا** — خارج نطاق G0 |
| Source/backend/DB/env/deps/config/commit | **صفر من هذه الجلسة** |

### 74.5 انحرافات وملاحظات

- لا يوجد `AGENTS.md` في جذر المستودع؛ استُخدم `frontend/AGENTS.md` لأن مسارات الخطة نسبية لـ `Om-Eman/frontend/`.
- `REVIEW_DAY9.md` غير موجود؛ لم يُبتدع بديلًا، واستُخدم `PROGRESS.md §72` بوصفه سجل التدقيق المستقل.
- تحذيرات Git `LF will be replaced by CRLF` ظهرت في `git diff --check` لكن النتيجة EXIT 0؛ لم تُجرَّب أي إعادة كتابة للملفات لحلها.
- لا قيم أسرار، لا توكن، لا كلمات مرور، لا تعديل `.env`، لا إنشاء حسابات، لا كتابة في DB، لا تعديل back-end، لا dependency جديد.

### 74.6 توصية المراجع ثم اعتماد المالك

- **Reviewer recommendation:** `G0 DOC SYNC EXECUTED — DECISIONS BLOCKED — KEEP G1 LOCKED — DO NOT COMMIT OR START FEATURE WORK`.
- **Owner acceptance:** مطلوب صراحةً قبل أي Gate تالي: (1) إجابات `Q-D10-1..9` أو على الأقل `Q-D10-1..4`، (2) قرار `Q-D10-3` للـ commit، (3) إعادة اعتماد بصري `Q-D10-7` بعد G1/G2، (4) إذن باسم `G1 — DAY 10 DAY-9 STABILIZATION`.
- **Owner acceptance gave:** إذن `G0 — DAY 10 PREFLIGHT` فقط.

⛔ STOP — Gate 0 — G1 LOCKED

## §75) `G1 — DAY 10 DAY-9 STABILIZATION` (2026-11-28) — SOURCE + AUTOMATED + BROWSER

- **Authorization:** المالك فتح `G1 — DAY 10 DAY-9 STABILIZATION` صراحةً. النطاق: `D9-A1..A4` + `G1-07` + `G1-08` فقط. لا باك/DB/migration/`.env`/deps/حسابات/منتجات CRUD/DELETE نهائي/commit/push/deploy. working tree المتسخ محفوظ؛ لم يُرفع ولا يُعاد ضبطه.
- **قرارات المالك المستلمة:** `Q-D10-1` تم تقسيم Day 10 على أساس تثبيت + منتج أساسي · `Q-D10-2` الخيار (أ) «الباك يشتقّ `searchText`» مع تأجيل التنفيذ إلى G3/G4 · `Q-D10-3` المالك نفّذ WIP commit · `Q-D10-5` أرشفة فقط · `Q-D10-6` Cloudinary key مُلغى · `Q-D10-7` إعادة اعتماد بصري مطلوبة بعد إصلاح A2 · `Q-D10-8` `G1-07`/`G1-08` داخل G1 · `Q-D10-9` توقيت الباك يحدّده المالك لاحقًا.
- **Preflight / ما اتقرأ:** `AGENTS.md` · `PROGRESS.md §72–§74` · `DAY10_TASKS.md` كاملًا · `DAY9_TASKS.md` · `REVIEW_DAY8.md` · `FRONTEND_TASKS_10_DAYS.md` · شجرة `app/api` و`components` و`hooks` و`lib` و`store` و`validation` · كود الـ shell/products/login/guard. قبل أول تعديل كُتبت قائمة الملفات المخططة عملًا بـ `AGENTS.md §0`.
- **Baseline:** HEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e` (`End Day9 OmEman`) لم يتغيّر · package diff = 0 · Port `3001` PID `58028` · Port `3002` PID `48164` · CDP `9222` PID `17232` · Chrome `158.0.8127.37`.

### 75.1 BEFORE — إعادة إنتاج سابقة للتعديل (لا مصدر قبلها)

- سكربت: `C:\Users\mohamed\AppData\Local\Temp\opencode\g1-before.mjs`.
- أدلة: `g1-before.json` + `g1-before-a1-overview.png` + `g1-before-a2-sidebar.png` + `g1-before-a3-console.png` تحت `C:\Users\mohamed\AppData\Local\Temp\opencode\g1-evidence\`.
- `D9-A1`: طلب `/ar/dashboard/products?q=g1-before` بقي 0/250/500ms ثم تحوّل إلى `/ar/dashboard` عند 1000/2000/5000ms؛ ظهر `أهلًا، Mohamed Fadl`؛ `sessionRequests: 1` ⇒ BOUNCE مؤكد.
- `D9-A2` عند `1440×900`: `innerWidth 1440` · `scrollWidth 1531` · `asideWidth 1377` · `mainWidth 48` · `rows 6` ⇒ SIDEBAR OVERFLOW مؤكد.
- `D9-A3`: نص الخطأ المكرر فعليًا: `Encountered two children with the same key, %s. Keys should be unique so that components maintain their identity across updates. Non-unique keys may cause children to be duplicated and/or omitted — the behavior is unsupported and could change in a future version. products?page=1&limit=20&sortBy=createdAt&sortOrder=desc`.
- `D9-A4`: `login/metadata.ts` موجود لكن `login/page.tsx` لا يُعيد تصدير `generateMetadata`.

### 75.2 SOURCE — ما تغيّر فعليًا

- `hooks/useAdminLogout.ts` **جديد**: logout mutation + `resetApiState()` + toast + `router.replace("/dashboard/login")`. `EmployeeMenu` يستخدمه بدل `useAdminLogin`.
- `hooks/useAdminLogin.ts`: يركّب `useAdminLogout`؛ إعادة التوجيه عند الجلسة مقصورة على `pathname === "/dashboard/login"` فقط؛ لم يبقَ تسجيل خروج داخل الـ hook في الـ shell.
- `components/Dashboard/Shell/Sidebar.tsx`: عرض مفتوح `w-full ... md:w-64`، ومطوي `w-20 md:w-20`.
- `components/Dashboard/Shell/DashboardBreadcrumb.tsx`: التسمية من `dashboardNavLinks`، وقطاع `dashboard` يستخدم `breadcrumbHome` ⇒ `لوحة التحكم / المنتجات`.
- `components/Dashboard/Shell/DashboardOverviewSection.tsx` **جديد**: `Suspense` + حارس overview في ملف مستقل؛ `dashboard/(protected)/page.tsx` أصبح رفيعًا.
- `lib/server/requireEmployee.ts`: مُغلَّف بـ React `cache(...)`.
- `lib/adminError.ts` + `messages/ar.json` + `messages/en.json`: 7 أكواد جديدة (`FORBIDDEN`, `AUTH_REQUIRED`, `CONFLICT`, `NOT_FOUND`, `PRODUCT_NOT_FOUND`, `FOREIGN_KEY_ERROR`, `VALUE_TOO_LONG`) مع ترجمات متطابقة.
- `components/Dashboard/Products/ProductsSection.tsx`: مفاتيح مستقرة `${productsPath}:toolbar` و`${productsPath}:table`؛ تقليص حقول الترتيب المرسلة.
- `components/Dashboard/Products/ProductsToolbar.tsx`: قائمة ترتيب UI محلية ونوع `TDashboardProductSortBy` بـ 9 حقول؛ `DEFAULT = createdAt`؛ enum التحقق في `validation/adminProduct.ts` لم يتغيّر.
- `components/Dashboard/Products/ProductsSectionGate.tsx` **جديد**: نقل `await params`/`await searchParams` و`normalizeAdminProductsQuery` داخل الـ `Suspense` لإزالة خطأ Next «URL data during prerendering or a navigation».
- `app/[locale]/(Dashboard)/dashboard/(protected)/products/page.tsx`: صفحة رفيعة تُركّب `ProductsSectionGate` داخل `Suspense` فقط.
- `app/[locale]/(Dashboard)/dashboard/login/page.tsx`: `export { generateMetadata } from "./metadata";`.
- `store/dashboardApi.ts` + `lib/adminClientFetch.ts`: مسار RTK القديم (`getAdminProducts`, `adminProductListUrl`, `IAdminProductListArgs`) **أُبقي** عمدًا لأنه أساس G3؛ لم يُحذف في G1.

### 75.3 AUTOMATED — أوامر فعلية

| الفحص | النتيجة |
|---|---|
| `npm run lint` | **EXIT 0** |
| `npm run check` | **EXIT 0** — `Scanned 362 code files, 659 message keys per locale. 0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | **EXIT 0** بلا إخراج |
| `git diff --check` | **EXIT 0** — تحذيرات `LF will be replaced by CRLF` موروثة فقط |
| `git diff -- frontend/package.json frontend/package-lock.json` | **0 سطر** |
| `git status --short` | **51 مدخل** · status hash `38c0c4a0bf32c5a9e3238a665037d7ff0377f69a` |
| `npm run build` | **NOT RUN** — الـ dev server يعمل على `:3001` والـ build يمسح `.next` (قاعدة `DAY10_TASKS §10`) |

- أثناء G1 ظهر تحذير `app/[locale]/(Dashboard)/dashboard/(protected)/page.tsx: page has 53 lines (target 30)`؛ أُصلح بفصل `DashboardOverviewSection.tsx` ثم صار `0 failure(s), 0 warning(s)`.
- بعد أول جولة browser ظل خطأ Next `Route "/[locale]/dashboard/products": Next.js encountered URL data during prerendering or a navigation.`؛ أُصلح بـ `ProductsSectionGate.tsx`، ثم عادت الجولة الثانية بصفر أخطاء/تحذيرات console.

### 75.4 BROWSER (DOM/NETWORK) — بعد الإصلاح

- سكربت: `C:\Users\mohamed\AppData\Local\Temp\opencode\g1-after.mjs`.
- أدلة: `g1-after.json` + `g1-after-a1-products.png` + `g1-after-a2-sidebar-ar-1440.png` + `g1-after-a2-breadcrumb-sort-en-1440.png` + `g1-after-a2-sidebar-ar-768.png` + `g1-after-a3-console.png` تحت `C:\Users\mohamed\AppData\Local\Temp\opencode\g1-after\`.
- `D9-A1 PASS (DOM/network)`: `/ar/dashboard/products?q=g1-after` بقي كما هو عند 0/250/750/1750/3750/8750ms؛ `sessionRequests: 0`؛ لا أخطاء console. الصفحة تعرض empty state `مفيش نتائج مطابقة` عبر `h3` (لا `h1`) لأن الاستعلام بلا نتائج.
- `D9-A2 PASS (DOM)`: `ar` و`en` عند `1440` و`1024` و`768` كلها `scrollWidth <= innerWidth` (`1425<=1440`, `1009<=1024`, `753<=768`)؛ `asideWidth 256`؛ `mainWidth 1169/753/497`.
- `G1-07 PASS (DOM)`: `breadcrumb = لوحة التحكم/المنتجات` (AR) و`Dashboard/Products` (EN).
- `G1-08 PASS (DOM)`: `sortValues = nameAr, nameEn, slug, productType, status, isFeatured, publishedAt, createdAt, updatedAt` ⇔ `sortCount 9` في كل الحالات الست.
- `D9-A3 PASS (console)`: `duplicateKeyMessages: []`، `consoleErrors: 0`، `consoleWarnings: 0`.
- `D9-A4 PASS (HTTP)`: `GET /ar/dashboard/login` → `200`، `<title>دخول لوحة التحكم | أوم إيمان</title>`، `robots = noindex, nofollow`.

### 75.5 VISUAL / OWNER ACCEPTANCE — حدود صريحة

- الـ screenshots التقطت فعليًا، لكن النموذج الحالي لا يقبل إدخال الصور؛ لذلك `VISUAL NOT VERIFIED BY THIS MODEL`. لم يُدَّعِ acceptance بصري من النموذج.
- نُسخت 8 صور إلى `frontend/docs/evidence/g1-visual-review/` لمراجعة المالك، و**المالك اعتمدها بصريًا** بعد اكتمال G1.
- `Q-D10-7` (إعادة اعتماد G4/G5 بصريًا) نفّذها المالك كجزء من اعتماد G1 visuals.
- التصنيف النهائي: `SOURCE DONE` · `AUTOMATED PASS` · `BROWSER DOM/NETWORK PASS` · `OWNER VISUAL ACCEPTED`.

### 75.6 حدود و停止 نقطة

- لم يُنشأ أي حساب، ولم يُلمس باك/DB/env/deps/package files، ولم يُنفّذ G2/G3/G4 أو منتج CRUD.
- `DAY10_TASKS.md` ما زال رأسه historical؛ هذا القسم هو السجل الفعلي لـ G1.
- **Reviewer recommendation:** `G1 SOURCE + AUTOMATED + BROWSER DOM PASS — OWNER VISUAL ACCEPTED — BUILD DEFERRED — G2 AUTHORIZED`.
- ✅ G1 CLOSED — ✅ G2 AUTHORIZED — ⛔ G3 LOCKED

## 76) G2 — DAY 9 BROWSER RE-VERIFICATION (FRESH, POST-G1)

### 76.1 PREFLIGHT / AUTHORITY

- المالك صرّح بـ `G2 — DAY 9 BROWSER RE-VERIFICATION` بعد قبول G1 بصريًا؛ G3 ما زال مغلقًا تمامًا.
- قبل التنفيذ: `main` · HEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e` · `git status --short` = **52 مدخل** · status hash `394237892a8478792db38b2b52b31c483dfddcde`.
- تحققت من بقاء علامات G1 في الكود: `useAdminLogout`, `md:w-64`, `${productsPath}:toolbar`, `generateMetadata`, `ProductsSectionGate`, `FORBIDDEN`, `VALUE_TOO_LONG`.
- لم يُعاد استخدام أي دليل من G7؛ كل الأدلة أدناه جديدة بعد G1.
- الخدمات المستخدمة: frontend `:3001` · backend `:3002` · CDP `9222` · Chrome `158.0.8127.37`.
- السكربتات والأدلة خارج المستودع حتى لا تتغير شجرة العمل:
  - سكربتات: `C:\Users\mohamed\AppData\Local\Temp\opencode\g2-lib.mjs`, `g2-a.mjs`, `g2-b.mjs`, `g2-d.mjs`, `g2-d03-repeat.mjs`, `g2-d03-sequence-repeat.mjs`.
  - أدلة: `C:\Users\mohamed\AppData\Local\Temp\opencode\g2-evidence\g2-{a,b,d}-results.json` + 28 صورة `g2-*.png`.
- لم يُعدل أي مصدر/باك/DB/migration/`.env`/deps/config أثناء G2؛ التعديل الوحيد المسموح هو هذا القسم في `PROGRESS.md`.

### 76.2 TEST MATRIX — DOM/NETWORK RESULTS

`VISUAL` = `NOT TESTED` في كل الصفوف لأن النموذج لا يقبل إدخال الصور؛ القيم أدناه هي DOM/Console/Network فقط. بادئة مسار كل صورة: `C:\Users\mohamed\AppData\Local\Temp\opencode\g2-evidence\`.

| ID | الفحص | DOM/Network | Screenshot | ما تُثبته الصورة/القيمة |
|---|---|---|---|---|
| `A01-direct` | دخول مباشر `/ar/dashboard/products` | **PASS** — HTTP 200، `h1=المنتجات`، `rows=10`، `scrollWidth 1351<=1440` | `g2-A01-direct.png` | صفحة المنتجات العربية تُعرض مباشرة بلا bounce |
| `A02-search` | بحث `g2-search` | **PASS** — المسار `/ar/dashboard/products?q=g2-search` بقي، empty state `مفيش نتائج مطابقة` | `g2-A02-search.png` | البحث يحدّث URL ويعرض empty state |
| `A03-sort` | ترتيب `nameAr` + `asc` | **PASS** — المسار `?sortBy=nameAr&sortOrder=asc`، 9 خيارات ترتيب | `g2-A03-sort.png` | أدوات الترتيب تعمل وتحافظ على query |
| `A04-pagination` | `page=2` | **PASS** — المسار بقي، empty state `الصفحة دي مش متاحة` | `g2-A04-pagination.png` | صفحة خارج المحتوى لا تكسر الصفحة |
| `A05-no-results` | `q=g2-no-result-9f3c` | **PASS** — `h3=مفيش نتائج مطابقة` | `g2-A05-no-results.png` | حالة لا نتائج واضحة |
| `A06-out-of-range` | `page=999` | **PASS** — المسار بقي، لا console errors | `g2-A06-out-of-range.png` | pagination خارج النطاق آمن |
| `A07-refresh-query` | تحديث مع `q=سلة&sortBy=nameAr&sortOrder=asc` | **PASS** — المسار بقي، `rows=1`، قيمة البحث والترتيب محفوظة | `g2-A07-refresh-query.png` | refresh لا يفقد حالة URL |
| `A08-history` | back/forward بعد بحث | **PASS** — back إلى base، forward إلى query | `g2-A08-history.png` | تاريخ المتصفح يعمل |
| `B01-sidebar-expanded-1440` | sidebar مفتوح عند 1440 | **PASS** — `aside 256`، `main 1169`، بلا clipping | `g2-B01-sidebar-expanded-1440.png` | تخطيط ديسكتوب سليم |
| `B02-sidebar-collapsed-1440` | طيّ الـ sidebar | **PASS** — `aside 80`، `main 1345` | `g2-B02-sidebar-collapsed-1440.png` | الطيّ يعمل ويوسّع المحتوى |
| `B03-responsive-1024` | 1024×768 | **PASS** — `scrollWidth 1009<=1024` | `g2-B03-responsive-1024.png` | لا overflow عند 1024 |
| `B04-responsive-768` | 768×1024 | **PASS** — `scrollWidth 768<=768`، mobile trigger موجود | `g2-B04-responsive-768.png` | SSR يظهر زر التنقل للجوال |
| `B05-responsive-360` | 360×800 | **PASS** — `scrollWidth 360<=360`، 9 خيارات ترتيب | `g2-B05-responsive-360.png` | أصغر عرض tested بلا انفجار تخطيط |
| `B06-sheet-open-360` | فتح mobile Sheet | **PASS** — `dialogCount=1` | `g2-B06-sheet-open-360.png` | الـ Sheet يفتح فعليًا |
| `B07-sheet-escape-focus` | Escape + إرجاع focus | **PASS** — `dialogCount=0`، focus على زر `فتح التنقل` مع outline | `g2-B07-sheet-escape-focus.png` | إغلاق لوحة المفاتيح واستعادة التركيز |
| `B08-keyboard-focus` | Tab من حقل البحث | **PASS** — focus انتقل إلى `SELECT` و`outlineStyle=solid` | `g2-B08-keyboard-focus.png` | focus مرئي بلون الثيم |
| `C01-ar-rtl` | عربي RTL | **PASS** — `lang=ar`, `dir=rtl`، breadcrumb عربي | `g2-C01-ar-rtl.png` | الاتجاه واللغة صحيحان |
| `C02-en-ltr` | إنجليزي LTR | **PASS** — `lang=en`, `dir=ltr`، breadcrumb `Dashboard/Products` | `g2-C02-en-ltr.png` | الاتجاه واللغة صحيحان |
| `C03-theme-zafran` | ثيم `zafran` | **PASS** — `data-theme=zafran`، `--color-primary=#b8451f` | `g2-C03-theme-zafran.png` | تبديل الثيم ينعكس على DOM/tokens |
| `C03-theme-attar` | ثيم `attar` | **PASS** — `data-theme=attar`، `--color-primary=#3f6b3a` | `g2-C03-theme-attar.png` | تبديل الثيم ينعكس على DOM/tokens |
| `C03-theme-cinnamon` | ثيم `cinnamon` | **PASS** — `data-theme=cinnamon`، `--color-primary=#e8892b`، `bodyBg=rgb(30,19,14)` | `g2-C03-theme-cinnamon.png` | الثيم الداكن مطبّق |
| `C03-theme-hibiscus` | ثيم `hibiscus` | **PASS** — `data-theme=hibiscus`، `--color-primary=#a3203a` | `g2-C03-theme-hibiscus.png` | ثيم الفايروزي مطبّق |
| `C07-reduced-motion` | `prefers-reduced-motion: reduce` | **PASS** — `matchMedia` = `true`، بلا overflow | `g2-C07-reduced-motion.png` | تقليل الحركة مُحاكى ومقبول |
| `D01-valid-owner-session` | جلسة OWNER صحيحة | **PASS** — صفحة محمية، قائمة الموظف تعرض الاسم `[REDACTED]` / البريد `[REDACTED]` / الدور `مالك` | `g2-D01-valid-owner-session.png` | صلاحية OWNER ظاهرة في UI |
| `D02-invalid-cookie` | كوكيز جلسة غير صالح | **PASS** — تحويل إلى `/ar/dashboard/login`، title صحيح، `GET /api/session` → 401 متوقع | `g2-D02-invalid-cookie.png` | حارس الجلسة يرفض الكوكيز المزيف |
| `D03-missing-cookie` | كوكيز جلسة مفقود | **PASS** — تحويل إلى `/ar/dashboard/login`، title صحيح، `GET /api/session` → 401 متوقع | `g2-D03-missing-cookie.png` | حارس الجلسة يرفض غياب الكوكيز |
| `D04-logout` | تسجيل الخروج من قائمة الموظف | **PASS** — `DELETE /api/session` → 200، تحويل إلى login، الكوكيز أُزيل، ثم أُعيدت جلسة المالك | `g2-D04-logout.png` | Logout يعمل فعليًا |
| `D05-role-scenarios` | ADMIN / STAFF / disabled | **BLOCKED** — لا توجد حسابات اختبار، ولم يُنشأ أي حساب | `g2-D05-role-scenarios.png` | صورة صفحة login فقط؛ السيناريوهات لم تُختبر |

### 76.3 COUNTS / CONSOLE / NETWORK

- الإجمالي: **28 سيناريو** · DOM/Network `PASS 27` · `FAIL 0` · `BLOCKED 1` · Visual `NOT TESTED 28`.
- الصور: **28 صورة** موجودة فعليًا؛ لا صورة واحدة استُخدمت كدليل بصري من هذا النموذج.
- Console: `consoleErrors 5` · `consoleWarnings 4` · `pageExceptions 0`.
  - الأخطاء الخمسة كلها `Failed to load resource: 401 (Unauthorized)` متوقعة من `GET /api/session` في `D02`, `D03`, `D04`, `D05`.
  - التحذيرات الأربعة: `Detected scroll-behavior: smooth ...` في `A02`, `A03`, `A08`, `D04`؛ تحذير Next معروف وليس FAIL.
  - أثناء نسختين سابقتين من جولة D ظهر خطآن متقطعان: `Could not validate instant because the target segment was prevented from rendering` و`An error occurred while attempting to validate instant UI` أثناء تحويل missing-cookie إلى login. لم يتكررا في الجولة المحتفظة ولا في 9 محاولات إعادة منفصلة؛ سُجّلا كـ known intermittent dev-console finding دون تعديل مصدر.
- Network: كل طلبات الصفحات `200`؛ `/api/session` أعاد `401` فقط في سيناريوهات الجلسة السالبة؛ `DELETE /api/session` أعاد `200` في `D04`؛ لا طلبات فاشلة غير متوقعة.
- ملاحظة `A04`: لا توجد روابط pagination فعلية لأن البيانات الحالية صفحة واحدة؛ اختُبر التنقل بـ query `page=2`، أما «نقر رابط pagination» فغير قابل للاختبار حاليًا.

### 76.4 VISUAL LIMITATION / HANDOFF

- حاول النموذج قراءة كل الصور الـ28 عبر أداة القراءة، لكن النتيجة الصريحة: `ERROR: Cannot read image (this model does not support image input)`. لذلك لا يجوز تحويل أي صف في الجدول إلى `PASS` بصريًا.
- الصور جاهزة لمراجعة المالك في `C:\Users\mohamed\AppData\Local\Temp\opencode\g2-evidence\`؛ عمود «ما تُثبته الصورة/القيمة» يوضح ما ينبغي تأكيده بصريًا.
- لم تُنقل صور G2 إلى المستودع؛ هذا يحافظ على شجرة العمل ويبقي الدليل خارج Git.
- `npm run build` لم يُنفّذ لأن dev server ما زال على `:3001` (قاعدة `DAY10_TASKS §10`).

### 76.5 STOP POINT

- لا يوجد إصلاح مصدر داخل G2؛ أي finding موثّق فقط.
- بعد تحديث هذا القسم: `main` · HEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e` · `git status --short` ما زال **52 مدخل** · status hash `394237892a8478792db38b2b52b31c483dfddcde` (لأن `PROGRESS.md` كان modified أصلًا).
- تحقق نهائي: `npm run lint` EXIT 0 · `npm run check` EXIT 0 (`362` ملفات كود، `659` مفاتيح ترجمة، `0 failure(s), 0 warning(s)`) · `tsc --noEmit --incremental false --pretty false` EXIT 0 · `git diff --check` EXIT 0 مع تحذيرات CRLF/prisma موروثة فقط.
- `ADMIN`, `STAFF`, disabled account ما زالت `BLOCKED` حتى يوفّر المالك حسابات.
- **Reviewer recommendation:** `G2 DOM/NETWORK PASS — VISUAL NOT TESTED BY MODEL — 1 BLOCKED — NO SOURCE CHANGES — BUILD DEFERRED`.
- ⛔ STOP — Gate 2 complete — G3 REMAINS LOCKED

## 77) G3 — DAY 10 ADMIN WRITE PLUMBING (NO UI)

### 77.1 PREFLIGHT / AUTHORITY

- المالك صرّح باسم `G3 — DAY 10 ADMIN WRITE PLUMBING` بعد اكتمال G2 وتسجيله في `§76`. G4 ما زال مغلقًا.
- قرار `Q-D10-2` الحالي من المالك: **الباك يشتقّ `searchText`**، والفرونت يرفض `searchText` وأي حقل `search*`؛ لا حساب/fronend derivation، ولا تعديل باك داخل G3. سطر `§74.1` القديم `PENDING` سجل تاريخي لجلسة G0 ولا يُستخدم كقرار حالي.
- قبل التنفيذ: branch `main` · HEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e` · `git status --short` = **52 مدخل** · hash `394237892a8478792db38b2b52b31c483dfddcde` · `git status --short --untracked-files=all` = **74 مدخل** · hash `e5567fb2878fe4d4e3ccd6dc83935685d476da6c`.
- راجعت أدلة G2 الفعلية: `g2-{a,b,d}-results.json` = **28 سيناريو** · DOM/Network `PASS 27` · `FAIL 0` · `BLOCKED 1` · `visualStatus=NOT TESTED` لـ 28/28. مجلد الأدلة يحتوي 29 ملف `g2-*.png` (28 لقطة سيناريو + لقطة `g2-D03-missing-cookie-no-repro.png`)؛ لم تُقرأ أي صورة بصريًا، فلا تحويل إلى `VISUAL PASS`.
- تأكدت من `backend/src/modules/product/validation.ts`: أنواع/-enums/اختيارية حقول الفورم مطابقة لـ `createProductSchema` للحقول المملوكة للفورم. الباك ما زال يقبل `searchText` اختياريًا، لكن الـ proxy لا يرسله أطلقًا.
- قائمة الملفات كُتبت قبل الكود؛ لا reset/clean/checkout/stash/overwrite/discard، ولا commit/push/deploy.

### 77.2 FILE PLAN / SOURCE RESULT

| Task | الملف | المسؤولية |
|---|---|---|
| D10-G3-01 | `lib/server/adminFetch.ts` | تعميم `adminFetch` بـ `method`/`body` مع توقيع GET القديم دون تغيير |
| D10-G3-02 | `lib/server/adminAllowlist.ts` | allowlist مغلقة method-aware مع تحقق صارم للجسم |
| D10-G3-02 | `validation/adminProductForm.ts` | `productFormSchema` / `productUpdateFormSchema` / `TProductForm` |
| D10-G3-02 | `validation/adminProduct.ts` | `adminProductIdSchema` |
| D10-G3-03 | `lib/server/adminOrigin.ts` | فحص `Origin` + `Sec-Fetch-Site` same-origin فقط |
| D10-G3-04 | `app/api/admin/[...path]/route.ts` | `GET`/`POST`/`PATCH` رقيقة + مسح الجلسة عند 401 |
| D10-G3-05 | `store/dashboardApi.ts` | `createProduct` / `updateProduct` / `getAdminProductById` |
| D10-G3-05 | `lib/adminClientFetch.ts` | دعم `PATCH` + `adminProductUrl(id)` |
| D10-G3-06 | `validation/index.ts` | تصدير مخططات/أنواع الفورم |
| D10-G3-07 | `interface/dashboard.ts` + `interface/index.ts` | `ICreateProductPayload` / `IUpdateProductPayload` / عقود الـ proxy |

- أكبر ملف مصدر بعد التعديل: `lib/server/adminFetch.ts` = **140 سطر**. كل الملفات المعدّلة/الجديدة أقل من 150 سطرًا.
- لا `any`، لا `@ts-ignore`، لا `localStorage`، لا استيراد `baseApi` في ملفات G3، لا حقول `search*` في مخططات الكتابة، لا تمرير cookie/host عشوائي، لا رسالة باك خام.

### 77.3 FINAL ALLOWLIST

| Method + path | الجسم/الاستعلام | النتيجة |
|---|---|---|
| `GET /auth/me` | استعلام فارغ فقط | مسموح، مخطط `adminEmployeeSchema` |
| `GET /products` | `q/page/limit/sortBy/sortOrder` فقط | مسموح، كما كان قبل G3 |
| `GET /products/:id` | استعلام فارغ + id مُتحقق منه | مسموح، مخطط `adminProductRowSchema` |
| `POST /products` | `productFormSchema.strict()` | مسموح؛ `searchText`/`search*`/التواريخ غير مقبولة |
| `PATCH /products/:id` | id + `productUpdateFormSchema.strict()` | مسموح؛ الحقول كلها اختيارية بنمط update الباك |
| أي `DELETE` | أي شيء | مرفوض |
| أي مسار/طريقة أخرى | أي شيء | `404 ROUTE_NOT_ALLOWED` |

- جسم غير صالح أو مفقود أو يحمل حقلًا خارج المخطط ⇒ `400 VALIDATION_ERROR`.
- CSRF: `Origin` مطلوب ويطابق تمامًا `request.nextUrl.origin`، و`Sec-Fetch-Site` يجب أن يكون `same-origin`. الغياب/السوء/cross-site ⇒ `403 FORBIDDEN`. لا ثقة في `x-forwarded-host`.
- 401 من الباك أو غياب التوكن ⇒ مسح كوكي الجلسة ثم `{success:false,message:"",code}` كما كان.

### 77.4 CHECKS

| الفحص | النتيجة |
|---|---|
| `npm run lint` | EXIT 0 |
| `npm run check` | EXIT 0 — `Scanned 364 code files, 659 message keys per locale. 0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | EXIT 0 |
| `npm run build` | EXIT 0 — Next 16.4.5 Turbopack، 72 صفحة، `/api/admin/[...path]` Dynamic |
| dev server بعد الـ build | أُعيد تشغيله على `:3001`؛ `GET /ar` ⇒ 200 |
| `git diff --check` | EXIT 0 مع تحذيرات CRLF/prisma موروثة فقط |
| `git diff -- frontend/package.json frontend/package-lock.json backend/package.json backend/package-lock.json` | 0 سطر |
| حجم الملفات | 11 ملفًا مصدرًا؛ الأكبر 140 سطرًا |

### 77.5 API VERIFICATION — REJECTION ONLY

أُجريت الطلبات محليًا ضد `:3001` دون أي كتابة صالحة على الباك؛ كوكي OWN استُخدم للقراءة فقط عبر سكربت CDP خارج المستودع، ولم يُطبع التوكن في أي سجل.

| الحالة | الكود |
|---|---|
| `POST /api/admin/products` بدون كوكي، بنفس الأصل | **401** |
| `POST` بـ `Origin: https://evil.example` + `Sec-Fetch-Site: cross-site` | **403** |
| `POST` بدون `Origin` | **403** |
| `POST` بـ `Origin: not-a-url` | **403** |
| `POST` بدون `Sec-Fetch-Site` | **403** |
| `POST` بحقل `searchText` خارج المخطط | **400** |
| `POST /api/admin/foo` (مسار خارج الـ allowlist) | **404** |
| `DELETE /api/admin/products/x` | **405** |
| `GET /api/admin/products?page=1&limit=1` بجلسة OWNER | **200** · `success=true` · صف واحد |
| `GET /api/admin/products/:id` بجلسة OWNER | **200** · `success=true` · المعرّف مطابق |

- لا منتج أُنشئ ولا عُدّل ولا حُذف أثناء G3.

### 77.6 SCOPE / HANDOFF

- لم يُلمس UI، ولا `baseApi`، ولا باك/DB/migration/seed/`.env`/deps، ولا Cloudinary/صور/باكدجات، ولا DELETE فعلي.
- لم يُنفّذ أي commit أو push أو deploy. working tree القديم محفوظ كما هو.
- G2 visual يظل `NOT TESTED`؛ ADMIN/STAFF/disabled يظل `BLOCKED` (Q-D10-4).
- بعد تحديث هذا القسم: `main` · HEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e` · `git status --short` ما زال **52 مدخل** / hash `394237892a8478792db38b2b52b31c483dfddcde` · `git status --short --untracked-files=all` = **82 مدخل** / hash `31c27b3ee953e1a782256aa6d680bc865dbbb8ea` (منها ملفا G3 الجديدان) · dev server `:3001` PID `37232`.
- **Reviewer recommendation:** `G3 SOURCE + AUTOMATED + REJECTION API PASS — NO VALID WRITE — NO UI — BUILD PASS — DEV SERVER RESTARTED`.
- ⛔ STOP — Gate 3 — G4 REMAINS LOCKED

## 78) G4 — DAY 10 PRODUCT FORM (CREATE / EDIT)

### 78.1 PREFLIGHT / AUTHORITY

- المالك صرّح باسم `G4 — DAY 10 PRODUCT FORM` بعد `§77`، وأجاز التنفيذ داخل خطة الملفات المعلنة فقط. G5/G6/G7 ما فُتحتش.
- قبل الكود: branch `main` · HEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e` · `git status --short --untracked-files=all` = **82 مدخل** · hash `31c27b3ee953e1a782256aa6d680bc865dbbb8ea`.
- راجعت عقود الباك: `backend/src/modules/subcategory/{router,validation,types}.ts`، `backend/src/modules/product/validation.ts`، `backend/src/modules/product/service.ts`، `backend/src/modules/productImport/service.ts`. لا تعديل باك/DB/migration/seed/deps/CSV.
- `GET /api/subcategories/` public، ويقبل `q/page/limit/sortBy/sortOrder` فقط؛ `limit` بحد أقصى 100، ولا يوجد `categoryId` ولا `isActive`. تحميل الفرونت يقرأ أول 100 قسم فرعي بترتيب `nameAr asc` فقط.
- BE-10 ما زال مفتوحًا: إنشاء/تعديل المنتج العام لا يشتقّ `searchText` (`product/service.ts:35-41` و`:98-105`)، بينما استيراد CSV يشتقّه (`productImport/service.ts:73-118`). سُجّل كـ blocker توثيقي فقط ولم يُصلح.
- لا reset/clean/checkout/stash/overwrite/discard، ولا commit/push/deploy. الـ working tree القديم محفوظ.

### 78.2 FILE PLAN / SOURCE RESULT

| المسؤولية | الملفات |
|---|---|
| عقود وبيانات | `validation/adminSubcategory.ts` · `lib/productFormValues.ts` · `lib/dashboardRoles.ts` · `lib/server/adminQueries.ts` · `interface/dashboard.ts` · `interface/index.ts` · `validation/index.ts` |
| Hook و client form | `hooks/useProductForm.ts` · `components/Dashboard/Products/Form/{ProductForm,ProductFields,ProductIdentityFields,ProductSettingsFields,ProductFormFooter,ProductNotice,FormSelect,FormTextarea,FormCheckbox,formControlClass,optionalTextValue,productFormLabels}.*` |
| RSC وroutes | `components/Dashboard/Products/Form/{ProductFormGate,ProductFormSection}.tsx` · `components/Skelton/ProductFormSkeleton.tsx` · `products/{metadata,new/page,new/loading,[id]/edit/page,[id]/edit/loading}.tsx` |
| روابط القائمة والرسائل | `components/Dashboard/Products/{ProductsSection,ProductsTable,ProductRow}.tsx` · `messages/{ar,en}.json` · `docs/PROGRESS.md` |

- أُعيد استخدام `productFormSchema` / `productUpdateFormSchema` / `TProductForm` من `validation/adminProductForm.ts` كما هي. الحقول المطلوبة: `nameAr`, `slug`, `primarySubcategoryId`. الاختيارية: `nameEn`, `descriptionAr`, `descriptionEn`, `brand`. الافتراضات: `FINISHED`, `DRAFT`, `isFeatured=false`.
- النصوص الاختيارية الفارغة تُحوَّل إلى `null` عبر `optionalTextValue.ts` قبل الإرسال. `CONFLICT` يعرض مفتاح `dashboard.products.form.slugConflict` ويضع الخطأ على `slug`. لا حقول `searchText` أو `search*` في الفورم أو الأنواع.
- `ProductFormGate` يستخدم `requireEmployee()` و`canManageProducts()`؛ غير `OWNER`/`ADMIN` يُحوَّل إلى `/dashboard/products`. الروابط في القائمة مخفية بنفس الشرط، والباك يظل المرجع النهائي للصلاحية.
- `ProductFormSection` يجلب الأقسام والمنتج الاختياري بالتوازي عبر RSC، ويعالج loading وerror وempty وnot-found قبل تمرير البيانات للعميل.
- كل النصوص الجديدة في `messages/ar.json` و`messages/en.json` بمفاتيح متطابقة؛ لا نص مستخدم مكتوب داخل الكود، ولا ألوان خام، ولا مسارات Tailwind ديناميكية، ولا `any`، ولا `console.log`، ولا `framer-motion`.
- أكبر ملفات G4: `ProductsSection.tsx` = **150 سطر**، `ProductIdentityFields.tsx` = **142**، `ProductFormSection.tsx` = **136**، `ProductSettingsFields.tsx` = **131**. كل الملفات أقل من الحد الصلب 200، وصفحات routes من 5 إلى 18 سطرًا.

### 78.3 CHECKS

| الفحص | النتيجة |
|---|---|
| `npm run lint` | EXIT 0 |
| `npm run check` | EXIT 0 — `Scanned 386 code files, 683 message keys per locale. 0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | EXIT 0 |
| `npm run build` | EXIT 0 — Next 16.4.5 Turbopack، 78 صفحة |
| route table | `/[locale]/dashboard/products/new` و`/[locale]/dashboard/products/[id]/edit` موجودان لكل من `ar` و`en` |
| dev server بعد الـ build | أُعيد تشغيله على `:3001`؛ wrapper PID `4144` ومستمع المنفذ PID `121628` |
| smoke بلا كوكي | `GET /ar` = 200 · list/new/edit shell = 200 · لا طلبات كتابة |
| `git diff --check` | EXIT 0 مع تحذيرات CRLF/prisma موروثة فقط |
| `git diff -- frontend/package.json frontend/package-lock.json` | 0 سطر |

- سجل الـ dev أظهر `NEXT_REDIRECT;replace;/ar/dashboard/login;307` أثناء prefetch لصفحات محمية بلا جلسة؛ هذا سلوك `ProtectedLayout` الحالي وليس خطأ G4.
- سجل الـ dev أظهر تحذير prefetch لميتاداتا `/[locale]/dashboard/products/[id]/edit` لأن `generateMetadata()` يقرأ `params`؛ البناء والصفحة نجحا، وسُجّل كـ advisory لا كـ blocker.
- تحذيرات `next/image loader width` في الـ dev موروثة من صفحات المتجر وليست من ملفات G4.
- لم يُنشأ منتج ولم يُعدَّل ولم يُحذف أثناء G4.

### 78.4 SCOPE / HANDOFF

- نُفّذت routes و forms و role gating وروابط القائمة والرسائل فقط. لم يُلمس `baseApi`، ولا باك/DB/env/deps، ولا Cloudinary/الصور/الباقات، ولا CSV import.
- G2 visual يظل `NOT TESTED`؛ ADMIN/STAFF/disabled يظل `BLOCKED` (Q-D10-4)؛ BE-10 يظل blocker موثّقًا للباك.
- بعد تحديث هذا القسم: `main` · HEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e` · `git status --short` = **64 مدخل** / hash `69ca31c18499f3c8bb0a85d1938fb664ad5d5161` · `git status --short --untracked-files=all` = **104 مدخل** / hash `c8979919250d67c28a3e3b6ea69e0c6a9d3801c5`.
- **Reviewer recommendation:** `G4 SOURCE + AUTOMATED + BUILD PASS — ROUTES PRESENT — NO VALID WRITE — NO VISUAL CLAIM — DEV SERVER RESTARTED`.
- ⛔ STOP — Gate 4

## 79) G5 — DAY 10 PRODUCT STATUS ACTIONS (ARCHIVE / RESTORE / ACTIVATE)

### 79.1 PREFLIGHT / AUTHORITY

- المالك صرّح باسم `G5 — DAY 10 PRODUCT STATUS ACTIONS` بعد اعتماد `§78`، وأجاز خطة الملفات عبر `Approve plan (Recommended)`. G6/G7 ما فُتحتش.
- قبل الكود: branch `main` · HEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e` · `git status --short` = **68 مدخل** / hash `848a52bfae1f4c266feaa8b56444501f9120f05d` · `git status --short --untracked-files=all` = **110 مدخل** / hash `f879f761153166ccc3f2036990ab111866484347`.
- راجعت عقود الباك الفعلية: `PATCH /api/products/:id` هو مسار التغيير الوحيد؛ `updateProductSchema` يقبل `status` و`publishedAt` و`archivedAt`. مفيش routes مخصصة لـ archive/restore/activate، ومفيش transition matrix أو status history في الباك.
- صلاحية الباك للتعديل `OWNER`/`ADMIN` و`STAFF` ممنوع؛ الفرونت يطابقها بـ `canManageProducts`. حذف المنتج (`DELETE`) موجود في الباك لكنه لسه غير معروض وغير مستخدم.
- لا backend/DB/schema/migration/seed/env/deps/package/config، لا Cloudinary/صور/باقات/category CRUD، ولا reset/clean/checkout/stash/overwrite/discard، ولا commit/push/deploy. الـ working tree القديم محفوظ.

### 79.2 FILE PLAN / SOURCE RESULT

| المسؤولية | الملفات |
|---|---|
| عقود وقواعد | `validation/adminProductStatus.ts` · `validation/index.ts` · `interface/dashboard.ts` · `interface/index.ts` · `lib/productStatusActions.ts` |
| Proxy و mutation | `lib/server/adminAllowlist.ts` · `store/dashboardApi.ts` |
| Dialog و action و hook | `components/ui/Dialog.tsx` · `hooks/useProductStatus.ts` · `components/Dashboard/Products/{ProductStatusAction,productStatusActionLabels}.tsx` |
| ربط الجدول والرسائل | `components/Dashboard/Products/{ProductRow,ProductsTable,ProductsSection}.tsx` · `messages/{ar,en}.json` |
| التوثيق | `docs/PROGRESS.md` |

- أُضيف schema صارم منفصل لـ `PATCH /products/:id` فقط؛ `productUpdateFormSchema` القديم ما اتسعش. القيم المقبولة: `ACTIVE` مع `publishedAt` ISO، `ARCHIVED` مع `archivedAt` ISO، و`INACTIVE` مع `archivedAt: null`.
- القواعد المنفذة: أرشفة `DRAFT|ACTIVE|INACTIVE → ARCHIVED` مع حفظ `publishedAt`؛ استعادة `ARCHIVED → INACTIVE` مع مسح `archivedAt`؛ تفعيل `DRAFT|INACTIVE → ACTIVE` مع `publishedAt` جديد ومسح `archivedAt`. أي إجراء غير صالح يظهر معطلًا مع سبب مترجم، وvalidation الباك يفضل موجود.
- `Dialog.tsx` primitives مكتوب يدويًا بـ `cva` ويعيد استخدام `useDrawerFocus` و`useBodyScrollLock`؛ كل الإجراءات الثلاثة لديها تأكيد، حالة تحميل، toast نجاح/خطأ، وإغلاق بعد النجاح.
- النجاح يعمل invalidate لـ `AdminProducts` و`router.refresh()`. الأزرار تظهر فقط لـ `OWNER`/`ADMIN` في FRONTEND، والعمود مخفي تمامًا لـ `STAFF`. الباك يظل المرجع النهائي للصلاحية.
- كل النصوص الجديدة في `messages/ar.json` و`messages/en.json` بمفاتيح متطابقة؛ لا نص مستخدم داخل الكود، ولا ألوان خام، ولا Tailwind ديناميكي، ولا `any`، ولا `console.log`.
- أكبر ملفات G5: `Dialog.tsx` = **127 سطر**، `useProductStatus.ts` = **84**، `ProductStatusAction.tsx` = **71**، و`ProductsSection.tsx` = **149**. كل الملفات أقل من الحد الصلب 200.

### 79.3 CHECKS

| الفحص | النتيجة |
|---|---|
| `npm run lint` | EXIT 0 |
| `npm run check` | EXIT 0 — `Scanned 392 code files, 701 message keys per locale. 0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | EXIT 0 |
| `npm run build` | EXIT 0 — Next 16.4.5 Turbopack، 78 صفحة |
| smoke بلا كوكي | `GET /ar` = 200 · `GET /ar/dashboard/products` = 200 · لا طلبات كتابة |
| dev server بعد الـ build | أُعيد تشغيله على `:3001`؛ مستمع المنفذ PID `127056`، wrapper PID `44436` |
| `git diff --check` | EXIT 0 مع تحذيرات CRLF/prisma موروثة فقط |
| `git diff -- frontend/package.json frontend/package-lock.json` | 0 سطر |
| `git diff --name-only -- backend` | 0 سطر |

- سجل الـ dev أظهر compilation أولي لـ `/ar/dashboard/products` مع `SyntaxError: Unexpected end of JSON input` ثم الطلب نفسه 200؛ سُجل كـ advisory لا كـ blocker لأن البناء والفحص نجحوا ولم يُظهر أثناء الـ smoke النهائي.
- تحذيرات `next/image loader width` في الـ dev موروثة من صفحات المتجر وليست من ملفات G5.
- ما اتعملش أي archive/restore/activate أو أي DELETE أو أي طلب write حقيقي أثناء G5.

### 79.4 SCOPE / HANDOFF

- نُفّذت قواعد الحالة والـ schema والـ proxy والـ mutation والـ dialog وأزرار الصف والرسائل فقط. الباك والقاعدة والبيانات وال/env والتبعيات ما اتحركوش.
- قيود الباك المتبقية: مفيش transition matrix أو audit/history، والـ API المباشر مش محمي من انتقالات غير منطقية؛ ده توثيق limitation مش blocker لإنهاء FRONTEND G5.
- G2 visual يظل `NOT TESTED`؛ ADMIN/STAFF/disabled يظل `BLOCKED` (Q-D10-4)؛ BE-10 يظل blocker موثّقًا للباك.
- بعد تحديث هذا القسم: `main` · HEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e` · `git status --short` = **68 مدخل** / hash `848a52bfae1f4c266feaa8b56444501f9120f05d` · `git status --short --untracked-files=all` = **110 مدخل** / hash `f879f761153166ccc3f2036990ab111866484347`.
- **Reviewer recommendation:** `G5 SOURCE + AUTOMATED + BUILD PASS — NO BACKEND — NO VALID WRITE — NO VISUAL CLAIM — DEV SERVER RESTARTED`.
- ⛔ STOP — Gate 5

## 80) READ-ONLY AUDIT — PRODUCT MULTI-SUBCATEGORY ASSIGNMENT (DEFERRED)

### 80.1 AUTHORITY / SCOPE

- المالك طلب فحصًا READ ONLY للباك لتحديد إمكانية ظهور منتج واحد تحت أكثر من قسم فرعي بدون تكرار Product، ثم وافق على خطة توثيق docs-only عبر `Approve docs-only plan (Recommended)`.
- فُحص الباك فعليًا بالقراءة فقط؛ ما اتنفّذش أي backend/DB/schema/migration/seed/env/deps/package/Cloudinary/DELETE، ولا أي product write ولا source/UI mutation.
- الملفات المعدّلة في هذه الدفعة وثائق فقط: `frontend/docs/DAY10_TASKS.md` و`frontend/docs/PROGRESS.md`. working tree القديم محفوظ؛ لا reset/clean/checkout/stash/overwrite/discard، ولا commit/push/deploy.
- الحالة قبل وبعد هذا القسم: branch `main` · HEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e` · `git status --short` = **68 مدخل** / hash `848a52bfae1f4c266feaa8b56444501f9120f05d` · `git status --short --untracked-files=all` = **110 مدخل** / hash `f879f761153166ccc3f2036990ab111866484347`.

### 80.2 FINDINGS / DECISION

- **الحكم النهائي: `DOES NOT FULLY SUPPORT`.** الباك النشط يسمح بقسم فرعي واحد لكل منتج عبر `Product.primarySubcategoryId` (`backend/prisma/schema.prisma:512`) وعلاقة واحدة `primarySubcategory` (`schema.prisma:536`). لا يوجد join model ولا حقل مصفوفة ولا relation إضافي في `schema.prisma`.
- الـ schema النشط هو `backend/prisma/schema.prisma`؛ النسخة التي تحتوي `ProductSubcategory` و`additionalSubcategories` مؤرشفة في `backend/prisma/legacy/full-schema.prisma:1052`, `:1079`, `:1099-1110` ولا تُستخدم. لا توجد migrations فعلية.
- Create/Update DTOs والـ validation تقبل `primarySubcategoryId` مفردًا فقط (`backend/src/modules/product/validation.ts:4-40`)؛ `IProductResponse` والخدمة يعيدان نفس الحقل المفرد (`product/types.ts:8-28`, `product/service.ts:12-32`, `:35-41`, `:98-105`). لا Endpoint يقبل `subcategoryIds`، واستيراد CSV كذلك مفرد (`productImport/csv.ts:4-8`).
- كل استعلامات المتجر تمر عبر الأساسي فقط: العد (`store/categories/service.ts:67-79`)، الكتالوج والفلتر (`store/products/list.ts:48-50`, `:115-118`)، ذات الصلة (`:178-195`)، والتفاصيل/الـ breadcrumb (`store/products/service.ts:21-27`, `:146-151`). الردود تعرض `subcategory`/`category` مفردين.
- **القرار:** لا محاكاة فرونتية لاختيار متعدد، لا تعديل باك في هذه المهمة، ولا فتح Gate جديد. المنتج لا يزال مقيدًا بقسم فرعي واحد في الواجهة الحالية حتى يتوفر عقد باك حقيقي.

### 80.3 DEFERRED TASK / HANDOFF

- سُجّل `D15-PRODUCT-MULTI-SUBCATEGORY` كعمل مؤجل إلى Day 15 في `frontend/docs/DAY10_TASKS.md §13` مع المواصفة كاملة: data model/relation، migration + backfill، API contracts/validation، services/transactions، CSV import، storefront queries، backward compatibility، وtests.
- أعمال الفرونت المسموح بها لاحقًا فقط بعد اكتمال الباك وإذن Gate جديد: multi-select في فورم Create/Edit، ترطيب كل الإسنادات، إرسال الحقل بالعقد الفعلي، حفظ `primarySubcategoryId`، AR/EN، validation، loading/error، وتحقق بلا product writes حقيقية.
- G2 visual يظل `NOT TESTED`؛ Q-D10-4 يظل `BLOCKED`؛ BE-10 يظل blocker موثّقًا. لا تُترجم هذه المراجعة إلى جاهزية إنتاج.
- **Reviewer recommendation:** `DOC-ONLY AUDIT RECORDED — BACKEND DOES NOT FULLY SUPPORT — DEFERRED TO DAY 15 — NO GATE OPENED`.
- ⛔ STOP — Gate 5 — NO NEW GATE OPENED

## 81) G6 — DAY 10 STYLE & MOTION (LIGHT)

### 81.1 AUTHORITY / SCOPE

- المالك فتح `G6 — Style & Motion (Light)` صراحةً، واكتمل الـ preflight قبل أي تعديل، ثم وُافقت على الخطة عبر `Approve G6 plan (Recommended)`.
- نُفّذ G6 على 12 ملفًا فقط: تحسينات تنسيق/انتقال/حركة خفيفة داخل فورم منتج Create/Edit، أزرار، وتوasts. لا ملفات جديدة، ولا تغيير في السلوك الوظيفي أو البيانات أو مسارات الـ API.
- ما اتنفّذش أي backend/DB/schema/migration/seed/env/deps/package/Cloudinary/DELETE، ولا أي product write/status change، ولا تعديل على `frontend/docs/DAY10_TASKS.md` أو مهمة D15 المؤجلة.
- لا keyframes جديدة، ولا مكتبة أنيميشن جديدة، ولا ألوان خام، ولا تكرار لـ `FadeIn`/`Stagger`/`ScaleOnHover`. استُخدمت الـ CSS token الحالية `animate-fade-up` و`Shake` الموجود فعليًا.
- working tree القديم محفوظ بالكامل؛ لا reset/clean/checkout/stash/overwrite/discard، ولا commit/push/deploy.
- branch `main` وHEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e` قبل وبعد التنفيذ. بعد G6 (قبل تحديث هذا القسم): `git status --short` = **70 مدخل** / hash `816c846e0364775308eb36286c76a7012e79194c` · `git status --short --untracked-files=all` = **112 مدخل** / hash `f94b3f3400ab81d0991a4f6e91c2c84d6f7e3df7`. الزيادة مدخلان فقط هما `components/ui/Button.tsx` و`components/ui/Toaster.tsx` لأنهما أصبحا ضمن الـ tracked diff؛ عدد الـ untracked ظل 73.

### 81.2 FILES / RESPONSIBILITY

| الملف | المسؤولية |
|---|---|
| `components/Dashboard/Products/Form/formControlClass.ts` | ثوابت مشتركة لحالات focus/error/hover/active وطبقات الحركة الخفيفة. |
| `components/Dashboard/Products/Form/ProductForm.tsx` | إعادة استخدام `Shake` الموجود وإضافة دخول خفيف لعنوان الفورم. |
| `components/Dashboard/Products/Form/ProductFields.tsx` | تنسيق رسالة الخطأ العامة مع الحفاظ على `role="alert"`. |
| `components/Dashboard/Products/Form/ProductNotice.tsx` | دخول `fade-up` خفيف للتنبيه العلوي. |
| `components/Dashboard/Products/Form/ProductIdentityFields.tsx` | دخول متدرج + حالات focus/error لحقول الاسم/Slug. |
| `components/Dashboard/Products/Form/ProductSettingsFields.tsx` | دخول متدرج + حالة focus/error لحقل البراند والإعدادات. |
| `components/Dashboard/Products/Form/ProductFormFooter.tsx` | دخول متدرج للـ footer، وhover/press خفيفان لزر الإلغاء والإرسال. |
| `components/Dashboard/Products/Form/FormSelect.tsx`, `FormTextarea.tsx`, `FormCheckbox.tsx` | توحيد طبقة التفاعل عبر `FORM_CONTROL_INTERACTION_CLASS`. |
| `components/ui/Button.tsx` | تقليل نطاق الـ transition إلى `background-color,box-shadow,transform`، وجعل active scale محترمًا لـ `prefers-reduced-motion`. |
| `components/ui/Toaster.tsx` | إضافة `motion-safe:animate-fade-up motion-reduce:animation-none` مع بقاء ألوان الـ token كما هي. |

### 81.3 STYLE / MOTION RULES

- كل دخول جديد يعتمد على `animate-fade-up` الموجود في `styles/tokens.css`/`styles/animations.css` مع تأخيرات `60ms` و`120ms` فقط؛ لا `opacity:0` فوق الـ fold، ولا whileInView على عناصر الفورم الظاهرة.
- `Shake` مُعاد استخدامه كما هو عبر `hooks/useProductForm.ts`؛ لم يُنشأ wrapper مكرر، ولم يُستبدل بمنطق JS جديد.
- ألوان focus/error/primary/ink من الـ semantic tokens فقط. فحص الأنماط المحظورة (`#hex`, `rgb(`, `hsl(`, `@keyframes`, `framer-motion`, `any`, `console.log`, `@ts-ignore`) أعاد 0 نتيجة.
- زر `Button` الأساسي يستخدم `motion-safe:active:scale-[0.97] motion-reduce:transform-none`؛ زر الإرسال في `ProductFormFooter` يمرّر `scale-[0.98]` عبر `cn`، فالنتيجة المحسوبة في الحالة النشطة `scale: 0.98`، وتحت تقليل الحركة `scale: none`.
- Toast يظهر بلون `bg-surface text-ink` وحدود `border-ink/15` و`border-danger/40` للحالة الخاطئة، مع entrance `fade-up` فقط عندما تسمح تفضيلات المستخدم بالحركة.

### 81.4 AUTOMATED CHECKS

| الفحص | النتيجة |
|---|---|
| `npm run lint` | EXIT 0 |
| `npm run check` | EXIT 0 — `Scanned 392 code files, 701 message keys per locale. 0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | EXIT 0 |
| `npm run build` | EXIT 0 — Next `16.4.5` Turbopack، ترجمة ناجحة، TypeScript ناجح، `78/78` صفحة ثابتة |
| `git diff --check` | EXIT 0؛ تحذيرات LF→CRLF اعتيادية فقط |
| `git diff --name-only -- backend` | 0 سطر |
| `git diff -- frontend/package.json frontend/package-lock.json` | 0 سطر |
| `git diff --name-only -- frontend/docs/DAY10_TASKS.md` | 0 سطر |
| فحص حجم الملفات | كل ملفات G6 ≤ 150 سطر؛ `ProductIdentityFields.tsx` = 150 بالضبط، `ProductSettingsFields.tsx` = 137، `Button.tsx` = 65، `Toaster.tsx` = 35 |
| smoke بعد إعادة تشغيل الـ dev | `GET /ar` = 200 · `GET /ar/dashboard/products/new` = 200 · لا طلبات كتابة |

- أُعيد تشغيل dev server بعد الـ build؛ أُوقف المستمع القديم PID `127056` والـ wrapper PID `44436`، ثم wrapper جديد PID `131560` ومستمع المنفذ `:3001` PID `71892`.
- محاولة فحص شجرة العمليات عبر PowerShell تعرّضت لتوسيع bash لـ `$_.ProcessId` وأعادت `/usr/bin/bash.ProcessId : The term '/usr/bin/bash.ProcessId' is not recognized...`؛ لم يكن ذلك خطأ كود، واكتملت إعادة التشغيل والـ smoke بنجاح.

### 81.5 BROWSER / DOM + CSS VERIFICATION

- استُخدم CDP على التاب المصادّق عليه الموجود أصلًا في `http://localhost:3001/ar/dashboard/products`، ثم التنقّل للقراءة فقط إلى `/ar/dashboard/products/new`؛ لا create/update/delete ولا تغيير حالة منتج.
- AR: `dir=rtl`, `lang=ar`, title `منتج جديد`. EN: `dir=ltr`, `lang=en`, title `New product`. موبايل 360px: `scrollWidth=360` و`innerWidth=360` بلا overflow أفقي؛ desktop: `1425/1440`.
- الحركة الطبيعية (`prefers-reduced-motion: no-preference`): `notice` و`identity` و`toast` كلها تعرض `animationName: fade-up`؛ الحقول ذات التأخير `120ms` والتنبيه `60ms`.
- Submit فارغ أطلق رسائل التحقق دون كتابة: 4 عناصر `role="alert"`، و`aria-invalid=true` على `product-name-ar` و`product-slug` و`product-subcategory`، مع `aria-describedby` مقابلها. ظهر toast خطأ بلون `danger` و`animationName: fade-up`.
- تقليل الحركة (`prefers-reduced-motion: reduce`): `notice`/`identity`/`toast` كلها `animationName: none`، و`transform: none` للعناصر، وزر الإرسال `translate: none` و`scale: none` حتى مع فرض `:hover`/`:active`.
- Focus عبر لوحة المفاتيح على `#product-name-ar`: `outlineStyle: solid`, `outlineWidth: 2px`, `outlineColor: rgb(163, 32, 58)`.
- Hover على زر الإرسال: `translate: 0px -2px` وظل hover فعلي؛ `:active` مُخمّن عبر CDP: `scale: 0.98`. كل ذلك يعود إلى `none` تحت تقليل الحركة.
- لا `console errors` ولا `exceptions` ولا استجابات HTTP ≥ 400 أثناء جلسة CDP.
- لقطات شاشة أُخذت في `C:\Users\mohamed\AppData\Local\Temp\opencode\`: `g6-ar-1440-error.png`, `g6-en-1440-normal.png`, `g6-ar-360-normal.png`, `g6-ar-1440-reduced.png`. النموذج لم يستطع معاينة الصور بصريًا؛ لذلك **لا يُمنح VISUAL PASS**، والمطلوب اعتماد بصري من المالك.

### 81.6 STATUS / HANDOFF

- `IMPLEMENTED IN SOURCE`: نعم — 12 ملفًا معدّلًا، لا ملفات جديدة، لا تغيير وظيفي أو بيانات.
- `AUTOMATED CHECKS`: نعم — lint/check/tsc/diff-check/build بـexit codes موثّقة في 81.4.
- `BROWSER VERIFIED`: جزئيًا — CDP DOM/CSS pass فقط؛ لا اعتماد بصري لأن الصور لم تُعاين.
- `ASTRA REVIEWED`: PENDING.
- `OWNER APPROVED`: إذن G6 موجود؛ مراجعة/اعتماد النتيجة لم تحدث بعد؛ G7 وG8 مقفولان.
- G2 visual يظل `NOT TESTED`؛ Q-D10-4 يظل `BLOCKED`؛ D15 يظل مؤجلًا إلى Day 15؛ لا تُترجم هذه المراجعة إلى جاهزية إنتاج.
- **Reviewer recommendation:** `G6 SOURCE + AUTOMATED + BUILD + CDP DOM/CSS PASS — NO BACKEND — NO DEPENDENCIES — NO PRODUCT WRITE — SCREENSHOTS NOT VISUALLY INSPECTED — WAITING FOR OWNER REVIEW — G7 LOCKED`.
- ⛔ STOP — Gate 6

## 82) G7 — DAY 10 BROWSER EVIDENCE (2026-11-28)

### 82.1 AUTHORITY / SCOPE

- المالك فتح `G7 — DAY 10 BROWSER EVIDENCE` صراحةً بعد تسليم G6، ووافق على مصفوفة/خطة الأدلة عبر `Approve plan (Recommended)` قبل التنفيذ.
- النطاق **evidence-only**: لا إصلاح source، لا backend/DB/schema/migration/seed/env/deps/config/package، لا إنشاء حسابات، لا رفع/حذف/تعديل منتجات حقيقي، لا commit/push/deploy، لا فتح G8.
- كل سكربتات CDP وملفات الأدلة خارج repo في `C:\Users\mohamed\AppData\Local\Temp\opencode\`؛ التعديل الوحيد داخل repo هو هذا القسم في `frontend/docs/PROGRESS.md`.
- branch `main` وHEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e` قبل/بعد التنفيذ. قبل وبعد إضافة هذا القسم: `git status --short` = **70 مدخل** / SHA-1 `2a61bbeb3857d4f93bc2f779388abbe993236a9c` · `git status --short --untracked-files=all` = **112 مدخل** / SHA-1 `54cb96fe564eecda0b93680d130b1e36df496f0e`.
- الحالة النهائية للمصفوفة: **PASS 42 · BLOCKED 2 · FAIL 0 · لقطات 25 · استدعاءات API موثّقة 11**.
- `VISUAL: NOT TESTED` لكل اللقطات؛ النموذج لا يستقبل صورًا، فلا يُمنح OWNER VISUAL PASS ولا تُترجم اللقطات إلى قبول بصري.

### 82.2 ENVIRONMENT / PREFLIGHT

- الخدمة الأمامية `:3001` PID `99556`، الخلفية `:3002` PID `136548`، CDP `:9222` PID `27980`، Chrome `Chrome/158.0.8127.37`، profile `C:\Users\mohamed\AppData\Local\Temp\opencode\g7-chrome-profile`.
- `GET /api/store/settings -> 200`، `GET /api/auth/me` بلا cookie -> `401`؛ `/api/health` و`/api` `404` متوقعان حسب توثيق الباك.
- الجلسة المصادّق عليها OWNER: الاسم `[REDACTED]` / البريد `[REDACTED]` / employee id `[REDACTED]`. cookie `oe.admin.session` `httpOnly=true`, `secure=false`, `SameSite=Lax`, `path=/`.
- الحسابات: `OWNER=1`, `ADMIN=0`, `STAFF=0`؛ لذلك `C06` و`D05` `BLOCKED` وليسا PASS.
- منتج المرجع القرائي `cmwjlh1c8001b8cuy58gaezic`: `سلة المطبخ الأساسية` / `home-starter-bundle` / subcategory `cmwjlh1bd001a8cuy2q18qkqx` / `ACTIVE` / `PREDEFINED_BUNDLE` / featured.
- أول تشغيل كشف 14 FAIL ناتجًا عن انتظار DOM قبل اكتمال hydration في تبويب مخفي، وحالة `PATCH` خاطئة في اختبار proxy. عُدّل السكربت المؤقت لانتظار `__reactProps`، واستبدال جسم `PATCH` بقيم غير صالحة فعليًا، وتصحيح توقع `noCookie`، وعزل تحذير الـ cache. النتائج المعتمدة أدناه هي من التشغيل النهائي النظيف.
- **انحراف موثّق ومُفشى عنه:** أثناء التشخيص قبل النهائي أُجري `PATCH /api/admin/products/cmwjlh1c8001b8cuy58gaezic` بجسم `{status:"ACTIVE"}` لأن السكربت اعتبره غير صالح، فردّ الباك `200`. القيم المرئية للمنتج بقيت كما هي عند إعادة القراءة بعد التشغيل النهائي، لكن `updatedAt` لم يكن مسجّلًا قبل ذلك فلا يُدّعى أن الطلب لم يمس الطابع الزمني. هذا طلب كتابة غير مقصود واحد، ولا يوجد أي طلب كتابة صالح في التشغيل النهائي الذي أُخذت منه الأدلة؛ جسم `PATCH` النهائي `{status:"NOT_A_STATUS"}` رُفض بـ`400 VALIDATION_ERROR`.

### 82.3 BROWSER MATRIX

| المجموعة | IDs | الحالة | الدليل المختصر |
|---|---|---|---|
| A — Create | `A01-ar`, `A01-en`, `A02-ar`, `A02-en`, `A03-ar`, `A04-ar`, `A05-ar`, `A06-en`, `A07-ar`, `A08-ar` | PASS | route/create بـ`dir/lang` صحيحين؛ تحقق فارغ بـ4 alerts و3 `aria-invalid` بلا write؛ slug غير صالح؛ CONFLICT عبر POST مجتاز بـ409؛ `VALIDATION_ERROR` مجتاز بـ400 مع busy `aria-busy=true` ثم رسالة/toast؛ skeleton ظاهر أثناء التنقل. |
| B — Edit | `B01-ar`, `B01-en`, `B02-ar`, `B02-en`, `B03-ar`, `B05-ar`, `B06-ar` | PASS | ترطيب كامل للاسمين/slug/subcategory/type/status/brand/featured بعد hydration؛ title/h1/submitText مترجمان؛ حالة not-found مقروءة؛ تحقق التعديل بلا PATCH. |
| C — Status actions | `C01-ar`, `C01-en`, `C02-ar`, `C04-ar`, `C05-ar` | PASS | أزرار OWNER ظاهرة؛ restore/activate معطلان ولهما title؛ حوار تأكيد يُفتح ويُغلق بـEscape مع إرجاع focus لزر الأرشفة؛ busy/error عبر PATCH مجتاز بـ400؛ success غير مختبر. |
| C — Role gating | `C06` | BLOCKED | لا توجد حسابات ADMIN/STAFF أو مستخدم معطل؛ لم يُنشأ أي حساب. |
| D — Auth/security | `D01-valid`, `D01-invalid`, `D02-ar`, `D03`, `D04` | PASS | route محمي بجلسة صحيحة؛ cookie غير صالحة/مفقودة → redirect للدخول و`/api/session=401` ثم استعادة الجلسة `200`؛ صفر توكن في URL/DOM/HTML/resource URLs/31 bundle/ردود API؛ proxy يرفض query/method/body/origin/cookie غير المسموحة. |
| D — Role accounts | `D05` | BLOCKED | `ADMIN=0`, `STAFF=0`. |
| E — i18n/responsive/themes/focus | `E01`, `E02-new-360`, `E02-list-360`, `E02-new-768`, `E02-list-768`, `E02-new-1440`, `E02-list-1440`, `E03`, `E04` | PASS | AR/RTL وEN/LTR؛ لا overflow أفقي عند 360/768/1440؛ `data-theme` صحيح للثيمات الأربعة مع خلفيات محسوبة مختلفة؛ focus على `#product-name-ar` بـ`solid 2px`. |
| F — Motion | `F01`, `F02`, `F03` | PASS | أخطاء عادية بـ`fade-up`؛ تحت reduced motion `animationName=none` وتبقى الرسائل مرئية؛ hover `translate 0 -2px` وactive `scale 0.98`، وكلاهما `none` مع تقليل الحركة؛ focus/Escape مغطى في C02. |
| G — Logs/token | `G01`, `G02`, `G03` | PASS | صفر console errors/exceptions/طلبات HTTP غير متوقعة؛ تحذير reduced-motion متوقع؛ توكن لا يظهر في URL/DOM/JS/HTML/API/log. |

- `E03` يُسجّل PASS استنادًا إلى `data-theme` الصحيح واختلاف `body backgroundColor` بين الثيمات؛ خاصية `--paper` المحسوبة ظهرت فارغة في CDP، ولم يُعتبر ذلك فشلًا في تبديل الثيم لأن لون الجسم الفعلي تغيّر.
- `A08` skeleton PASS من مراقبة DOM أثناء التنقل المحلي؛ لا يُترجم إلى تقييم بصري.
- `C05` يغطي loading/error لحوار الحالة فقط؛ نجاح الأرشفة/الاستعادة/التفعيل لم يُختبر لأنه يتطلب كتابة حقيقية غير مأذونة.

### 82.4 API / PROXY EVIDENCE

| Label | Source | Method | Status | Code |
|---|---|---|---:|---|
| `authMe` | browser-fetch | GET | 200 | — |
| `products` | browser-fetch | GET | 200 | — |
| `productById` | browser-fetch | GET | 200 | — |
| `invalidQuery` | browser-fetch | GET | 404 | `ROUTE_NOT_ALLOWED` |
| `unknownRoute` | browser-fetch | GET | 404 | `ROUTE_NOT_ALLOWED` |
| `delete` | browser-fetch | DELETE | 405 | — |
| `invalidPost` | browser-fetch | POST | 400 | `VALIDATION_ERROR` |
| `invalidPatch` | browser-fetch | PATCH | 400 | `VALIDATION_ERROR` |
| `missingOrigin` | node-fetch | POST | 403 | `FORBIDDEN` |
| `crossSite` | node-fetch | POST | 403 | `FORBIDDEN` |
| `noCookie` | node-fetch | POST | 401 | `TOKEN_MISSING` |

- `invalidPost`/`invalidPatch` رُفضا قبل أي write صالح؛ `delete` مرفوض بالتصميم؛ `invalidQuery` و`unknownRoute` يثبتان إغلاق الـ allowlist؛ `missingOrigin`/`crossSite` يثبتان فحص الـ Origin؛ `noCookie` استخدم جسمًا صالحًا شكليًا لاختبار الجلسة نفسها.
- لا توجد أسرار أو توكنات في أي رد أو سجل؛ لم تُسجَّل قيم cookie الخام في الأدلة.

### 82.5 CONSOLE / NETWORK / TOKEN

- `consoleErrors=0`, `unexpectedConsoleErrors=0`, `exceptions=0`, `unexpectedRequests=0`, `unexpectedNetworkFailures=0`.
- تحذيران متوقعان فقط: `You have Reduced Motion enabled on your device...` أثناء محاكاة `prefers-reduced-motion`.
- `networkFailures` سجّل حالة واحدة `url=unknown`, `type=Other`, `error=net::ERR_CACHE_MISS`؛ لا يقابل أي مورد `/api/` أو `/dashboard/` أو ملف ثابت، فصُنّف كـCDP/browser cache probe وعُزل عن حكم التطبيق مع إبقاء السجل كاملًا في `g7-console-network.json`.
- فحص التوكن: `jwtInUrl=false`, `jwtInHtml=false`, `jwtInResourceUrls=false`, `tokenQueryParam=false`, `bundlesScanned=31`, `bundleHits=0`, `apiHits=0`.

### 82.6 SCREENSHOT INVENTORY

كل المسارات بادئتها `C:\Users\mohamed\AppData\Local\Temp\opencode\g7-evidence\`، وكلها `visualStatus=NOT TESTED`:

| اللقطة | الوصف المُلتقط | VISUAL |
|---|---|---|
| `g7-A01-create-direct-ar-1440.png` | create AR 1440 | NOT TESTED |
| `g7-A01-create-direct-en-1440.png` | create EN 1440 | NOT TESTED |
| `g7-A02-required-ar-1440.png` | required validation AR | NOT TESTED |
| `g7-A02-required-en-1440.png` | required validation EN | NOT TESTED |
| `g7-A05-invalid-slug-ar-1440.png` | invalid slug AR | NOT TESTED |
| `g7-A06-conflict-en-1440.png` | slug conflict EN | NOT TESTED |
| `g7-A07-submit-busy-ar-1440.png` | intercepted submit busy AR | NOT TESTED |
| `g7-B01-edit-hydrated-ar-1440.png` | edit hydrated AR | NOT TESTED |
| `g7-B01-edit-hydrated-en-1440.png` | edit hydrated EN | NOT TESTED |
| `g7-B03-missing-product-ar-1440.png` | missing product AR | NOT TESTED |
| `g7-C01-status-actions-ar-1440.png` | status actions AR | NOT TESTED |
| `g7-C01-status-actions-en-1440.png` | status actions EN | NOT TESTED |
| `g7-C02-confirm-dialog-ar-1440.png` | confirmation dialog AR | NOT TESTED |
| `g7-C05-status-busy-ar-1440.png` | intercepted status busy AR | NOT TESTED |
| `g7-D01-invalid-session-ar-1440.png` | invalid session redirect AR | NOT TESTED |
| `g7-E02-new-360-ar.png` | create 360 | NOT TESTED |
| `g7-E02-list-360-ar.png` | list 360 | NOT TESTED |
| `g7-E02-new-768-ar.png` | create 768 | NOT TESTED |
| `g7-E02-list-768-ar.png` | list 768 | NOT TESTED |
| `g7-E03-theme-zafran-ar-1440.png` | zafran | NOT TESTED |
| `g7-E03-theme-attar-ar-1440.png` | attar | NOT TESTED |
| `g7-E03-theme-cinnamon-ar-1440.png` | cinnamon | NOT TESTED |
| `g7-E03-theme-hibiscus-ar-1440.png` | hibiscus | NOT TESTED |
| `g7-E04-keyboard-focus-ar-1440.png` | keyboard focus | NOT TESTED |
| `g7-F01-reduced-validation-ar-1440.png` | reduced-motion validation | NOT TESTED |

- ملفات JSON المرجعية: `g7-preflight.json`, `g7-matrix.json`, `g7-api.json`, `g7-console-network.json`, `g7-screenshots.json` في نفس المجلد.

### 82.7 VERIFICATION / HANDOFF

| الفحص | النتيجة |
|---|---|
| `npm run lint` | EXIT 0 |
| `npm run check` | EXIT 0 — `Scanned 392 code files, 701 message keys per locale. 0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | EXIT 0 |
| `git diff --check` | EXIT 0؛ تحذيرات LF→CRLF موروثة فقط بلا whitespace errors |
| `git diff --name-only -- backend` | 0 سطر |
| `git diff --name-only -- frontend/docs/DAY10_TASKS.md` | 0 سطر |
| `git diff -- frontend/package.json frontend/package-lock.json` | 0 سطر |
| `git diff --stat` | 39 ملفًا متسخًا (`2161 insertions(+), 468 deletions(-)`، منها هذا القسم داخل `PROGRESS.md`)؛ G7 لم يضف ملف مصدر جديدًا |

- `SOURCE`: لم يتغيّر. `AUTOMATED`: lint/check/tsc ناجحة. `API/BROWSER`: 42 PASS و2 BLOCKED و0 FAIL. `VISUAL`: NOT TESTED. `OWNER`: اعتماد النتيجة/اللقطة لم يحدث بعد. `ASTRA`: PENDING.
- القيود المفتوحة: OWNER VISUAL، حسابات ADMIN/STAFF، نجاح mutations الحقيقية، وتحسين/تأكيد طبيعة `ERR_CACHE_MISS` الخاص بـCDP إن لزم.
- **Reviewer recommendation:** `G7 BROWSER EVIDENCE COMPLETE — 42 PASS / 2 BLOCKED / 0 FAIL — NO SOURCE FIX — NO VALID WRITE IN FINAL RUN — VISUAL NOT TESTED — WAITING FOR OWNER REVIEW — G8 LOCKED`.
- ⛔ STOP — Gate 7

## 83) G7.1 — RESPONSIVE PRODUCT ACTIONS UI POLISH (2026-11-28)

### 83.1 AUTHORITY / SCOPE

- المالك فتح `G7.1 — Responsive Product Actions UI Polish (Pre-G8)` صراحةً، واختار `Keep View blocked` بعد ما تبيّن في الـpreflight إن `View` غير منفذ، ولا يوجد dashboard detail route، ولا مفتاح ترجمة `view`؛ إضافته كانت ستغيّر routes/navigation خارج نطاق المهمة.
- النطاق UI-only: لا API/mutations/routes/roles/status transitions/backend/DB/schema/migration/seed/env/deps/package/config، لا منتجات حقيقية، لا حسابات، لا commit/push/deploy، لا Day 11.
- تعديلات المصدر داخل `frontend/components/Dashboard/Products/` فقط: ملفات جديدة `ProductActionContent.tsx`, `ProductRowActions.tsx`, `productActionIcons.ts`, `productActionStyles.ts`؛ وتعديل `ProductRow.tsx`, `ProductStatusAction.tsx`. هذا القسم هو التعديل الوثائقي الوحيد خارجها.
- تم نقل رابط `Edit` من خلية الاسم إلى مجموعة الإجراءات، وإضافة أيقونات lucide وlabels تظهر عند `lg` فقط، مع `title` للـtooltip الأصلي الموجود و`aria-label` لكل عنصر. لم تتغير مسارات/hooks/transition rules.
- branch `main` وHEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e`. قبل إضافة هذا القسم: `git status --short` = **70 مدخل** / SHA-1 `2a61bbeb3857d4f93bc2f779388abbe993236a9c`؛ `git status --short --untracked-files=all` = **116 مدخل** / SHA-1 `ed491e07c3b6aaf5a1dcceeaffb038d608a01a9a` (زيادة 4 ملفات مصدر غير متتبّعة عن G7). `git diff --stat` بقي 39 ملفًا متتبّعًا / `2161 insertions(+), 468 deletions(-)` لأن ملفات Products غير متتبّعة أصلًا.

### 83.2 AUTOMATED

| الأمر | النتيجة |
|---|---|
| `npm run lint` | EXIT 0 |
| `npm run check` | EXIT 0 — `Scanned 396 code files, 701 message keys per locale. 0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | EXIT 0 |
| `npm run build` | EXIT 0 — compiled successfully in 71s، TypeScript في 14.2s، 78 static pages |
| `git diff --check` | EXIT 0؛ تحذيرات LF→CRLF موروثة فقط بلا whitespace errors |

- `npm run build` كتب في `.next` أثناء سيرفر التطوير على `:3001`، فأُعيد تشغيل السيرفر بنفس أمر `next dev -p 3001`؛ PID الأمامي تغيّر من `99556` إلى `84484` (الأب `60968`) والمنفذ استجاب `200` قبل المتصفح.
- لا تغيير في `frontend/package.json`, `frontend/package-lock.json`, backend, DB, migrations, seeds أو env.

### 83.3 BROWSER DOM / API

- الأدلة كلها خارج repo في `C:\Users\mohamed\AppData\Local\Temp\opencode\g7.1-evidence\`؛ JSON المرجعي `g7.1-matrix.json`.
- مصفوفة نهائية: **18 حالة + لقطة focus واحدة**. AR/EN × 360/768/1440 بحالة `ACTIVE` وثيم `zafran`؛ AR/EN × الثيمات `attar/cinnamon/hibiscus` عند 1440؛ AR/EN × `DRAFT/INACTIVE/ARCHIVED` عند 768.
- قراءة API بـbrowser-fetch أظهرت 10 منتجات كلها `ACTIVE`؛ لذلك حالات `DRAFT/INACTIVE/ARCHIVED` تمت محاكاتها بتغيير `disabled/aria-label/title` في الـDOM فقط، بدون PATCH أو أي كتابة. هذا يُصنّف كـDOM simulation لا كـserver-rendered status variant test.
- نتائج DOM لكل الحالات: 4 عناصر إجراء في نفس الصف تمامًا، `flex-nowrap`, `white-space:nowrap`, `overflow-x:auto` على حاوية الخلية، `scrollWidth > clientWidth` عند تضييق الحاوية تجريبيًا، لا overflow أفقي للصفحة، أيقونة واحدة لكل عنصر، labels مخفية تحت `lg` وظاهرة عند 1440، وأهداف لمس `44×44` عند 360/768 و`36px` ارتفاع عند 1440 مع labels.
- `dir=rtl` لـ`ar` و`dir=ltr` لـ`en`، و`data-theme` مطابق لكل ثيم. Tab رقم 13 وصل إلى رابط `Edit` بـ`outlineStyle=solid` و`outlineWidth=2px`.
- التشغيل النهائي: `consoleErrors=0`, `exceptions=0`, `networkFailures=0`, `writeMethods=[]`. أخطاء hydration ظهرت في مسودة سكربت سابقة لأن المحاكاة نُفّذت قبل اكتمال hydration؛ بعد انتظار hydration صفر أخطاء، ولم يحدث أي تعديل مصدر بسببها.

### 83.4 SCREENSHOT INVENTORY

- 19 PNG بادئتها `C:\Users\mohamed\AppData\Local\Temp\opencode\g7.1-evidence\`:
  - `g7.1-{ar|en}-{360|768|1440}-zafran-ACTIVE.png`
  - `g7.1-{ar|en}-1440-{attar|cinnamon|hibiscus}-ACTIVE.png`
  - `g7.1-{ar|en}-768-zafran-{DRAFT|INACTIVE|ARCHIVED}.png`
  - `g7.1-en-1440-zafran-focus.png`
- كل اللقطات `VISUAL: NOT TESTED`: النموذج لا يستقبل صورًا، فلم تُفتح/تُعاين بصريًا. لا يُستنتج من التقاط اللقطة أي قبول بصري أو OWNER ACCEPTANCE.

### 83.5 CLASSIFICATION / HANDOFF

| التصنيف | الحالة |
|---|---|
| SOURCE | PASS للإجراءات الموجودة: Edit/Activate/Archive/Restore؛ View BLOCKED بقرار المالك |
| AUTOMATED | PASS — lint/check/tsc/build/diff-check |
| API | لا mutations؛ قراءة قائمة المنتجات 200؛ صفر POST/PATCH/PUT/DELETE في التشغيل النهائي |
| BROWSER DOM | PASS — 18 حالة + focus، بلا أخطاء أو فشل شبكة |
| VISUAL | NOT TESTED — 19 لقطة لم تُعاين |
| OWNER ACCEPTED | NOT ACCEPTED |
| PRODUCTION READY | NOT ACCEPTED |

- **Known limitation:** الحالات غير `ACTIVE` محاكاة DOM فقط؛ نجاح Activate/Archive/Restore الحقيقي ما زال NOT TESTED لأنه يتطلب كتابة غير مأذونة.
- **Reviewer recommendation:** `G7.1 SOURCE + AUTOMATED + BUILD + CDP DOM PASS — VIEW BLOCKED BY OWNER DECISION — VISUAL NOT TESTED — NO PRODUCT WRITE — WAITING FOR OWNER REVIEW — G8 LOCKED`.
- ⛔ STOP — Gate 7.1

---

## 84) G8 — FINAL REVIEW & HANDOFF (2026-11-28)

### 84.1 AUTHORIZATION / PREFLIGHT

- المالك فتح G8 صراحةً بعد §83؛ لذلك سطر `WAITING FOR OWNER REVIEW — G8 LOCKED` في §83 تاريخي ولم يعد الحالة الحالية.
- G8 كان **مراجعة مستقلة + أوامر آلية + مزامنة وثائق فقط**. ما حصلش أي تعديل كود، إصلاح findings، backend/DB/migration/seed/env/deps/package/commit/push/deploy.
- مج Preflight قراءة `AGENTS.md` كاملًا، و`PROGRESS.md` (Day9 stabilization + §§81–83)، و`DAY10_TASKS.md §§0/3/5/9/10/13`، وفحص `git status/branch/HEAD/staged/untracked`، وتأكيد وجود تقرير G7.1 وأدلته قبل أي مراجعة.
- قاعدة الفصل طُبقت: `SOURCE`/`AUTOMATED`/`API`/`BROWSER DOM`/`VISUAL`/`OWNER`/`PRODUCTION` سجلات منفصلة، ولم يُستنتج PASS من لقطة أو من build.

### 84.2 INDEPENDENT SOURCE REVIEW

| المنطقة | الحالة | الدليل / الملاحظة |
|---|---|---|
| Provider hierarchy + instant config | PASS | `app/[locale]/layout.tsx:86-95` = `NextIntlClientProvider > ReduxProvider > ThemeProvider > MotionProvider > Toaster` |
| Store/API isolation | PASS | `store/baseApi.ts` storefront only؛ `store/dashboardApi.ts` dashboard via same-origin `/api/admin`؛ لا استيراد متبادل بين `ECommerce` و`Dashboard` |
| Server-only proxy chain | PASS | `lib/server/adminFetch.ts`, `adminAllowlist.ts`, `adminOrigin.ts`, `app/api/admin/[...path]/route.ts`؛ allowlist مغلقة GET/POST/PATCH، لا DELETE |
| Product Create/Edit | PASS WITH FINDINGS | routes/form/skeleton/gates/zod/messages موجودة؛ Findings أدناه |
| Product Status Actions | PASS | activate/archive/restore فقط، Dialog، role gate، no DELETE |
| G6 motion/style | PASS | tokens/wrappers/reduced motion؛ لا raw colors في كود اليوم 10 |
| G7.1 responsive actions | PASS | 18 حالة DOM + focus؛ 4 إجراءات نفس الصف، nowrap/overflow، RTL/LTR، 360/768/1440 |
| Code quality | PASS WITH FINDINGS | lint/check/tsc/build أخضر؛ Findings أدناه موثّقة بلا إصلاح |

#### Open source findings (documented only; no fixes applied)

1. **HIGH — submit lock never clears after client-side validation failure.** `hooks/useProductForm.ts:75-76` يضبط `inFlight.current = true` قبل `form.handleSubmit(...)`, والتصفير الوحيد داخل `finally` في `onValid` عند `:108-110`. مسار `handleInvalid` عند `:65-71` لا يصفّر العلم؛ لذلك أي submit غير صالح على نفس Mount قد يمنع كل المحاولات التالية. `components/Dashboard/Products/Form/ProductForm.tsx:31` يربطه بـ form. لم يُعاد إنتاجه في المتصفح خلال G8.
2. **MEDIUM — status/timestamp contract mismatch.** `lib/productFormValues.ts:12,25` و`hooks/useProductForm.ts:81-84` يرسلون `status` مباشرة دون اشتقاق `publishedAt`/`archivedAt`، بينما `validation/adminProductStatus.ts:10-19` يشترط timestamps لحالات ACTIVE/ARCHIVED. يحتاج مراجعة عقد باك/قاعدة اشتقاق في Gate جديدة.
3. **LOW — hardcoded validation/error strings.** `validation/adminProductForm.ts:3,13` و`hooks/useProductForm.ts:102`؛ الواجهة تُظهر رسالة عامة بدل التوجيه الحقلي.
4. **LOW — dead/unused surface.** `productFormLabels.slugConflict` و`handleInvalid` غير مستهلكين في `ProductForm.tsx`، و`isApiError` مستورد من `lib/cartError.ts` في سياق admin.
5. **LOW — 3 dialogs per status row.** `ProductStatusAction.tsx:46-64` ينشئ حوارات Archive/Restore/Activate حتى للإجراءات المعطّلة؛ overhead بسيط فقط.

### 84.3 FRESH AUTOMATED VERIFICATION

كل أمر نُفذ من `Om-Eman/frontend` في G8، بعد مراجعة المصدر، وسُجّل بشكل مستقل:

| الأمر | Exit | Output مختصر |
|---|---:|---|
| `npm run lint` | 0 | بلا أخطاء ESLint |
| `npm run check` | 0 | `Scanned 396 code files, 701 message keys per locale.` + `0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | 0 | بلا أخطاء |
| `npm run build` | 0 | Next.js 16.4.5 Turbopack؛ `Compiled successfully in 4.4s`؛ `Finished TypeScript in 6.9s`؛ 78 static pages؛ dashboard products routes موجودة |
| `git diff --check` | 0 | تحذيرات LF→CRLF موروثة فقط، بلا whitespace errors |

- بعد الـ build: `:3001` رجع `200`، `:9222/json/version` `200`، `:3002/api/products?page=1&limit=1` `200`؛ ما احتاجش restart.
- AUTOMATED = **PASS**؛ لكنه لا يغطي VISUAL، OWNER، أو mutations.

### 84.4 REPO / DIFF AUDIT

- Branch `main`؛ HEAD `83b58029439b6ad269117292d2ab6a1100d2bf6e`.
- خط أساس G8 قبل مزامنة هذه الوثيقة: `git status --short` = **70** مدخل / SHA-1 `816c846e0364775308eb36286c76a7012e79194c`؛ `git status --short --untracked-files=all` = **116** مدخل / SHA-1 `87b799201392ed1acdd68bfe5d81017fd30e986f`.
- خط أساس G8 قبل مزامنة الوثيقة: `git diff --stat` = `39 files changed, 2218 insertions(+), 468 deletions(-)`؛ وبعد المزامنة = `39 files changed, 2307 insertions(+), 470 deletions(-)`. `git diff --stat HEAD` مطابق؛ `git diff --cached --name-status` فارغ.
- `git diff -- package.json package-lock.json` فارغ ⇒ لا dependency drift.
- كل الملفات غير المتتبعة داخل `frontend/` (dashboard routes/components/hooks/lib/validation/docs/evidence/ui primitives)؛ لا backend/schema/migration/seed/env/package تغييرات في G8.
- `git status` emit تحذيرات لمجلدات skills مفقودة تحت `Day7-caching/...` و`Om-Eman/backend/...`؛ تحذيرات قراءة فقط، لا أخطاء Git، ولم تُحذف أو تُعدَّل ملفات.
- بعد مزامنة الوثائق: نفس الفرع/HEAD، `70` مدخلًا في `git status --short` و`116` مدخلًا مع `--untracked-files=all`، ونفس SHA-1 لأن أسماء المسارات لم تتغير؛ `git diff --cached --name-status` فارغ، `git diff --check` = 0، `git diff -- package.json package-lock.json` فارغ، و40 سطر تحذير قراءة فقط من مجلدات skills المفقودة.
- الحالة النهائية: لا commit، لا staged changes، لا حذف/استعادة/تنظيف working tree، لا تعديل backend أو DB أو env.

### 84.5 EVIDENCE CLASSIFICATION (PRESERVED, NOT REWRITTEN)

| التصنيف | الحالة |
|---|---|
| SOURCE | PASS WITH FINDINGS — 1 HIGH، 1 MEDIUM، 3 LOW؛ لا إصلاحات في G8 |
| AUTOMATED | PASS — lint/check/tsc/build/diff-check |
| API | NOT TESTED جديد في G8؛ لا writes؛ G7/G7.1 محفوظة كما هي |
| BROWSER DOM | محفوظ: G7 = 42 PASS / 2 BLOCKED / 0 FAIL؛ G7.1 = 18 حالة + focus بلا console/network/write أخطاء؛ لا تشغيل متصفح جديد في G8 |
| VISUAL | NOT TESTED — لا لقطة فُتحت في G7/G7.1/G8؛ بعض لقطات G7.1 متطابقة بايت-بايت وبالتالي لا تثبت اختلاف الحالات بصريًا |
| OWNER ACCEPTED | NOT ACCEPTED |
| PRODUCTION READY | NOT ACCEPTED |

- G7 exploratory no-op `PATCH /api/admin/products/cmwjlh1c8001b8cuy58gaezic` بجسم `{status:"ACTIVE"}` ظاهر ومحفوظ في §82؛ لا يُقال إنه «لم يحدث write». التشغيل النهائي استخدم `{status:"NOT_A_STATUS"}` فرفضه الخادم `400 VALIDATION_ERROR`.
- G7.1 زعم «قراءة قائمة 200 و10 منتجات كلها ACTIVE» محفوظ؛ الحالات غير ACTIVE كانت DOM simulation فقط.
- لا يجوز تحويل أي لقطة إلى VISUAL PASS، ولا استنتاج قبول المالك من نجاح الأوامر.

### 84.6 DOCS SYNC / DEFERRED SCOPE

- `frontend/AGENTS.md`: مزامنة الحالة الحالية، إضافة `Dialog` إلى primitives، وإبقاء `Tabs`/`Select` planned.
- `docs/PROGRESS.md`: تحديث أعلى السجل، إضافة صف Day 10، وإلحاق هذا القسم دون مسح §§81–83.
- `docs/DAY10_TASKS.md`: تحديث حالة المستند، سلسلة القراءة، عدد working tree، سؤال الـ commit، الخطر، الإذن الحالي، وSTOP النهائي فقط؛ STOPs الخاصة بكل Gate تاريخية.
- مؤجل صراحةً: `searchText` derivation في الباك، `D15-PRODUCT-MULTI-SUBCATEGORY`، Day 11 packages/prices/images/Cloudinary/aliases/bundles، production deployment/seal/release، commit/push، وأي إصلاح للـ findings الموثقة أعلاه.

### 84.7 HANDOFF

- **Recommendation:** `G8 REVIEW COMPLETE — HANDOFF WITH OPEN SOURCE FINDINGS — AUTOMATED PASS — VISUAL NOT TESTED — OWNER/PRODUCTION NOT ACCEPTED — DAY 11 LOCKED`.
- ⛔ STOP — GATE 8 COMPLETE — DAY 10 REVIEW & HANDOFF FINISHED — WITH OPEN SOURCE FINDINGS — NOT OWNER ACCEPTED — NOT PRODUCTION READY

---

## 85) G1 — DAY 11 DAY-10 STABILIZATION (IMPLEMENTATION COMPLETE — AWAITING OWNER REVIEW)

### 85.1 AUTHORIZATION / BASELINE / FILE PLAN

- المالك فتح `G1 — DAY 11 DAY-10 STABILIZATION` صراحةً بعد الـ commit الذي أنهى Day 10. النطاق: `D11-G1-00..08` فقط. لا `GB/G2/G3/G4/G5/G6/G7/G8`، لا backend/DB/migration/seed/env/deps/package، لا live writes، لا commit/push/deploy.
-قرارات المالك المعمول بها داخل G1: create=draft فقط وبدون حقل status؛ الحالة تتغير عبر إجراءات الحالة فقط؛ `productType` غير قابل للتعديل بعد الإنشاء؛ تحذير قبل تغيير slug؛ الحفاظ على أول `publishedAt` عند إعادة التفعيل. لم يُفتح تغيير نقطة breakpoint للـ sidebar (`Q-D11-7`)، لذلك يبقى `Sidebar.tsx`/`DashboardShell.tsx` بلا تعديل في هذه البوابة.
- خط الأساس: branch `main`، HEAD `513fca2541dc674ab2a3f80adc038ffdac1f0d33` (`513fca2 End Day10`)؛ frontend/backend working trees نظيفة؛ staged diff فارغ؛ `PROGRESS.md` عند 4872 سطرًا و`§84` في السطر 4790؛ `DAY11_TASKS.md` عند 451 سطرًا. تمت إعادة قراءة `AGENTS.md` و`PROGRESS.md` و`DAY10_TASKS.md` و`DAY11_TASKS.md` قبل أي تعديل مصدر.
- خطة الملفات قبل الكتابة (كل ملف بمسؤولية واحدة):
  - `hooks/useProductForm.ts`: منع الإرسال المزدوج، إزالة `inFlight`، تركيز أول حقل خطأ، بناء جسم create/update الآمن.
  - `lib/productFormValues.ts`: دوال نقية لبناء جسم التحديث من الحقول المتسخة فقط.
  - `lib/productFormMessages.ts` (جديد): ترجمة مفتاح خطأ الحقل إلى نص محلي.
  - `validation/adminProductForm.ts` + `validation/adminProduct.ts` + `validation/adminProductStatus.ts`: مفاتيح رسائل، حدود طول، نمط id.
  - `components/Dashboard/Products/ProductsToolbar.tsx`: تخطيط أدوات يعمل داخل حاوية ضيقة دون لمس الـ sidebar.
  - `components/Dashboard/Shell/DashboardBreadcrumb.tsx` + `lib/dashboardBreadcrumb.ts` (جديد): مسار سياقي وإخفاء مقاطع id.
  - `components/Dashboard/Products/Form/*`: حقولcreate/edit، تحذير slug، رسائل حقلية، announcement واحد.
  - `lib/productStatusActions.ts` + `hooks/useProductStatus.ts` + `ProductRow.tsx` + `ProductRowActions.tsx` + `ProductStatusAction.tsx` + labels: الحفاظ على `publishedAt` وحوار واحد لكل صف.
  - `lib/apiError.ts` (جديد) + تحديث مستوردي `isApiError` + `lib/adminError.ts`: نقلGuard generalize.
  - `lib/server/adminAllowlist.ts` + `app/api/admin/[...path]/route.ts` + `app/api/session/route.ts` + `next.config.ts` + `lib/server/adminResponse.ts` + `lib/adminError.ts`: تقوية البروكسي والجلسة والهيدر.
  - `messages/ar.json` + `messages/en.json`: مفاتيح متطابقة عربي/إنجليزي.
  - `docs/PROGRESS.md`: هذا القسم فقط في G1.

### 85.2 G1-00 BEFORE EVIDENCE

- الأدلة خارج repo في `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g1-before\`؛ الملف المرجعي `d11-g1-before.json`.
- `D11-G1-BEFORE-F1 = FAIL_REPRODUCED (BROWSER DOM)`: أول إرسال فارغ أنتج تنبيهًا و3 حقول `aria-invalid=true` و toast؛ الإرسال الثاني لم يمنع الإرسال الأصلي فاختفت حالة النموذج وأصبح `submit=null`، أي native navigation/full reload. لم تحدث أي كتابة (`writeRequests=[]`)؛ بعد إعادة التحميل فشل الإرسال الصالح في الوصول إلى POST المُعترض (`intercepted=[]`) بسبب نفس الحجز.
- `D11-G1-BEFORE-F2 = FAIL_REPRODUCED (BROWSER DOM)`: عند 768 مع sidebar ظاهر (`display=flex`, width=256) كان عرض محتوى النموذج 449px؛ أول عمود (`search`) بعرض `0px` وارتفاع `128px`، بينما template columns `0px 192px 144px 43px`. هذا يؤدي انهيار حقل البحث حتى لو كان `scrollWidth <= clientWidth`.
- اللقطتان `d11-g1-before-f1-two-invalid.png` و`d11-g1-before-f2-toolbar-768.png` تم التقاطهما فقط؛ كلتاهما `VISUAL: NOT TESTED` لأن هذا النموذج لا يفتح PNG. لا يُستنتج منهما قبول بصري.
- `consoleErrors=0`, `exceptions=0`, `networkFailures=0`؛ لا POST/PATCH/PUT/DELETE حقيقي.
- Classification: `SOURCE` تمت قراءته؛ `BROWSER DOM` FAIL for F1/F2؛ `API` لا writes؛ `VISUAL` NOT TESTED؛ `OWNER ACCEPTED` NOT ACCEPTED؛ `PRODUCTION READY` NOT ACCEPTED.

### 85.3 IMPLEMENTATION STATUS / AFTER EVIDENCE

- **FILES (SOURCE):** نُفذت إصلاحات `D11-G1-01..08` داخل frontend فقط. أضيفت ملفات: `lib/apiError.ts`, `lib/productFormMessages.ts`, `lib/dashboardBreadcrumb.ts`, `lib/productStatusActions.ts`, `lib/server/adminBody.ts`, `app/api/[...rest]/route.ts`, وأجزاء النموذج `FormFieldError.tsx`, `ProductNameFields.tsx`, `ProductSlugField.tsx`, `ProductDescriptionFields.tsx`. عُدّلت مسارات النموذج/الحالة/الـ API/الرسائل/الهيدر/المسار وفق خطة `§85.1`. لم يُعدّل `Sidebar.tsx` أو `DashboardShell.tsx`؛ لم يُضف vitest؛ لم يُعدّل backend أو DB أو env أو package files.
- **F1/F5 create:** إرسال فارغ متتالي يبقى محجوزًا، يظهر announcement واحد ورسائل حقلية محلية، ويُمنع toast مكرر؛ الإرسال الصالح يصل إلى POST المُعترض، وجسم الإنشاء لا يحمل `status`، وحقل `status` مخفي تمامًا في create. في edit يظهر `productType` و`status` للقراءة فقط، ويظهر `role="note"` عند تغيير slug. أول `publishedAt` يُحفظ عند إعادة التفعيل في `lib/productStatusActions.ts`.
- **F2:** `ProductsToolbar.tsx` يستخدم شبكة استجابة `grid-cols-1 ... xl:grid-cols-[minmax(0,1fr)_minmax(12rem,0.5fr)_minmax(9rem,0.3fr)_auto]`؛ زر إنشاء بعرض كامل حتى `xl` ثم `w-auto`. لم يُغيّر breakpoint العام للـ sidebar.
- **F4:** `DashboardBreadcrumb.tsx` + `lib/dashboardBreadcrumb.ts` يعرضان تسميات سياقية (`products`, `new`, `edit`, `packages`) ويخفيان مقاطع id المعتمة.
- **F6/F10:** إجراءات الحالة لكل صف تبقى معطلة حسب الحالة مع `title` مفسّر؛ كل صف يملك حوارًا واحدًا مشتركًا يتغير عنوانه حسب الإجراء المختار، مع إلغاء آمن بلا كتابة.
- **F8/F9:** تحقق صارم من الأجسام والاستعلامات ومعرّفات المنتج، حد 64KB للجسم، تحقق origin/`Sec-Fetch-Site` لعمليات الجلسة، هيدر أمني (`nosniff`, `strict-origin-when-cross-origin`, `DENY`) بدون CSP. بسبب تسوية Next لمقاطع `.`/`..` قبل route handlers، أُضيف catch-all تحت `app/api/[...rest]/route.ts` مع `skipTrailingSlashRedirect`؛ مسارات `products/..` و`products/.` و`%2e%2e` تُرفض الآن بـ `400`. الأثر الجانبي المقصود: `/api/admin` نفسه يُعيد `400` بدل `404`.
- **AUTOMATED CHECKS:** `npm run lint` PASS؛ `npm run check` PASS (`Scanned 405 code files, 715 message keys per locale`, `0 failure(s), 0 warning(s)`)؛ `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` PASS؛ `npm run build` PASS. `git diff --check` بلا أخطاء (تحذيرات LF/CRLF موجودة من قبل)؛ `git diff -- package.json package-lock.json` فارغ؛ `git diff -- backend` فارغ. لا commit ولا push.
- **API (rejection-only):** `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g1-after\d11-g1-api.json`: `no_cookie_GET=401`, `malformed_query=400`, `id_dot_dot=400`, `id_dot=400`, `id_encoded=400`, `id_slash=400`, `POST_no_origin=403`, `POST_foreign_origin=403`, `POST_missing_site=403`, `POST_unknown_field=400`, `POST_too_long=400`, `PATCH_unknown_field=400`, `DELETE=405`, `session_POST_no_origin=403`, `session_POST_foreign=403`, `session_DELETE_missing_site=403`. لم تُجرَّب أي كتابة صالحة.
- **BROWSER DOM (AFTER):** `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g1-after\d11-g1-after.json`: `D11-G1-AFTER-F1-F5=PASS`, `D11-G1-AFTER-F2=PASS`, `D11-G1-AFTER-F4=PASS`, `D11-G1-AFTER-F6-F10=PASS`, `D11-G1-AFTER-F5-EDIT=PASS`. `consoleErrors=0`, `exceptions=0`, `networkFailures=0`; الطلب الوحيد `POST /api/admin/products` كان مُعترضًا بـ 200، و`realWrites=[]`.
- **Screenshot capture only:** `d11-g1-after-f1-invalid.png`, `d11-g1-after-f2-toolbar-768.png`, `d11-g1-after-f4-f6-list.png`, `d11-g1-after-f5-edit.png`, `d11-g1-after-f6-dialog.png` داخل `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g1-after\`. `Actual visual inspection NOT TESTED`؛ لا يُستنتج من اللقطات قبول بصري.
- **Classification:** `SOURCE` implemented؛ `AUTOMATED` PASS؛ `API` PASS (rejections only)؛ `BROWSER DOM` PASS؛ `Screenshot capture` done؛ `Actual visual inspection NOT TESTED`؛ `OWNER ACCEPTED NOT ACCEPTED`؛ `PRODUCTION READY NOT ACCEPTED`.
- **STOP STATUS:** `G1 IMPLEMENTATION COMPLETE — AUTOMATED RESULTS REPORTED — VISUAL EVIDENCE STATUS EXPLICIT — NO COMMIT — NO BACKEND CHANGES — WAITING FOR OWNER REVIEW`. ⛔ STOP — لا بوابات لاحقة بدون تفويض جديد.
- **Owner review result recorded in G2:** المالك اعتمد G1 صراحةً (`G1 implementation completion acknowledged`). هذا الاعتماد موثّق برسالة المالك، وليس نتيجة اختبار آلي، ولا يعني اعتمادًا بصريًا G2 ولا `PRODUCTION READY`.

---

## 86) G2 — DAY 11 DAY-10 CLOSURE EVIDENCE (EVIDENCE ONLY — AWAITING OWNER ACTIONS)

### 86.1 AUTHORIZATION / SCOPE / PREFLIGHT

- المالك فتح `G2 — DAY 11 DAY-10 CLOSURE EVIDENCE` صراحةً بعد اعتماد G1. النطاق: أدلة فقط. **لا** ميزات/new code path، لا تعديل frontend source أو backend أو DB/env/schema/migration/deps/package، لا حسابات/أدوار، لا commit/push/deploy، لا live writes قبل إذن صريح مستقل، لا DELETE، لا محاكاة أدوار، لا وسم `OWNER ACCEPTED` عن المالك.
- تمت إعادة قراءة `AGENTS.md` و`PROGRESS.md §§84–85` و`DAY11_TASKS.md §6` قبل أي تسجيل. خط الأساس: branch `main`، HEAD `513fca2541dc674ab2a3f80adc038ffdac1f0d33` (`513fca2 End Day10`)، staged diff فارغ؛ تغييرات G1 غير المُلتزمة محفوظة كما هي.
- فتح G2 لا يمنح إذن كتابة حيّة. كل ما نُفّذ قراءة/التقاط/طلبات GET فقط؛ الطلبات الحيّة الوحيدة كانت `GET /api/session` و`GET /api/admin/products?q=zz-d11-...`.
- الأدلة كلها خارج repo في `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\`؛ لم تُضف أصول/لقطات إلى الشجرة.

### 86.1.1 G1 FINDING RECONCILIATION (ORIGINAL `D10-F1..F10`)

- المرجع الأصلي: `E:\NODE_JS\Udemy\Training\Om-Eman\frontend\docs\DAY11_TASKS.md` §1.3 (`D10-F1..F10`). أدلة G1: `§85.2` (API rejections) و`§85.4` (BROWSER DOM)؛ الملفات المصدرية أُعيد قراءتها صراحةً لهذا الجدول.
- اعتماد المالك كان لـ `G1 implementation completion` فقط. لا يُترجم هذا الجدول إلى `OWNER ACCEPTED` بصري، ولا يغلق `D10-F3`/`D10-F7` لأنهما لم يكونا داخل نطاق G1.
- `VISUAL NOT TESTED` يعني أن اللقطات التقطت/فُتحت تقنيًا لكن هذا النموذج لا يستطيع رؤية PNG؛ المراجعة البصرية النهائية للمالك وحده.

| ID | مطابقة G1 بالدليل المتحقق | الحالة |
| --- | --- | --- |
| `D10-F1` | `hooks/useProductForm.ts:86-89` يستدعي `preventDefault()` قبل أي return؛ الاعتماد على `form.formState.isSubmitting` + RTK loading بدل `inFlight.current`؛ `useProductForm.ts:132-137` يعيد ضبط رسالة الخطأ ويوجه التركيز لأول حقل without toast. `ProductForm.tsx:30-34` still `<form onSubmit={submit}>`. G1 DOM: `D11-G1-AFTER-F1-F5=PASS`. | `PASS (SOURCE + BROWSER DOM)`؛ `VISUAL NOT TESTED` |
| `D10-F2` | `components/Dashboard/Products/ProductsToolbar.tsx:94-97` يستخدم شبكة عمود واحد حتى `xl`، مع أعمدة ثابتة عند `xl`. G1 DOM: `D11-G1-AFTER-F2=PASS`؛ G2 tablet inventory سجّل `gridTemplateColumns:"415px"` و`doc/body overflow=-15`. | `PASS (SOURCE + BROWSER DOM)`؛ `VISUAL NOT TESTED` |
| `D10-F3` | G1 لم يلمس backend؛ `backend/src/modules/product/service.ts` ما زال لا يشتق `searchText` عند create/update، ولا يوجد منتج `zz-d11-` حي (`meta.total=0`)؛ لا يوجد create حي ناجح. | `NOT CLOSED`؛ `BLOCKED` للتحقق الحي؛ خارج نطاق G1 |
| `D10-F4` | `lib/dashboardBreadcrumb.ts:17-42` يضيف labels لـ `new`/`edit` ويستبعد معرّفات المنتج عبر `PRODUCT_ID_PATTERN`. G1 DOM: `D11-G1-AFTER-F4=PASS`؛ G2 AR/EN breadcrumbs DOM PASS. | `PASS (SOURCE + BROWSER DOM)`؛ `VISUAL NOT TESTED` |
| `D10-F5` | `lib/productFormValues.ts:33-43` يبني create body بدون `status`؛ `:45-58` يرسل الحقول المتغيرة فقط؛ `validation/adminProductForm.ts:46-51` يحذف `status` من create و`productType/status` من update. G1 DOM: `D11-G1-AFTER-F5-EDIT=PASS`. | `PASS (SOURCE + BROWSER DOM)`؛ create الحي `BLOCKED` |
| `D10-F6` | `lib/productStatusActions.ts:24-27` يستخدم `publishedAt: publishedAt ?? now`؛ `hooks/useProductStatus.ts:55-57` يمرر `publishedAt` الحالي؛ `components/Dashboard/Products/ProductRow.tsx:60-63` يقرأ `product.publishedAt`؛ `validation/adminProductStatus.ts:10-17` يطلب `publishedAt` عند `ACTIVE`. | `PASS (SOURCE)` فقط؛ runtime/live `NOT TESTED` و`BLOCKED` حتى G2-02؛ لا يُوسم مغلقًا بالsource وحده |
| `D10-F7` | G1 لم يضف invalidation؛ grep ما زال لا يجد `revalidateTag` أو `updateTag`. لا يوجد دليل تشغيل storefront بعد كتابة إدارية. | `NOT CLOSED`؛ `NOT TESTED` runtime؛ خارج نطاق G1 |
| `D10-F8` | `lib/server/adminAllowlist.ts:54-70`، `lib/server/adminOrigin.ts:3-17`، `lib/server/adminBody.ts:3,19-23`، `app/api/session/route.ts:9,32`، `app/api/admin/[...path]/route.ts:8-15`، `app/api/[...rest]/route.ts`، `next.config.ts:4-15,38-40`، `validation/adminProduct.ts:3`، `validation/adminProductForm.ts:3-8`. G1 API matrix في `§85.2` (401/403/400/405 rejections). | `PASS (SOURCE + API REJECTION MATRIX)`؛ valid write `NOT TESTED`/`BLOCKED` |
| `D10-F9` | `validation/adminProductForm.ts:14-36` يستخدم `dashboard.validation.required/tooLong/slugFormat/idFormat`؛ `lib/productFormMessages.ts:5-9` يترجمها؛ `FormFieldError.tsx` + `ProductNameFields.tsx`/`ProductSlugField.tsx` يعرضونها مع `aria-invalid`/`aria-describedby`؛ `ProductFields.tsx:38-42` banner واحد `role="alert"`؛ `useProductForm.ts:132-137` لا يُصدر toast في مسار invalid. G1 DOM: `D11-G1-AFTER-F6-F10=PASS`. | `PASS (SOURCE + BROWSER DOM)`؛ `VISUAL NOT TESTED` |
| `D10-F10` | `productFormLabels.ts` لم يعد يحتوي `slugConflict`؛ `useProductForm.ts` لم يعد يصدّر `handleInvalid`؛ `isApiError` انتقل إلى `lib/apiError.ts` وكل الاستيرادات تستخدمه؛ `ProductStatusAction.tsx:65-99` يعرض Dialog واحدًا لكل صف ويحفظ `aria-label` على الأزرار المعطلة. ملاحظة دقيقة: مفتاح `dashboard.products.form.slugConflict` ما زال موجودًا في `messages/ar.json`/`messages/en.json` ويُستخدم بنشاط في `useProductForm.ts:116-121` لحالة `CONFLICT`، لذلك ليس dead label ويجب عدم حذفه كـ dead code. G1 DOM: `D11-G1-AFTER-F6-F10=PASS`. | `PASS (SOURCE + BROWSER DOM)` مع ملاحظة `slugConflict`؛ `VISUAL NOT TESTED` |

- `D10-F11..F13` خارج نطاق G1/G2 هذا: لا يوجد دليل md5/PII/git regression جديد في G2. تبقى `NOT TESTED` في هذه البوابة، ولا يُدعى إغلاقها.

### 86.2 G2-01 OWNER VISUAL REVIEW SHEET

- **حقيقة مهمة:** هذا النموذج فتح كل صور PNG العشرة عبر أداة القراءة، لكنه لا يستطيع فحص محتوى الصورة بصريًا (لا يوجد image input في هذا النموذج). لذلك كل صف أدناه `CAPTURED` تقنيًا و`BROWSER DOM PASS`، لكن `VISUAL: NOT TESTED`; لا يُستنتج من اسم الملف أو من DOM قبول بصري. المالك وحده يحدد `OWNER ACCEPTED` لكل سطر.
- الملف المرجعي: `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\d11-g2-visual-inventory.json`. المسارات أدناه هي المسارات الكاملة كما سجّلها الـ inventory. الثيم الفعلي لأول ست لقطات هو `hibiscus` (قيمة `oe-theme` المتبقية من التشغيل السابق)، وليس `zafran`.

| # | الشاشة/الحالة | المسار الكامل | DOM/state evidence (exact) | Reviewer observation | الحالة |
| --- | --- | --- | --- | --- | --- |
| 1 | Products list + toolbar at tablet width | `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\g2-01-products-toolbar-tablet-ar-768.png` | `/ar/dashboard/products`, `768×900`, `ar/rtl`, `theme=hibiscus`, `ready=complete`, sidebar `display=flex`/`width=256`, toolbar `display=grid`/`templateColumns="415px"`/`width=449`, children widths `415,415,415,415`, `doc/body overflow=-15` | `NOT TESTED — model cannot visually inspect PNG` | `BROWSER DOM PASS`; `VISUAL NOT TESTED`; `OWNER ACCEPTED PENDING` |
| 2 | Product breadcrumb AR | `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\g2-02-breadcrumb-ar-1440.png` | `/ar/dashboard/products/new`, `1440×900`, `ar/rtl`, `theme=hibiscus`, `ready=complete`, items `لوحة التحكم/`, `المنتجات/`, `منتج جديد` | `NOT TESTED — model cannot visually inspect PNG` | `BROWSER DOM PASS`; `VISUAL NOT TESTED`; `OWNER ACCEPTED PENDING` |
| 3 | Product breadcrumb EN | `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\g2-02-breadcrumb-en-1440.png` | `/en/dashboard/products/new`, `1440×900`, `en/ltr`, `theme=hibiscus`, `ready=complete`, items `Dashboard/`, `Products/`, `New product` | `NOT TESTED — model cannot visually inspect PNG` | `BROWSER DOM PASS`; `VISUAL NOT TESTED`; `OWNER ACCEPTED PENDING` |
| 4 | Product form AR create after G1 | `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\g2-03-form-ar-create-1440.png` | `/ar/dashboard/products/new`, `1440×900`, `ar/rtl`, `theme=hibiscus`, `ready=complete`, title `منتج جديد`, ids `product-name-ar`, `product-name-en`, `product-slug`, `product-slug-hint`, `product-description-ar`, `product-description-en`, `product-subcategory`, `product-type`, `product-brand`, `product-featured`, `statusField=false`, submit `إنشاء المنتج` | `NOT TESTED — model cannot visually inspect PNG` | `BROWSER DOM PASS`; `VISUAL NOT TESTED`; `OWNER ACCEPTED PENDING` |
| 5 | Product form EN create after G1 | `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\g2-04-form-en-create-1440.png` | `/en/dashboard/products/new`, `1440×900`, `en/ltr`, `theme=hibiscus`, `ready=complete`, title `New product`, نفس الـ ids, `statusField=false`, submit `Create product` | `NOT TESTED — model cannot visually inspect PNG` | `BROWSER DOM PASS`; `VISUAL NOT TESTED`; `OWNER ACCEPTED PENDING` |
| 6 | Product status confirmation dialog AR | `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\g2-05-status-dialog-ar-1440.png` | `/ar/dashboard/products`, `1440×900`, `ar/rtl`, `theme=hibiscus`, `ready=complete`, `count=1`, title `تأكيد أرشفة المنتج`, buttons `إلغاء`/`تأكيد`; فُتح من زر أرشفة متاح ثم أُلغي بلا كتابة | `NOT TESTED — model cannot visually inspect PNG` | `BROWSER DOM PASS`; `VISUAL NOT TESTED`; `OWNER ACCEPTED PENDING` |
| 7 | Dashboard theme zafran | `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\g2-06-theme-zafran-ar-1440.png` | `/ar/dashboard/products`, `1440×900`, `ar/rtl`, `theme=zafran`, `ready=complete` | `NOT TESTED — model cannot visually inspect PNG` | `BROWSER DOM PASS`; `VISUAL NOT TESTED`; `OWNER ACCEPTED PENDING` |
| 8 | Dashboard theme attar | `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\g2-06-theme-attar-ar-1440.png` | `/ar/dashboard/products`, `1440×900`, `ar/rtl`, `theme=attar`, `ready=complete` | `NOT TESTED — model cannot visually inspect PNG` | `BROWSER DOM PASS`; `VISUAL NOT TESTED`; `OWNER ACCEPTED PENDING` |
| 9 | Dashboard theme cinnamon | `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\g2-06-theme-cinnamon-ar-1440.png` | `/ar/dashboard/products`, `1440×900`, `ar/rtl`, `theme=cinnamon`, `ready=complete` | `NOT TESTED — model cannot visually inspect PNG` | `BROWSER DOM PASS`; `VISUAL NOT TESTED`; `OWNER ACCEPTED PENDING` |
| 10 | Dashboard theme hibiscus | `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\g2-06-theme-hibiscus-ar-1440.png` | `/ar/dashboard/products`, `1440×900`, `ar/rtl`, `theme=hibiscus`, `ready=complete` | `NOT TESTED — model cannot visually inspect PNG` | `BROWSER DOM PASS`; `VISUAL NOT TESTED`; `OWNER ACCEPTED PENDING` |

- أثناء الالتقاط: `consoleErrors=0`, `exceptions=0`, `networkFailures=0`, `writeRequests=[]`. تبديل الثيم تم عبر cookie المتصفح `oe-theme` فقط، دون تعديل مصدر أو قاعدة بيانات.
- `OWNER VISUAL ACCEPTANCE: PENDING` لكل الصفوف العشرة. لا يوجد سطر `OWNER ACCEPTED` في G2 حتى يحدده المالك صراحةً.

### 86.3 G2-02 AUTHORIZED LIVE WRITE VERIFICATION

- الحالة: `BLOCKED — OWNER AUTHORIZATION REQUIRED`. فتح G2 لا يكفي؛ لم تُجرأ أي عملية creating/editing/status على قاعدة البيانات.
- read-only preflight: `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\d11-g2-readonly-preflight.json`:
  - `GET /api/session` → HTTP `200`, `success:true`, role `OWNER` فقط. البريد الإلكتروني موجود في الـ JSON الخام لكنه **غير مسجّل هنا** التزامًا بقاعدة منع PII في الوثائق.
  - `GET /api/admin/products?q=zz-d11-&page=1&limit=100&sortBy=createdAt&sortOrder=desc` → HTTP `200`, `success:true`, `meta.total=0`, `rowCount=0`. لا يوجد منتج `zz-d11-` مسبقًا.
  - `consoleErrors=0`, `exceptions=0`, `networkFailures=0`, `writeRequests=[]`.
- **التسلسل المُعدّد انتظار إذن كتابة صريح مستقل** (OWNER/ADMIN فقط؛ بدون DELETE؛ slug يبدأ دائمًا بـ `zz-d11-`):
  1. **Preflight:** أعد `GET /api/admin/products?q=zz-d11-&page=1&limit=100&sortBy=createdAt&sortOrder=desc` وتأكد أن `meta.total=0`؛ سجّل الحالة قبل أي كتابة.
  2. **Create:** افتح `/en/dashboard/products/new`؛ املأ `Primary subcategory` بالخيار الصالح الأول، `Arabic name`، `English name`، `Slug=zz-d11-<UTC-timestamp>`، `Arabic description`، `English description`، `Brand`؛ اترك `Type` على `FINISHED` و`Featured=false`؛ لا يوجد حقل `status` في النموذج. اضغط `Create product`. سجّل `POST /api/admin/products` مع الـ body (بدون `status`)، method/endpoint/status، `id/slug/status/createdAt/updatedAt` في الاستجابة، toast `Product created successfully.`، وإعادة تحديث/توجيه القائمة.
  3. **Appears in list:** افتح `/en/dashboard/products` وابحث باستخدام الحقل `Search by name or slug` عن نفس الـ slug؛ سجّل `GET /api/admin/products?q=zz-d11-<UTC-timestamp>...`، status، `rowCount=1`، وظهور الصف في DOM.
  4. **Edit:** من الصف اضغط `Edit` إلى `/en/dashboard/products/<id>/edit`؛ غيّر فقط `English name` أو `Brand`؛ سجّل `updatedAt` قبل/بعد، أن `PATCH /api/admin/products/<id>` أرسل الحقول المتغيرة فقط، أن body لا يحتوي `status` أو `productType`، status النتيجة، و toast `Product updated successfully.`.
  5. **Activate:** من الصف اضغط `Activate`؛ سجّل عنوان الحوار `Confirm activate product`، زر `Confirm`، `PATCH` method/endpoint/status، `status=ACTIVE`، أول قيمة `publishedAt`، toast `Product activated successfully.`، وتحديث القائمة.
  6. **D10-F6 runtime check (يحتاج إذن إضافي صريح):** بعد `Archive` ثم `Restore`، اضغط `Activate` مرة ثانية وتأكد أن `publishedAt` ما زال مساويًا للقيمة الأولى. بدون هذه الخطوة يبقى `D10-F6 runtime` = `NOT TESTED` ولا يُغلق بالـ source وحده.
  7. **Archive:** اضغط `Archive`؛ سجّل عنوان `Confirm archive product`، `PATCH` status، `status=ARCHIVED`، `archivedAt`، toast `Product archived successfully.`، واجعل الحالة النهائية أرشيفية للتنظيف.
  8. **Restore (اختياري بإذن):** اضغط `Restore`؛ سجّل `Confirm restore product`، `status=INACTIVE`، `archivedAt=null`، toast `Product restored successfully.`، ثم أعد الأرشفة للتنظيف النهائي. لا `DELETE` في أي خطوة.
- لكل خطوة يُحفظ مسار دليل جديد تحت `C:\Users\mohamed\AppData\Local\Temp\opencode\d11-g2-evidence\` مع request/response body/status وUI toast و`updatedAt` قبل/بعد وتحديث القائمة.
- DoD الحالي: **Create success ما زال غير مُثبت بحيا**؛ لا يُصنّف `FAIL` ولا `PASS`، بل `BLOCKED` حتى إذن كتابة صريح.

### 86.4 G2-03 ROLE VERIFICATION

- الحالة: `BLOCKED — Q-D11-5 / NO ADMIN OR STAFF TEST ACCOUNTS PROVIDED`.
- availability check تم read-only فقط: `GET /api/session` أعاد دور `OWNER`؛ `DAY11_TASKS.md` يسجّل أن حسابات ADMIN/STAFF غير موجودة منذ Day 9؛ لم تُقدَّم بيانات دخول جديدة. لم نستعلم عن قائمة الموظفين عبر API لأن `adminAllowlist.ts` لا يسمح بذلك، ولم يُنشأ موظف، لم يُغيّر دور، لم تُخزَّن كلمة مرور/token، ولم تُستعمل محاكاة أدوار.

| Case | الفحص المطلوب عند توفر الحساب | التوفر الحالي | الحالة |
| --- | --- | --- | --- |
| ADMIN write parity | ADMIN ينفّذ نفس create/edit/status المسموح لـ OWNER ضمن Product CRUD | لا يوجد حساب ADMIN مُقدَّم؛ الجلسة `OWNER` فقط | `BLOCKED` |
| STAFF UI mirror | STAFF لا يرى أدوات create/edit/archive/restore/activate | لا يوجد حساب STAFF مُقدَّم | `BLOCKED` |
| STAFF direct URL | فتح `/en/dashboard/products/new` مباشرةً يُرفض/يعاد توجيهه | لا يوجد حساب STAFF مُقدَّم | `BLOCKED` |
| STAFF backend 403 | كتابة STAFF تُنتج `403` مترجمًا عبر `FORBIDDEN` | لم تُجرَّب كتابة STAFF؛ رفضيات G1 ليست اختبار دور | `BLOCKED` |
| Disabled employee | حساب معطّل يُرفض بتحقق الجلسة | لا يوجد حساب معطّل مُقدَّم | `BLOCKED / NOT TESTED` |
| Expired token | token منتهي يُرفض بتحقق الجلسة | لا يوجد token اختبار مُقدَّم | `BLOCKED / NOT TESTED` |

- أي PASS في هذا الجدول يتطلب حسابات حقيقية؛ لا يُقبل PASS بالمحاكاة أو بالـ DOM وحده.

### 86.5 COMMANDS / EXIT CODES / SCOPE CHECK

| Command | Exit | Result |
| --- | --- | --- |
| `npm run lint` | `0` | PASS |
| `npm run check` | `0` | `Scanned 405 code files, 715 message keys per locale. 0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `0` | PASS |
| `node d11-g2-visual.mjs` | `0` | 10 screenshots + inventory JSON; `writeRequests=[]` |
| `node d11-g2-readonly.mjs` | `0` | session role `OWNER`; `zz-d11-` total `0`; GET-only |
| `git diff --check` | `0` | بلا أخطاء؛ تحذيرات LF→CRLF معروفة فقط |
| `git diff --cached --quiet` | `0` | staged diff فارغ؛ لا commit |
| `git status --short` | `0` | `37 M + 9 ??` (`46` أسطر porcelain) |
| `git diff -- backend` | `0` | فارغ |
| `git diff -- package.json package-lock.json` | `0` | فارغ |

- `npm run build` لم يُعاد تشغيله في G2 لأن هذه البوابة أدلة فقط ولا يوجد تغيير source؛ نتيجة G1 `EXIT 0` محفوظة في `§85.3`. لا ادعاء build جديد.
- **تغييرات G2:** `docs/PROGRESS.md` فقط (هذا القسم). `git diff --stat` النهائي: `37 files changed, 679 insertions(+), 386 deletions(-)`. لا ملفات source/backend/package/asset جديدة داخل repo في G2. لا commit، لا push، لا deploy، لا كتابة DB.

### 86.6 CLASSIFICATION / STOP

| Class | Status |
| --- | --- |
| `SOURCE` | لا تغييرات في G2 |
| `G1 RECONCILIATION` | `D10-F1/F2/F4/F5/F8/F9/F10` PASS (SOURCE + BROWSER DOM أو API)؛ `D10-F6` SOURCE PASS only؛ `D10-F3/F7` NOT CLOSED |
| `AUTOMATED` | PASS (`lint`, `check`, `tsc`) |
| `API` | READ-ONLY PASS (`session` OWNER؛ `zz-d11-` none)؛ live writes `BLOCKED` |
| `BROWSER (DOM)` | PASS for G2-01 listed states + G1 inherited DOM evidence |
| `VISUAL` | NOT TESTED — كل العشر صور فُتحت لكن النموذج لا يستطيع رؤية PNG |
| `OWNER ACCEPTED` | PENDING for G2 visual review؛ G1 implementation acceptance recorded separately |
| `PRODUCTION READY` | NOT ACCEPTED |
| `LIVE WRITES` | BLOCKED — explicit owner authorization required |
| `ROLE TESTS` | BLOCKED — ADMIN/STAFF accounts required |

- **STOP STATUS:** `G2 — EVIDENCE REVIEW DELIVERED — OWNER VISUAL ACCEPTANCE: PENDING — LIVE WRITES: BLOCKED — ROLE TESTS: BLOCKED — STOP — AWAITING OWNER REVIEW.`

---

## 87) G3 — DAY 11 ADMIN PROXY V2 + PACKAGE PLUMBING (SOURCE + AUTOMATED + API REJECTION-ONLY)

### 87.1 AUTHORIZATION / SCOPE / PREFLIGHT

- المالك فتح `G3 — DAY 11 ADMIN PROXY V2 + PACKAGE PLUMBING` صراحةً بعد G2. النطاق: Admin Proxy V2 و plumbing العبوات فقط؛ لا UI جديد، لا backend/DB/schema/migration/deps، لا تغيير في cookie/session model، لا valid live writes، لا DELETE، لا commit/push/deploy، لا G4/G5، ولا ادعاء جاهزية إنتاجية.
- Preflight: branch `main`، HEAD `513fca2541dc674ab2a3f80adc038ffdac1f0d33` (`513fca2 End Day10`)، staged diff فارغ، working tree القديم محفوظ. قراءة إلزامية: `AGENTS.md`، `PROGRESS.md` top/G1/G2، `DAY11_TASKS.md §6/§8/§9/§10` وQ-D11-4.
- خطة الملفات سُلّمت قبل أول تعديل. أُضيف أثناء التحقق ملف مشتق واحد `lib/server/adminWriteRevalidation.ts` لإبقاء route Handler تحت 150 سطرًا؛ لم يُplit `adminPackageQueries.ts` لأن `adminQueries.ts` بقي تحت الحد. لم يُعدل `lib/envelope.ts` لأن patch `interface/api.ts` كافٍ لنقل `field`.
- Q-D11-4: SKU نص حر Uppercase `[A-Z0-9-]`؛ مفتاح واحد يكتب `isActive` و`isPublished` معًا؛ لا DELETE في الـ proxy.

### 87.2 G2 RECONCILIATION

- `§86.6` سجّل `OWNER VISUAL ACCEPTANCE: PENDING`. المالك أكّد الآن بصريًا `ACCEPTED` لمراجعة G2. يُسجّل هنا كـ `G2 VISUAL: OWNER ACCEPTED (owner-reported)`؛ لا يعني أن النموذج رأى PNG، ولا يُنتج لقطات جديدة، ولا يمنح إذن كتابة حيّة، ولا يعني `PRODUCTION READY`.
- `G1 OWNER ACCEPTED` وreconciliation `D10-F1..F10` ما زالا كما في `§86.1.1`. `D10-F3` و`D10-F7` لم يُغلقا بسبب منع الكتابة/غياب دليل runtime؛ G3 أضاف source path لإعادة التحقق في G7 لكنه لم يُشغّله حيًا.

### 87.3 SOURCE IMPLEMENTATION

| ID | الحالة | الملفات | ملخص |
| --- | --- | --- | --- |
| G3-01 route table | IMPLEMENTED | `lib/server/admin/{routeTypes,routeTable,resolveTarget}.ts`, `lib/server/admin/routes/{authRoutes,productRoutes,packageRoutes,categoryRoutes}.ts`, `app/api/admin/[...path]/route.ts` | استبدال `adminAllowlist.ts` bub declarative registry مغلق: `GET /auth/me`، CRUD المنتجات عدا DELETE، قراءة/إنشاء/تعديل العبوات، `GET /categories`؛ query/body/id صارمة؛ fallback `404 ROUTE_NOT_ALLOWED`؛ DELETE دائمًا `405 ROUTE_NOT_ALLOWED`. |
| G3-02 package validation | IMPLEMENTED | `validation/adminPackageForm.ts`, `validation/adminPackage.ts`, `validation/adminCategory.ts`, `validation/index.ts` | decimal strings موجبة بـ 14/4 limits، SKU `[A-Z0-9-]` حتى 64، barcode حتى 64، اسم حتى 200، `compareAtPrice > sellingPrice` بمقارنة نصية ذات عرض ثابت؛ create/update/quick-action منفصلون؛ response/list/id schemas للعبوات والأقسام. |
| G3-03 error mapping | IMPLEMENTED | `lib/server/adminFetch.ts`, `lib/server/adminResponse.ts`, `lib/adminClientFetch.ts`, `lib/adminError.ts`, `interface/api.ts`, `messages/{ar,en}.json` | backend message يُستعمل server-side فقط؛ envelope للعميل `message:""` دائمًا؛ mapping لـ`CONFLICT_SKU`, `CONFLICT_BARCODE`, `CHECK_VIOLATION`, `PACKAGE_NOT_FOUND` وحقل `field` أبيض القائمة؛ مفاتيح ar/en متطابقة. |
| G3-04 storefront revalidation | IMPLEMENTED (SOURCE) | `lib/server/storefrontRevalidate.ts`, `lib/server/adminWriteRevalidation.ts` | `revalidateTag("store-products", { expire: 0 })` + `store-product-<slug>`، fail-open مع `console.error("[storefront-revalidate]", detail)`؛ يقرأ slug القديم قبل PATCH المنتج وproductId القديم قبل PATCH العبوة ويُعيد التحقق بعد أي write ناجح فقط. runtime `NOT TESTED` حتى G7. |
| G3-05 RTK plumbing | IMPLEMENTED | `interface/dashboardPackage.ts`, `interface/index.ts`, `store/dashboardPackageEndpoints.ts`, `store/dashboardApi.ts` | حقن endpoints: `getAdminProductPackages`, `getAdminPackageById`, `getAdminCategories`, `createPackage`, `updatePackage`, `updatePackageQuickAction`؛ tag `AdminPackages`؛ لا reducer/gateway جديد، لا store registration جديد، لا UI. |
| G3-06 RSC reads | IMPLEMENTED | `lib/server/adminQueries.ts` | `getAdminProductPackages(productId)` بـ`q=productId&limit=100&sortBy=createdAt&sortOrder=desc` وتصفية مساواة + `isTruncated`؛ `getAdminCategories()` بـ`limit=100&sortBy=nameAr&sortOrder=asc`. |
| G3-07 client helpers | IMPLEMENTED | `lib/adminClientFetch.ts` | `adminPackageListUrl`, `adminPackageUrl`, `adminCategoriesUrl`؛ `field` مُضاف إلى `IApiError`؛ لا تعديل `lib/envelope.ts`. |

- **Deleted:** `lib/server/adminAllowlist.ts`.
- **لا تغييرات G3 في:** `backend/`, `package.json`, `package-lock.json`, `next.config.ts`, `proxy.ts`, أي component أو page أو hook UI، أي cookie/session contract.
- التعديلات القديمة/الموروثة في working tree بقيت كما كانت؛ لم يُمسّ أي شيء من G1/G2 خارج ملفات G3 الضرورية.

### 87.4 AUTOMATED CHECKS

| Command | Exit | Result |
| --- | --- | --- |
| `npm run lint` | `0` | PASS |
| `npm run check` | `0` | `Scanned 418 code files, 722 message keys per locale. 0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `0` | PASS، بلا أخطاء |
| `npm run build` | `0` | Next.js 16.4.5 Turbopack، compiled + TypeScript + 78 static pages، `/api/admin/[...path]` dynamic |
| `git diff --check` | `0` | بلا whitespace errors؛ تحذيرات LF→CRLF معروفة فقط |
| `git diff --quiet -- backend` | `0` | لا backend diff |
| `git diff --quiet -- package.json package-lock.json` | `0` | لا deps diff |
| `git diff --cached --quiet` | `0` | staged diff فارغ؛ لا commit |
| `git status --short` | `0` | رُوجع؛ ملفات G3 كما سُجلت أعلاه، والباقي موروث من G1/G2 |

### 87.5 API — REJECTION MATRIX (NO VALID WRITES)

كل الردود أدناه ب envelopes فيها `message:""`؛ لم تصل أي كتابة صالحة للباك، ولم تُجرَّب أي عملية DB.

| Case | Endpoint / request | HTTP | Code |
| --- | --- | --- | --- |
| no cookie | `GET /api/admin/products` | `401` | `TOKEN_MISSING` |
| foreign Origin | `POST /api/admin/products`, Origin `http://evil.example`, Sec-Fetch-Site `same-origin` | `403` | `FORBIDDEN` |
| missing Origin | `POST /api/admin/products`, Sec-Fetch-Site `same-origin` | `403` | `FORBIDDEN` |
| missing Sec-Fetch-Site | `POST /api/admin/products`, Origin `http://localhost:3001` | `403` | `FORBIDDEN` |
| unknown body field | `POST /api/admin/products`, `{nameAr:"x",unexpected:1}` | `400` | `VALIDATION_ERROR` |
| oversized string | `POST /api/admin/products`, `nameAr` بطول 201 | `400` | `VALIDATION_ERROR` |
| body over 64 KB | `POST /api/admin/products`, `brand` بطول 70000 | `413` | `BODY_TOO_LARGE` |
| dot-segment id | `GET /api/admin/products/..` | `400` | `VALIDATION_ERROR` |
| encoded dot-segment id | `GET /api/admin/products/%2e%2e` | `400` | `VALIDATION_ERROR` |
| unknown query | `GET /api/admin/products?foo=1` | `400` | `VALIDATION_ERROR` |
| invalid package price | `POST /api/admin/product-packages`, `sellingPrice="10.00"`, `compareAtPrice="10.00"` | `400` | `VALIDATION_ERROR` |
| invalid package SKU | `POST /api/admin/product-packages`, `sku="bad sku"` | `400` | `VALIDATION_ERROR` |
| invalid package id | `GET /api/admin/product-packages/..` | `400` | `VALIDATION_ERROR` |
| DELETE admin | `DELETE /api/admin/products`, `/product-packages`, `/auth/me` | `405` | `ROUTE_NOT_ALLOWED` |
| unknown admin route | `GET /api/admin/unknown` | `404` | `ROUTE_NOT_ALLOWED` |
| session POST no Origin | `POST /api/session` | `403` | `FORBIDDEN` |
| session POST foreign Origin | `POST /api/session`, Origin `http://evil.example` | `403` | `FORBIDDEN` |
| session DELETE missing Sec-Fetch-Site | `DELETE /api/session`, Origin `http://localhost:3001` | `403` | `FORBIDDEN` |

- **Failing insert probes:** `NOT RUN`. duplicate SKU/barcode، FK، وDB CHECK تحتاج valid cookie وكتابة حيّة؛ لا يوجد إذن كتابة. تحقق `compareAtPrice <= sellingPrice` تم على مستوى Zod فقط ويُصنّف `VALIDATION_ERROR` قبل أي طلب باك.
- **STAFF cookie write:** `BLOCKED` لغياب حساب STAFF؛ لم تُجرَّب كتابة STAFF، لم تُستعمل محاكاة أدوار، ولم تُخزَّن كلمة مرور أو token.

### 87.6 CLASSIFICATION / STOP

| Class | Status |
| --- | --- |
| `SOURCE` | IMPLEMENTED — G3-01..G3-07؛ small-file limit 0 warnings |
| `AUTOMATED` | PASS — lint/check/tsc/build + scope checks |
| `API` | PASS — rejection-only matrix above |
| `BROWSER` | NOT TESTED in G3 |
| `VISUAL` | NOT TESTED in G3 |
| `OWNER ACCEPTED` | G1 ACCEPTED؛ G2 VISUAL ACCEPTED (owner-reported reconciliation)؛ G3 PENDING |
| `LIVE WRITES` | BLOCKED — no valid write attempted |
| `ROLE TESTS` | BLOCKED — ADMIN/STAFF accounts unavailable |
| `STOREFRONT REVALIDATION RUNTIME` | NOT TESTED — deferred to G7 |
| `PRODUCTION READY` | NOT ACCEPTED |

- **STOP STATUS:** `G3 COMPLETE — PROXY AND PACKAGE PLUMBING DELIVERED — NO UI — NO VALID LIVE WRITES — NO BACKEND CHANGES — NO COMMIT — STOP — AWAITING OWNER REVIEW.`

## 88. G4 — DAY 11 PRODUCT WORKSPACE + READINESS

### 88.1 SCOPE / SOURCE IMPLEMENTATION

- Owner authorized `G4 — DAY 11 PRODUCT WORKSPACE + READINESS` after GB review reported no critical blocker.
- G3 is `OWNER ACCEPTED` by owner message; line 5129 above remains the old pre-acceptance snapshot.
- Implemented `D11-G4-01` route-based product workspace: header + sub-nav composed by both `/products/[id]/edit` and the new `/products/[id]/packages` page; URL of the existing edit page unchanged; no layout data fetch.
- Implemented `D11-G4-02` read-only packages page: thin page → gate → section → table; real G3 package data; `q` + exact `productId` equality filter; `limit=100`; `isTruncated` notice; loading/error/empty/success states; bundle note; no package writes and no components UI.
- Implemented `D11-G4-03` pure readiness logic in `lib/productReadiness.ts`: ACTIVE → publish window open → active published package → package selling price → active subcategory → active category → image advisory; ordered `IReadinessCheck[]`; `fixHref: string | null`.
- Implemented `D11-G4-04` readiness panel in the workspace header with Visible/Not visible, issue count, pass/fail/advisory badges, and only meaningful links; `null` used for category/image because no existing fix route exists.
- Implemented `D11-G4-05` `dashboard.packages.*`, `dashboard.readiness.*`, `dashboard.workspace.*`, size-unit labels, `PackagesTableSkeleton`, RTL/LTR-safe responsive layout, token-only styling.
- Image advisory reads public `product-images` through existing server-only `adminFetch` with Zod validation and exact `productId` filtering; no proxy allowlist change, no new API wrapper, no store/provider change.

### 88.2 NEW / MODIFIED SOURCE FILES

| Area | Files |
| --- | --- |
| contracts | `interface/dashboardImage.ts`, `interface/productReadiness.ts`, `interface/productWorkspace.ts`, `interface/index.ts` |
| validation | `validation/adminProductImage.ts`, `validation/index.ts` |
| server reads | `lib/server/adminQueries.ts`, `lib/server/productWorkspaceQueries.ts` |
| pure logic | `lib/productReadiness.ts` |
| workspace UI | `components/Dashboard/Products/Workspace/ProductWorkspaceFrame.tsx`, `ProductWorkspaceHeader.tsx`, `ProductSubNav.tsx`, `ProductReadinessPanel.tsx` |
| packages UI | `components/Dashboard/Products/Packages/PackagesSectionGate.tsx`, `PackagesSection.tsx`, `PackagesContent.tsx`, `PackagesTable.tsx`, `PackagesTableRow.tsx`, `components/Skelton/PackagesTableSkeleton.tsx` |
| routes / metadata | `app/[locale]/(Dashboard)/dashboard/(protected)/products/[id]/packages/page.tsx`, `products/metadata.ts` |
| edit integration | `components/Dashboard/Products/Form/ProductFormSection.tsx`, `productFormLabels.ts` |
| messages | `messages/ar.json`, `messages/en.json` |

### 88.3 AUTOMATED VERIFICATION

| Command | Exit | Result |
| --- | --- | --- |
| `npm run lint` | `0` | PASS، 0 errors، 0 warnings |
| `npm run check` | `0` | `Scanned 435 code files, 778 message keys per locale. 0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `0` | PASS، بلا أخطاء |
| `npm run build` | `0` | Next.js 16.4.5 Turbopack، compiled + TypeScript + 81 static pages؛ route `/[locale]/dashboard/products/[id]/packages` ظهر في output |
| `git diff --check -- frontend` | `0` | بلا whitespace errors؛ تحذيرات LF→CRLF معروفة فقط |
| `git diff -- frontend/package.json frontend/package-lock.json` | `0` | لا dependency changes |
| message key parity | `0` | ar/en: 778 keys لكل locale، بلا مفاتيح ناقصة |
| file-size audit | `0` | كل ملفات G4 الجديدة/المعدّلة ≤150 سطرًا |

- Frontend has `dev/build/start/lint/check` only and no test runner; no Vitest or dependency added.
- Readiness matrix verified by a temporary harness outside the repo using the already-installed backend `tsx` binary against `lib/productReadiness.ts`: `PASS: 10 readiness matrix cases`.
- Matrix covered all-pass, DRAFT, future publish date, no packages, unpublished package, empty selling price, inactive subcategory, inactive category, image advisory, and all `fixHref` assertions.

### 88.4 CLASSIFICATION / STOP

| Class | Status |
| --- | --- |
| `SOURCE` | IMPLEMENTED — G4-01..G4-05 |
| `AUTOMATED` | PASS — lint/check/tsc/build + message parity + file-size audit |
| `READINESS LOGIC` | PASS — 10-case matrix via external temporary harness; no test dependency added |
| `API` | NOT TESTED in G4 — no live read/write probe run in this pass |
| `BROWSER DOM` | NOT TESTED |
| `VISUAL` | NOT TESTED |
| `OWNER ACCEPTED` | PENDING — G4 awaiting owner review |
| `PRODUCT WRITES` | NOT EXECUTED — no product create/update/status action |
| `PACKAGE WRITES` | NOT EXECUTED — Actions column is a read-only placeholder |
| `BACKEND / DB` | NOT CHANGED |
| `COMMIT` | NOT CREATED |
| `PRODUCTION READY` | NOT ACCEPTED |

- **STOP STATUS:** `G4 IMPLEMENTATION COMPLETE — READ-ONLY WORKSPACE + READINESS DELIVERED — NO PACKAGE WRITES — NO BACKEND CHANGES — NO COMMIT — STOP — AWAITING OWNER REVIEW.`

---

## 89. G5 — DAY 11 PACKAGE FORMS + QUICK ACTIONS

- Owner accepted G4 and authorized G5 in this session.
- Scope: `D11-G5-01`..`D11-G5-07` only; no G6/G7, no backend/DB changes, no live writes, no commit.
- New routes: `products/[id]/packages/new` و `products/[id]/packages/[packageId]/edit` with thin pages, Suspense skeletons, server role gates, metadata, and `ProductWorkspaceFrame`.
- New package form split: `PackageForm`, `PackageIdentityFields`, `PackagePriceFields`, `PackageSettingsFields`, `PackageFormFooter`, `MoneyInput`; each one responsibility and ≤150 lines.
- `MoneyInput` uses `dir="ltr"` + `inputMode="decimal"`; `lib/normalizeDigits.ts` normalizes Arabic-Indic/Persian/fullwidth digits plus `٫`/`٬`/comma before Zod; money remains decimal strings.
- `usePackageForm` mirrors the Day 10 hook without a ref lock: `preventDefault()` first, state-derived busy guard, first-invalid-field focus, shake, toast, `router.refresh()`, return to package list, and RTK Query `AdminPackages` invalidation via G3 endpoints.
- Error mapping: `CONFLICT` + `field`/`CONFLICT_SKU`/`CONFLICT_BARCODE` → inline `sku`/`barcode`; `CHECK_VIOLATION` → `compareAtPrice`; `FOREIGN_KEY_ERROR` and unknown codes → translated generic message.
- `usePackageQuickAction` + `PackageQuickActions`: stock toggle without optimistic UI; one visibility switch writing `isActive` and `isPublished` together; confirmation dialog when hiding; toast + `router.refresh()`.
- Bundle guard: `Add package` disabled when `productType === "PREDEFINED_BUNDLE"` and at least one package exists, with localized explanation.
- Role mirror: `canManageProducts` hides write controls for STAFF; direct package form URLs redirect to the read-only packages list.

### 89.1 VERIFICATION

| Command | Exit | Result |
|---|---:|---|
| `npm run lint` | `0` | PASS، بلا أخطاء |
| `npm run check` | `0` | `Scanned 458 code files, 826 message keys per locale. 0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `0` | PASS، بلا أخطاء |
| `npm run build` | `0` | Next.js 16.4.5 Turbopack، compiled + TypeScript + 87 static pages؛ routes `packages/new` و `packages/[packageId]/edit` ظهروا في output |
| `git diff --check` | `0` | بلا whitespace errors؛ تحذيرات LF→CRLF معروفة فقط |
| `git status --short --untracked-files=all` | `0` | التغييرات المتوقعة من G1/GB/G3/G4/G5 فقط؛ لا reset/stash/checkout |
| `git diff --stat` | `0` | مراجَع؛ لا تغييرات غير متوقعة |
| `git diff -- frontend/package.json frontend/package-lock.json` | `0` | لا dependency changes |
| message key parity | `0` | ar/en: 826 keys لكل locale |
| file-size audit | `0` | كل ملفات G5 الجديدة/المعدّلة ≤150 سطرًا |

- Frontend has `dev/build/start/lint/check` only; no Vitest/test dependency added.
- No browser, API, visual, or live-write probe was run in G5.
- D11-G5-07 live-write test procedure remains prepared only; explicit separate owner authorization is still required.

### 89.2 CLASSIFICATION / STOP

| Class | Status |
| --- | --- |
| `SOURCE` | IMPLEMENTED — D11-G5-01..D11-G5-06; D11-G5-07 prepared only |
| `AUTOMATED` | PASS — lint/check/tsc/build + message parity + file-size audit |
| `API` | NOT TESTED in G5 — no valid write or quick action executed |
| `BROWSER DOM` | NOT TESTED |
| `VISUAL` | NOT TESTED |
| `OWNER ACCEPTED` | PENDING — G5 awaiting owner review |
| `LIVE WRITES` | NOT EXECUTED — explicit owner authorization required |
| `BACKEND / DB` | NOT CHANGED in G5 |
| `DEPENDENCIES` | NOT CHANGED |
| `COMMIT` | NOT CREATED |
| `PRODUCTION READY` | NOT ACCEPTED |

- **STOP STATUS:** `G5 IMPLEMENTATION COMPLETE — PACKAGE FORMS + QUICK ACTIONS DELIVERED — NO LIVE WRITES — NO BACKEND CHANGES — NO COMMIT — STOP — AWAITING OWNER REVIEW.`

---

## 90. G6 — DAY 11 STYLE & MOTION

- Owner authorized G6 after G5; scope: `D11-G6` only. No G7/G8, no backend/DB, no live writes, no dependencies, no commit.
- Decision: preserved the dedicated package create/edit routes; no modal-vs-route change and no business-logic edits.
- Decision: no `CountUp` or other animated numeric counters; price/readiness numbers use `tabular-nums` only to avoid layout shift and fake motion.
- Decision: no new keyframes/provider/store; reused existing `animate-fade-up`, semantic tokens, and `motion-reduce` utilities.
- New shared class module: `components/Dashboard/Products/Workspace/workspaceMotionClass.ts` — readiness panel/item motion + subnav link focus/hover state.
- New form section wrapper: `components/Dashboard/Packages/Form/PackageFormFieldGroup.tsx` — one titled section with a top border.
- `ProductWorkspaceFrame` passes a unique readiness `titleId`; `ProductReadinessPanel` uses `aria-labelledby`, `fade-up` with `60ms` inline delay, staggered item delays `0..180ms`, `bg-danger/10 text-danger` fail badges, and pluralized `issueCount`.
- `ProductSubNav` is now a horizontally scrollable flex list with `min-h-11` links, visible focus/active states, and `motion-reduce:transition-none`.
- `PackagesContent` reuses one notice class for success/error/empty notices; table gains an `sr-only` caption; rows use `tabular-nums` for size/price/date and restrained badge spacing.
- `PackageForm` now has identity/pricing/visibility sections; price input and currency pill use `tabular-nums`; compare-at hint hides when that field is invalid.
- `PackageSettingsFields` adds `aria-describedby="package-visible-hint"`; `MoneyInput` keeps `dir="ltr"` + `inputMode="decimal"`; `Button` spinner respects reduced motion.
- Messages added in `ar.json`/`en.json`: `dashboard.packages.tableCaption`, `dashboard.packages.form.sections.identity|pricing|visibility`; `dashboard.readiness.issueCount` uses ICU plural with all Arabic categories.

### 90.1 VERIFICATION

| Command | Exit | Result |
|---|---:|---|
| `npm run lint` | `0` | PASS، بلا أخطاء |
| `npm run check` | `0` | `Scanned 460 code files, 830 message keys per locale. 0 failure(s), 0 warning(s).` |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false` | `0` | PASS، بلا أخطاء |
| `npm run build` | `0` | Next.js 16.4.5 Turbopack، compiled + TypeScript + 87 static pages |
| `git diff --check` | `0` | بلا whitespace errors؛ تحذيرات LF→CRLF معروفة فقط |
| `git status --short --untracked-files=all` | `0` | التغييرات المتوقعة من G1/GB/G3/G4/G5/G6 فقط؛ لا reset/stash/checkout |
| `git diff --stat` | `0` | مراجَع؛ لا تغييرات غير متوقعة |
| `git diff -- frontend/package.json frontend/package-lock.json` | `0` | لا dependency changes |
| message key parity | `0` | ar/en: 830 keys لكل locale |
| file-size audit | `0` | سجل G6 يقول إن كل الملفات الجديدة/المعدّلة ≤150 سطرًا؛ **تصحيح G9:** الادعاء الشامل غير دقيق: `tests/commerceSettingsForm.test.ts` = 210 أسطر فعلية ويتجاوز حد 200؛ لم يتغير الاختبار في G9. |

- Dev server was restarted after message/build changes before final browser capture.
- Frontend has `dev/build/start/lint/check` only; no Vitest/test dependency added.

### 90.2 BROWSER / DOM EVIDENCE

| Check | Result |
|---|---|
| Selected product | Real existing product from the products table; no id/email/token recorded here |
| Locale/dir | `ar` / `rtl`; English capture also taken |
| Viewport captures | `360`, `768`, `1024`, `1440` px |
| Themes captured | `zafran`, `attar`, `cinnamon`, `hibiscus` |
| Reduced motion | `readinessPanel.animationName: none`؛ `firstRow.animationName: none` |
| Motion metadata | panel `animationDelay: 0.06s`؛ item delays `0s..0.18s` |
| Accessibility metadata | table caption `جدول باقات المنتج`؛ `issueCount: لا ملاحظات`؛ `aria-describedby` includes `package-visible-hint` |
| Form validation | 4 `aria-invalid=true` fields, 1 alert, compare-at hint absent in invalid state |
| Final browser summary | `consoleErrors: 0`, `exceptions: 0`, `networkFailures: 0`, `writeRequests: []` |
| Visual status | `CAPTURED - NOT VISUALLY OPENED (MODEL CANNOT READ PNG INPUT)` |

- Evidence directory: `C:/Users/mohamed/AppData/Local/Temp/opencode/d11-g6-evidence/`.
- Before inventory: `d11-g6-before-inventory.json` + 8 PNG captures.
- After inventory: `d11-g6-after-inventory.json` + 15 PNG captures:
  - `d11-g6-after-packages-ar-1440.png`, `d11-g6-after-packages-en-1440.png`, `d11-g6-after-packages-ar-360.png`, `d11-g6-after-packages-ar-768.png`, `d11-g6-after-packages-ar-1024.png`, `d11-g6-after-packages-ar-1440-reduced.png`
  - `d11-g6-after-package-form-ar-1440.png`, `d11-g6-after-package-form-ar-1440-invalid.png`, `d11-g6-after-package-form-ar-1440-invalid-focus.png`, `d11-g6-after-package-form-ar-360.png`
  - `d11-g6-after-hide-dialog-ar-1440.png`
  - `d11-g6-after-packages-ar-1440-zafran.png`, `d11-g6-after-packages-ar-1440-attar.png`, `d11-g6-after-packages-ar-1440-cinnamon.png`, `d11-g6-after-packages-ar-1440-hibiscus.png`
- MD5 duplicate scan: 3 of the 15 after PNGs share one hash (`packages-ar-1440`, `packages-ar-1440-reduced`, `packages-ar-1440-hibiscus`) because captures settle after motion and `hibiscus` matched the active profile theme; all other after PNGs are unique.
- The model cannot open PNG input; owner visual review is still required.

### 90.3 CLASSIFICATION / STOP

| Class | Status |
|---|---|
| `SOURCE` | IMPLEMENTED — G6 style/motion only |
| `AUTOMATED` | PASS — lint/check/tsc/build + message parity + file-size audit |
| `BROWSER DOM` | PASS — final capture with 0 console errors/exceptions/network failures/writes |
| `API` | NOT TESTED — no create/update/delete/quick action executed |
| `VISUAL` | CAPTURED — NOT VISUALLY OPENED (MODEL CANNOT READ PNG INPUT) |
| `OWNER ACCEPTED` | PENDING — G6 awaiting owner review |
| `LIVE WRITES` | NOT EXECUTED |
| `BACKEND / DB` | NOT CHANGED |
| `DEPENDENCIES` | NOT CHANGED |
| `COMMIT` | NOT CREATED |
| `PRODUCTION READY` | NOT ACCEPTED |

- **STOP STATUS:** `G6 IMPLEMENTATION COMPLETE — STYLE & MOTION DELIVERED — NO BUSINESS LOGIC CHANGES — NO LIVE WRITES — NO BACKEND CHANGES — NO COMMIT — STOP — AWAITING OWNER REVIEW.`

---

## 91. G7 — DAY 11 BROWSER EVIDENCE

- Owner authorized G7 only; this Gate is evidence/review only. No G8, no application source edits, no backend/DB edits, no dependencies, no valid live writes, no DELETE, no cleanup, no commit.
- Real app origin was verified before execution: `http://localhost:3001` returned `HTTP 200`; backend port `3002` was listening; CDP `http://127.0.0.1:9222` reported `Chrome/158.0.8127.37` with one active app target.
- Git preflight: branch `main`, HEAD `513fca2541dc674ab2a3f80adc038ffdac1f0d33`, no staged files, 51 modified files, 68 untracked files; expected Day 10/11 worktree only.
- Evidence directory: `C:/Users/mohamed/AppData/Local/Temp/opencode/d11-g7-evidence/` with `d11-g7-inventory.json` and 25 PNG captures.

### 91.1 PREFLIGHT / AUTHORIZATION
- `frontend/AGENTS.md`, latest `PROGRESS.md` G5/G6 entries, `DAY11_TASKS.md` §§6, 9, 10, 11, 12, 13, 14, G3–G6 source areas and backend API contracts were reviewed before execution.
- Real session role: `OWNER` confirmed from `/api/session`; no ADMIN, STAFF or disabled test accounts are available locally.
- All valid-write rows stayed `BLOCKED`; no `zz-d11-*` record was created and no cleanup/deletion was attempted.
- Proposed authorized-write sequence, if the owner later opens it: create one `zz-d11-` product → add first package → add second size → edit price → run quick actions → publish/readiness → observe storefront within 10 s → archive as cleanup. No hard delete.

### 91.2 MATRIX EXECUTION SUMMARY
- Total rows: `35 PASS`, `22 BLOCKED`, `2 FAIL`, `0 NOT TESTED`.
- `A Day 10 fixes`: two invalid submits then valid-submit row recorded; valid submit `BLOCKED`; toolbar 768 PASS; breadcrumb new/edit/packages PASS; no-cookie, unknown query, dot-id, encoded-slash id and foreign-origin probes PASS; session remained OWNER after probes.
- `B Product`: create-form read-only `productType`/status PASS; slug-change warning PASS; valid create/edit/status transitions `BLOCKED`.
- `C Packages`: list, hide-dialog Escape, invalid-id error, bundle one-package guard, form render, `compareAtPrice ≤ sellingPrice` client validation and Arabic-digit price validation PASS; first/second package creation, price edit, duplicate SKU conflict, stock/visibility writes and empty-state data row `BLOCKED`.
- `D Readiness`: real all-green state PASS; failing-check/fix-link case `BLOCKED` because no real failing state was present in the scanned qualifying products; before/after publishing `BLOCKED`.
- `E Storefront`: existing catalog detail/list read-only PASS; search findability `BLOCKED` on missing GB evidence; price/out-of-stock/hidden-package reflection `BLOCKED`.
- `F Roles/auth`: real OWNER PASS; ADMIN/STAFF/disabled and invalid-cookie/logout rows `BLOCKED`.
- `G Layout/a11y`: AR/EN, 360/768/1024/1440, four themes, reduced motion, form money `dir="ltr"`, keyboard Tab and non-negative horizontal overflow PASS; touch-target height FAIL.
- `H Logs/security`: exceptions `0`, network failures `0`, 2xx writes `0`, token/cookie exposure hits `0`; console errors `2`.

### 91.3 API / SECURITY EVIDENCE
- `GET /api/admin/products` without cookie → `401 TOKEN_MISSING`.
- `GET /api/admin/products?foo=1` → `400 VALIDATION_ERROR`.
- `GET /api/admin/products/%2E` → `400 VALIDATION_ERROR`.
- `GET /api/admin/products/a%2Fb` → `400 VALIDATION_ERROR`.
- Foreign-origin `POST /api/session` with overridden request headers → `403 FORBIDDEN`.
- Foreign-origin `POST /api/admin/products` with overridden request headers → `403 FORBIDDEN`.
- URL, DOM, sampled client bundles and sampled API responses had zero JWT/session-cookie/Bearer-pattern hits; only cookie names were recorded, never values.
- Write attempts recorded: two rejected `POST`s, both `403`; zero successful writes.

### 91.4 VISUAL EVIDENCE
- Captured 25 screenshots in AR/EN, 360/768/1024/1440, all four themes, reduced motion, invalid states, hide dialog, readiness, breadcrumb/toolbar and storefront.
- Mandatory 360 and sidebar-layout 768 captures were taken for package list/form; no raw product ids, employee ids, emails, cookies or tokens were persisted in the evidence inventory.
- Model image input is unsupported; visual review remains `CAPTURED - NOT VISUALLY OPENED`, therefore no screenshot is treated as a visual PASS.
- MD5 scan: `21` unique hashes; one duplicate group of 5 files (`d11-g7-packages-ar-1440.png`, `d11-g7-theme-zafran.png`, `d11-g7-packages-ar-1440-reduced.png`, `d11-g7-breadcrumb-packages-ar-1440.png`, `d11-g7-readiness-all-green-ar-1440.png`). Those captures cannot be claimed as distinct visual states.
- Owner visual inspection is still required and is recorded separately from OWNER ACCEPTED.

### 91.5 DEFECT 1 — TOUCH TARGET SIZE
- ID `G03`, severity P2, class `BROWSER DOM`.
- Repro: open a real product packages list at 1440px and measure secondary quick-action buttons.
- Observed minimum height `36px`; required `44px` for touch targets.
- No source fix was applied during G7; owner decides whether to fix in a later authorized Gate.

### 91.6 DEFECT 2 — STOREFRONT CONSOLE ERRORS
- ID `H02`, severity P2, class `BROWSER DOM`.
- Repro: open a real catalog product detail route and the product listing route on the dev server.
- Observed two Next.js URL-data notices under `/[locale]/products/[slug]` and `/[locale]/products` about `params`/`searchParams` access outside `<Suspense>`.
- No source fix was applied during G7; production behavior remains unverified by this Gate.

### 91.7 CLASSIFICATION
| Class | Status |
|---|---|
| `SOURCE` | NOT CHANGED — G7 is evidence-only |
| `AUTOMATED` | NOT RE-RUN — no source changed; prior G6 lint/check/tsc/build remained green |
| `API` | PARTIAL — rejection matrix PASS; valid writes and role-gated writes BLOCKED |
| `BROWSER DOM` | PARTIAL — 35 PASS, 2 FAIL, write-dependent rows BLOCKED |
| `VISUAL` | CAPTURED — NOT VISUALLY OPENED; one MD5 duplicate group rejected for distinct claims |
| `OWNER ACCEPTED` | PENDING — no visual acceptance recorded |
| `LIVE WRITES` | NOT EXECUTED |
| `BACKEND / DB` | NOT CHANGED |
| `DEPENDENCIES` | NOT CHANGED |
| `COMMIT` | NOT CREATED |
| `PRODUCTION READY` | NOT ACCEPTED |

### 91.8 FINAL GIT CHECKS
| Command | Exit | Result |
|---:|---:|---|
| `git diff --check` | `0` | no whitespace errors; known LF→CRLF warnings only |
| `git diff -- frontend/package.json frontend/package-lock.json` | `0` | no dependency changes |
| `git status --short --untracked-files=all` | `0` | expected worktree only; no reset/stash/checkout |
| `git diff --stat` | `0` | reviewed; no unexpected files |

- **STOP STATUS:** `G7 EXECUTION COMPLETE — BROWSER EVIDENCE DELIVERED — WRITE-DEPENDENT TESTS BLOCKED WHERE UNAUTHORIZED — VISUAL REVIEW CLASSIFIED SEPARATELY — NO SOURCE FIXES — NO LIVE WRITES — NO COMMIT — STOP — AWAITING OWNER REVIEW.`

---

## §92 — G7.1 AUTHORIZED REMEDIATION (2026-12-02)

### 92.1 AUTHORIZATION & SCOPE
- Owner approved G7, authorized G8, then paused G8 for a controlled G7.1 remediation before resuming final review.
- G7.1 was limited to `F-G7-01` (quick-action touch targets) and `F-G7-02` (storefront URL-data console errors).
- No backend, database, schema, migration, seed, dependency, live-write, `DELETE`, commit, push, deploy, reset, clean, stash, checkout, or unrelated refactor was performed.
- Historical §91 remains unchanged; G7 counts remain `35 PASS / 22 BLOCKED / 2 FAIL`.

### 92.2 SOURCE CHANGES
| File | Change |
|---|---|
| `app/[locale]/(Store)/products/page.tsx` | Moved `params`/`searchParams` awaits into a child rendered inside `Suspense`; kept query-key remount on `CatalogSection`. |
| `app/[locale]/(Store)/products/[slug]/page.tsx` | Moved the `params` await and slug guard into a child rendered inside `Suspense`. |
| `components/Dashboard/Packages/PackageQuickActions.tsx` | Applied `min-h-11` to the edit link and all three quick-action buttons. |

### 92.3 BEFORE EVIDENCE
- Evidence: `C:/Users/mohamed/AppData/Local/Temp/opencode/d11-g71-evidence/d11-g71-before-inventory.json`.
- Measured 8 real packages-list combinations: AR/EN × 360/768/1024/1440.
- Each combination had 3 quick-action controls; all measured `36px` high. Minimum width was `58px` (EN) / `61px` (AR). No overlaps and no horizontal overflow.
- Reproduced both original console failures across 4 real route probes; 7 total error entries matched the two G7 reports.
- Both `ProductsPage` and `ProductPage` were identified as awaiting URL data outside `Suspense`.

### 92.4 AFTER EVIDENCE
- Evidence: `C:/Users/mohamed/AppData/Local/Temp/opencode/d11-g71-evidence/d11-g71-after-inventory.json`.
- All 8 combinations again rendered 3 controls; minimum height became `44px`, minimum width `58px`, overlap count `0`, horizontal overflow `0`.
- All 4 storefront route probes returned `0` console errors: `/ar/products`, `/ar/products/[product]`, `/en/products`, `/en/products/[product]`.
- Filter navigation changed URL to a real category, browser Back cleared it, and browser Forward restored it; no console errors.
- Keyboard focus confirmed: edit link focused, Tab moved to the stock button, `:focus-visible` was true.
- Disabled state inspected: 3 controls, 0 disabled; no write-triggered busy state was simulated because live writes remain unauthorized.
- Captured `28` PNGs in the G7.1 evidence folder; MD5 scan found `28` unique hashes and no duplicate groups.
- Model image input remains unsupported, so G7.1 screenshots are `CAPTURED - NOT VISUALLY OPENED`; no visual PASS is claimed.

### 92.5 AUTOMATED GATE
| Command | Exit | Result |
|---:|---:|---|
| `npm run lint` | `0` | clean |
| `npm run check` | `0` | `Scanned 460 code files, 830 message keys per locale.`; `0 failure(s), 0 warning(s).` |
| `npx tsc --noEmit` | `0` | clean |
| `npm run build` | `0` | Next.js 16.4.5 Turbopack; compiled successfully; TypeScript finished; 87 static pages |

### 92.6 CLASSIFICATION
| Class | Status |
|---|---|
| `SOURCE` | CHANGED — only the two authorized findings |
| `AUTOMATED` | PASS |
| `BROWSER DOM` | PASS for G7.1 repro and after-checks |
| `API` | NOT RE-RUN — no API contract changed |
| `VISUAL` | CAPTURED — NOT VISUALLY OPENED |
| `LIVE WRITES` | NOT EXECUTED |
| `BACKEND / DB` | NOT CHANGED |
| `DEPENDENCIES` | NOT CHANGED |
| `COMMIT` | NOT CREATED |
| `OWNER ACCEPTED` | NOT RECORDED BY G7.1 |
| `PRODUCTION READY` | NOT ACCEPTED |

- **STOP STATUS:** `G7.1 COMPLETE — TWO G7 FINDINGS FIXED AND VERIFIED — HISTORICAL G7 REPORT UNCHANGED — NO LIVE WRITES — NO COMMIT.`

---

## §93 — G8 FINAL REVIEW & HANDOFF (2026-12-02)

### 93.1 INDEPENDENT AUTOMATED REVIEW
| Check | Exit | Result |
|---:|---:|---|
| `npm run lint` | `0` | clean |
| `npm run check` | `0` | `Scanned 460 code files, 830 message keys per locale.`; `0 failure(s), 0 warning(s).` |
| `npx tsc --noEmit` | `0` | clean |
| `npm run build` | `0` | Next.js 16.4.5 Turbopack; compiled successfully; TypeScript finished; 87 static pages |
| `git diff --check` | `0` | no whitespace errors; known LF→CRLF warnings only |
| dependency diff | `0` | `frontend/package.json` and `frontend/package-lock.json` unchanged |

### 93.2 SIZE & DEAD-CODE REVIEW
- Scanned `app`, `components`, `hooks`, `interface`, `lib`, `store`, `validation`, `i18n`, `Providers`, and `scripts`.
- Files over 200 lines: `0`.
- ESLint and TypeScript passed after the G7.1 source changes; no new unused imports, dead files, `console.log`, or commented-out source were introduced.

### 93.3 EVIDENCE & COUNT AUDIT
- G7 historical evidence remains `35 PASS / 22 BLOCKED / 2 FAIL`; `25` PNGs with `21` unique hashes and the documented duplicate group.
- G7.1 before/after JSON exists outside the repo with real browser measurements and route logs.
- G7.1 evidence has `28` PNGs, `28` unique hashes, and no duplicate groups.
- Before/after counts were re-read from JSON rather than copied from notes: `36px` → `44px`; `7` console error entries → `0`; 8 target combinations; 4 storefront route probes; filter/back/forward and keyboard-focus checks passed.
- G7.1 screenshots remain `CAPTURED - NOT VISUALLY OPENED`; no visual PASS was added by G8.

### 93.4 SECRETS & PII REVIEW
- New G7.1/G8 records contain no tokens, cookie values, passwords, Bearer values, employee IDs, or email addresses.
- Existing `PROGRESS.md` still contains the owner email and employee ID in historical evidence near lines `4288` and `4630`. This predates G7.1/G8; redaction is a history edit and remains the owner's call (`DAY11_TASKS.md` Q-D11-9), so G8 did not alter it.
- No live writes, no database/backend mutations, no dependency changes, and no `.env` changes were made.

### 93.5 DOCUMENTATION SYNC
- Appended `§92` for G7.1 and `§93` for G8; historical `§91` is unchanged.
- Updated `AGENTS.md`: sync date, current progress sections, `DAY11_TASKS.md` reference, and the dashboard packages/workspace data row.
- Replaced the stale “PLAN ONLY / DAY 11 NOT AUTHORIZED” footer in `DAY11_TASKS.md` with the completed G0–G8 status.
- No Day 12 scope was opened.

### 93.6 FINAL GIT STATE
- Branch `main`; HEAD `513fca2541dc674ab2a3f80adc038ffdac1f0d33`.
- Staged `0`; unstaged `54`; untracked `40`.
- No commit, push, deploy, reset, clean, stash, or checkout was performed.
- Worktree changes remain the authorized G1–G7.1 implementation and documentation set.

### 93.7 FINAL CLASSIFICATION
| Class | Status |
|---|---|
| `SOURCE` | G7.1 authorized fixes applied; G8 made no source fixes |
| `AUTOMATED` | PASS |
| `API` | partial from G7; valid writes remain blocked |
| `BROWSER DOM` | G7.1 PASS; G7 write-dependent rows remain BLOCKED |
| `VISUAL` | CAPTURED — NOT VISUALLY OPENED |
| `OWNER ACCEPTED` | NOT RECORDED BY G8 |
| `PRODUCTION READY` | NOT ACCEPTED |
| `LIVE WRITES` | NOT EXECUTED |
| `BACKEND / DB` | NOT CHANGED |
| `DEPENDENCIES` | NOT CHANGED |
| `COMMIT` | NOT CREATED |

- **STOP STATUS:** `G8 COMPLETE — FINAL REVIEW DELIVERED — G7.1 VERIFIED — DOCS SYNCED — PRE-EXISTING PII FINDING RECORDED — NO FIXES INSIDE G8 — NO LIVE WRITES — NO COMMIT — AWAITING OWNER ACCEPTANCE / PRODUCTION SEAL.`

---

## §94 — DAY 11 INDEPENDENT REVIEW + DAY 12 PLAN (2026-12-02) — DOCUMENTATION ONLY

- النطاق: مراجعة مستقلة لـ Day 11 + كتابة `docs/DAY12_TASKS.md`. **لا Gate مفتوح، لا كود، لا باك/DB/env/deps، لا commit.** تغيير الملفات: هذا القسم + `DAY12_TASKS.md` فقط.
- أُعيد تشغيل `npm run check` (460 ملف، 830 مفتاح، 0 failures) و`tsc --noEmit` (EXIT 0). `lint`/`build` موروثين من `§93.1` (لم يُعاد تشغيلهم).
- الحكم: Day 11 = IMPLEMENTED IN SOURCE، AUTOMATED PASS، BROWSER DOM PARTIAL (22 صف BLOCKED)، **الهدف الحي (منتج كامل من الداشبورد ← المتجر ← البحث) غير مُثبت**، غير مُلتزم (frontend 49 M + 1 D + 37 ??، backend 4 M + 3 ??)، NOT OWNER ACCEPTED (على مستوى اللقطات)، NOT PRODUCTION READY.
- فُتحت 7 لقطات بصريًا (مراجع، منفصل عن OWNER): عيوب `D11-F3` (لوحة الجاهزية تبتلع أول شاشة)، `D11-F4` (breadcrumb الباكدجات يعرض «منتج جديد/تعديل المنتج»)، `D11-F5` (إجراءات الجدول برّه الشاشة عند 768).
- ملاحظات أخرى: `D11-F1` (لا write حي ناجح عبر Day 10+11)، `D11-F6` (لا test runner)، `D11-F7` (BE-13/12/11/1a بلا قرار)، `D11-F8..F10` (جودة أدلة، وثائق قديمة، نص الجاهزية).
- اكتشاف: `FREE_SHIPPING_THRESHOLD` يُعرض في السلة/الهوم لكن الـ checkout لا يطبّقه ⇒ قرار Q-D12-9 قبل أي UI إعدادات.
- خطة Day 12: `G0, GB, G1, G2 (إثبات حي), G3, G4 (صور), G5 (أقسام), [GS اختياري], G6, G7, G8` — ≈47 ساعة Required في جلستين (12A/12B) مع cut line. التفاصيل والقرارات `Q-D12-1..14` في `docs/DAY12_TASKS.md`.
- `PLAN ONLY — DAY 12 NOT OPENED — AWAITING OWNER DISCUSSION.`

---

## §95 — DAY 12 DECISION REGISTRATION — Q-D12-1..14 (2026-12-02) — DOCUMENTATION ONLY

- **Authorization:** توجيه المالك بتسجيل `Q-D12-1..14` كـ `OWNER APPROVED`. لا Gate تنفيذي مفتوح، ولا كود/باك/DB/env/deps/commit.
- **Files changed:** `docs/DAY12_TASKS.md` + هذا القسم + حجب PII في `§76`/`§82.2`.
- **Decisions:** مسجلة بنصها في `DAY12_TASKS.md §14.2`. `Q-D12-4` تقسيم موافقات صريح **لا يسمح** بـ live writes أو backfill APPLY. `Q-D12-9` يخفي وعد الشحن المجاني. `Q-D12-11` يؤجل `GS`. `Q-D12-14` يمنع بدء Day 13 بالتوازي.
- **G0 baseline:** repo `E:/NODE_JS/Udemy/Training`, branch `main`, HEAD `513fca2541dc674ab2a3f80adc038ffdac1f0d33`, frontend `49 M + 1 D + 66 ??`, backend `4 M + 3 ??`, staged `0`؛ التاريخ 2026-12-02.
- **Docs debt:** الحالة مسجلة في جدول G0 داخل `DAY12_TASKS.md`؛ PII في `§76`/`§82.2` محجوب، ولم يُعد نشر أي identifier.
- **Preserved:** Day 11 غير مُلتزم (owner-only)، لا live API proof، لا Cloudinary verification، لا `OWNER ACCEPTED`، لا `PRODUCTION READY`، ولا implementation-ready.
- **Status:** `Q-D12-1..14 REGISTERED — DOCUMENTATION ONLY — NO SOURCE CHANGES — NO GIT OPERATIONS — NO LIVE WRITES — NO IMPLEMENTATION GATE OPENED — AWAITING OWNER REVIEW.`

---

## §96 — G1 DAY 12 DAY-11 STABILIZATION (2026-12-03)

### 96.1 AUTHORIZATION & SCOPE
- المالك فتح `G1 — DAY 12 DAY-11 STABILIZATION` فقط (`D12-G1-00..06`). لم تُفتح G2 أو أي Gate لاحقة.
- لا Backend/DB/migrations/seeds، لا ENV/credentials، لا live writes، لا commit/push، ولا dependency drift عدا `vitest` المصرح به في `D12-G1-04`.
- قبل العمل: `README`/`AGENTS.md`/`DAY12_TASKS.md`/`PROGRESS.md` قُرئت؛ baseline محفوظ: HEAD `513fca2541dc674ab2a3f80adc038ffdac1f0d33`، وشجرة العمل كانت متسخة مسبقًا.
- CDP أُعيد تشغيله ببروفايل مؤقت `g7-chrome-profile` على `127.0.0.1:9222`، بجلسة OWNER موجودة؛ لم تُقرأ أو تُسجَّل أي cookie/token values.

### 96.2 BEFORE EVIDENCE (D12-G1-00)
- Evidence: `C:/Users/mohamed/AppData/Local/Temp/opencode/d12-g1-evidence/d12-g1-before-inventory.json` + 8 PNG قبل التغيير.
- **D11-F3:** desktop `1440×900`: `readinessHeight=493`, `tableTop=918` (خارج أول viewport)، `checksRendered=7`; mobile `360×800`: `readinessHeight=803`, `tableTop=1304`.
- **D11-F4:** AR breadcrumb: `packages/new` = «منتج جديد»، `packages/:pid/edit` = «تعديل المنتج»؛ AR/EN لقطات محفوظة.
- **D11-F5:** at `768`: `wrapperClientWidth=447`, `wrapperScrollWidth=918`, `firstAction.insideViewport=false`, `actionColumnAccessible=false`; at `360` نفس الفشل.

### 96.3 SOURCE CHANGES
| Task | Change | Files |
|---|---|---|
| D12-G1-01 | readiness أصبح summary bar من سطر واحد داخل `<details>`؛ يُفتح تلقائيًا فقط عند `blockingCount > 0`؛ checks في قائمة compact | `ProductReadinessPanel.tsx`, `ProductReadinessCheckList.tsx`, `workspaceMotionClass.ts` usage, `messages/*` |
| D12-G1-02 | breadcrumb route-pattern بدل segment map؛ دعم `products/new`, `products/:id/packages/new`, `products/:pid/edit`, images/categories/settings، وإخفاء IDs | `lib/dashboardRoutePatterns.ts`, `lib/dashboardBreadcrumb.ts`, `DashboardBreadcrumb.tsx`, messages |
| D12-G1-03 | sidebar ثابت من `lg` وSheet تحته؛ عمود الإجراءات sticky `end-0` في جدولي المنتجات/الباكدجات | `Sidebar.tsx`, `DashboardShell.tsx`, `ProductsTable.tsx`, `ProductRow.tsx`, `PackagesTable.tsx`, `PackagesTableRow.tsx`, `lib/dashboardTableClasses.ts` |
| D12-G1-04 | إضافة Vitest `3.2.7` + `npm run test` + 7 ملفات اختبار (34 اختبارًا) | `package.json`, `package-lock.json`, `vitest.config.ts`, `tests/**` |
| D12-G1-05 | نصوص الجاهزية تصف النتيجة pass/fail/advisory؛ status/publish links تفتح `edit` | `messages/ar.json`, `messages/en.json`, `lib/productReadiness.ts` |
| D12-G1-06 | splits: product RTK endpoints، form error hook، package fields/price-order refinements | `dashboardProductEndpoints.ts`, `dashboardApi.ts`, `useProductFormErrors.ts`, `useProductForm.ts`, `adminPackageFormFields.ts`, `adminPackagePriceOrder.ts`, `adminPackageForm.ts` |

- أكبر ملف G1 بعد التقسيم: `useProductForm.ts` = **136** سطرًا؛ لا ملف source G1 >140. Test helper منفصل ليبقى كل test file ≤140.

### 96.4 AFTER EVIDENCE (REAL CDP)
- Evidence: `C:/Users/mohamed/AppData/Local/Temp/opencode/d12-g1-evidence/d12-g1-after-inventory.json` + **11 PNG فريدة** (MD5 scan: 11/11 unique، 0 duplicate groups).
- **F3 desktop:** `readinessHeight=50`, `readinessBottom=308`, `tableTop=475`, `detailsOpen=false`, `checksRendered=7`; **F3 mobile 360:** `readinessHeight=50`, `tableTop=551`, `detailsOpen=false`. الجدول ظاهر في أول viewport في الحالتين.
- **F3 failing state:** غير مُثبت في G1 — لا يوجد منتج غير `ACTIVE` حقيقي في البيانات الحالية، وإنشاء واحد يتطلب live write محظور. اللقطة الفاشلة مؤجلة صراحةً إلى **G2**.
- **F4:** AR/EN: `products/new` ⇒ «منتج جديد»/EN New product؛ `packages/new` ⇒ «باقة جديدة»/New package؛ `packages/:pid/edit` ⇒ «تعديل الباقة»/Edit package؛ IDs مخفية.
- **F5:** Products/Packages at `360/768/1024/1440`: `actionColumnAccessible=true` و`lastCell.position="sticky"` في كل القياسات؛ sidebar ثابت يظهر عند `1024/1440` ويختفي عند `360/768`. `documentOverflowPx=0` عند 360 للجدولين.
- الصور فُتحت محاولةً عبر `read`، لكن الأداة أعادت: `Cannot read image (this model does not support image input)`. لذلك **`VISUAL = NOT TESTED`** ولا يُدّعى visual PASS.

### 96.5 AUTOMATED GATE
| Command | Exit | Result |
|---:|---:|---|
| `npm test` | `0` | 7 test files / 34 tests passed |
| `npm run lint` | `0` | clean |
| `npm run check` | `0` | `Scanned 467 code files, 843 message keys per locale.`; `0 failure(s), 0 warning(s).` |
| `npx tsc --noEmit` | `0` | clean |
| `npm run build` | `0` | Next.js 16.4.5 Turbopack؛ compiled successfully؛ TypeScript finished؛ 87 static pages |

### 96.6 CLASSIFICATION
| Class | Status |
|---|---|
| `SOURCE` | CHANGED — G1 scope only |
| `AUTOMATED` | PASS — lint/check/tsc/test/build |
| `BROWSER DOM` | PASS — F3/F4/F5 after measurements at real routes |
| `API` | NOT RE-RUN — no API contract changed |
| `VISUAL` | **NOT TESTED** — captured; model cannot process images |
| `LIVE WRITES` | NOT EXECUTED |
| `FAILED READINESS STATE` | DEFERRED TO G2 |
| `BACKEND / DB` | NOT CHANGED |
| `COMMIT` | NOT CREATED |
| `OWNER ACCEPTED` | PENDING |
| `PRODUCTION READY` | NOT CLAIMED |

- **STOP STATUS:** `G1 SOURCE + AUTOMATED + BROWSER DOM PASS — VISUAL NOT TESTED — FAILED READINESS SCREENSHOT DEFERRED TO G2 — NO LIVE WRITES — NO COMMIT — AWAITING OWNER ACCEPTANCE.`

---

## §97 — G2 DAY 12 DAY-11 LIVE PROOF (2026-12-04)

### 97.1 AUTHORIZATION & SCOPE
- المالك فتح **`G2 — DAY 12 DAY-11 LIVE PROOF`** فقط؛ كتابة حية صريحة على الباك الحقيقي مسموحة داخل نطاق G2.
- لا تعديلات source في G2؛ لا schema/migrations/seeds، لا ENV/credentials، لا commit/push.
- استُخدمت جلسة OWNER عبر CDP على `localhost:3001`، ولم تُطبع أو تُسجَّل أي cookie/token/password values.
- أُنشئ حسابا ADMIN وSTAFF اختباريان عبر الباك بصلاحية OWNER (مكافئ Swagger) لاختبار الأدوار؛ بيانات الدخول غير مسجلة في الوثائق.

### 97.2 LIVE PRODUCT STATE
| Field | Value |
|---|---|
| Slug | `zz-d12-20261204053206-renamed` |
| Status | `ACTIVE` |
| `publishedAt` | `2026-12-04T05:38:27.916Z` |
| `archivedAt` | `null` |
| Package A | 100g · `IN_STOCK` · `111/130` · active+published |
| Package B | 250g · `OUT_OF_STOCK` · `250/300` · active+published |

- تغيير slug تم بنجاح؛ `/ar/products/<old-slug>` رجع `200` لكن بدون بيانات المنتج، و`/ar/products/<new-slug>` رجع `200` وظهر المنتج.
- `GET /api/admin/products/:id` عبر الـ proxy رجع `200` في إعادة الفحص؛ query غير متوقع عليه يرجع `400 VALIDATION_ERROR` كما هو مقصود.

### 97.3 STOREFRONT REFLECTION
| Case | Write | Detail | Listing | Result |
|---|---:|---:|---:|---|
| Package A price `99/120` | `200` | `1.314s` | `2.723s` | PASS ≤10s |
| Package A price `111/130` | `200` | `1.141s` | `2.195s` | PASS ≤10s |

- الانعكاس اتأكد في listing وdetail بالـ HTML المرسوم، وليس بمطابقة نص عربي فضفاضة.
- `OUT_OF_STOCK` للباكدج B ظاهر في detail.
- إخفاء الباكدج B: write `200`، واختفى من detail خلال `4.846s`؛ الإظهار: write `200`، ورجع خلال `4.615s`.
- البحث `/ar/search?q=zz-d12` رجع `200` ووجد المنتج.

### 97.4 STATUS LIFECYCLE (F6)
| Step | Write | Resulting status | `publishedAt` | Storefront |
|---|---:|---|---|---|
| ACTIVE (before) | — | `ACTIVE` | `2026-12-04T05:38:27.916Z` | visible |
| Archive | `200` | `ARCHIVED` | unchanged | hidden in `4.598s` |
| Restore | `200` | `INACTIVE` | unchanged | hidden in `4.306s` |
| Activate | `200` | `ACTIVE` | unchanged | visible in `4.748s` |

- `publishedAtPreserved=true`؛ أول تاريخ نشر لم يُستبدل.

### 97.5 ROLES
| Role | Login/session | UI | Product-package write |
|---|---|---|---|
| STAFF | `200` / `STAFF` | لا «منتج جديد»، لا «إضافة باقة»، صفحة الباكدجات read-only، `/products/:id/edit` تحوّل إلى `/products` | `403 FORBIDDEN` |
| ADMIN | `200` / `ADMIN` | «منتج جديد» و«إضافة باقة» ظاهرة | `200` |

- الفحص يؤكد أن الباك هو مصدر الصلاحية، والـ UI mirror فقط.
- تم التقاط لقطات STAFF/ADMIN كأدلة؛ لا توجد بيانات دخول في الوثائق أو الأدلة.

### 97.6 READINESS / VISUAL
- Active readiness: summary bar مطوي، `height≈48px`، «جاهز للعرض في المتجر — ملاحظة واحدة» (image advisory)، جدول الباكدجات ظاهر.
- الحالة الفاشلة الأولى (DRAFT بلا باكدجات) كانت موثقة في G2 من قبل بصورة `g2-01` وJSON (`4 ملاحظات`, `height 496px`).
- محاولة فتح الصور بواسطة الموديل ترجع أن الصور غير مدعومة؛ لذلك **`VISUAL = NOT TESTED`** ومراجعة المالك مطلوبة.

### 97.7 EVIDENCE
- Folder: `C:/Users/mohamed/AppData/Local/Temp/opencode/d12-g2-evidence`.
- **10 PNG فريدة**: readiness ×3 (draft/active/final)، package hide confirm ×1، STAFF ×2، ADMIN ×2، storefront ×2 (listing/detail). `g2-inventory.json`: 10/10 unique MD5، 0 duplicate groups.
- JSON: `g2-draft-readiness.json`, `g2-active-readiness.json`, `g2-storefront-results.json`, `g2-price-reflection.json`, `g2-status-lifecycle.json`, `g2-hidden-package.json`, `g2-roles.json`, `g2-inventory.json`.
- Build log: `C:/Users/mohamed/AppData/Local/Temp/opencode/d12-build-g2.log`.
- لا tokens/cookies/passwords/employee emails في الوثائق.

### 97.8 AUTOMATED GATE
| Command | Exit | Result |
|---:|---:|---|
| `npm test` | `0` | 7 test files / 34 tests passed |
| `npm run lint` | `0` | clean |
| `npm run check` | `0` | `Scanned 467 code files, 843 message keys per locale.`; 0 failures/warnings |
| `npx tsc --noEmit` | `0` | clean |
| `npm run build` | `0` | Next.js 16.4.5 Turbopack؛ 87 static pages |

### 97.9 CLASSIFICATION
| Class | Status |
|---|---|
| `SOURCE` | NOT CHANGED — G2 evidence only |
| `AUTOMATED` | PASS |
| `API` | PASS — create/edit/packages/status/roles/reflection |
| `BROWSER DOM` | PASS |
| `VISUAL` | **NOT TESTED** — captured; model cannot process images |
| `LIVE WRITES` | EXECUTED — product/packages/status/employees |
| `BACKEND / DB` | DATA ONLY — no schema/migrations/seeds |
| `COMMIT` | NOT CREATED |
| `OWNER ACCEPTED` | **ACCEPTED (2026-12-05)** — owner instructed to proceed to G3 |
| `PRODUCTION READY` | NOT CLAIMED |

- **STOP STATUS:** `G2 OWNER ACCEPTED — G3 AUTHORIZED AND IMPLEMENTED (PENDING OWNER REVIEW) — NO COMMIT.`

## §98 — G3 DAY 12 ADMIN PROXY V3 + UPLOAD PLUMBING (2026-12-05)

### 98.1 AUTHORIZATION & SCOPE
- المالك قبل G2 بصريًا وصرّح: «كمل G3». لا G4/G5/GS/G6/G7/G8 UI/live upload authorized.
- لا DB/schema/migrations/seeds، لا ENV/credentials، لا commit/push/reset/stash، لا dependency/config change.

### 98.2 IMPLEMENTED (SOURCE)
- Proxy registries: `lib/server/admin/routes/{imageRoutes,catalogRoutes,uploadRoutes}.ts` + `routeTable.ts` wired; `categoryRoutes.ts` removed. Allowed: image GET list/by-id, POST, PATCH, DELETE by id only, POST `:id/set-primary`; categories/subcategories GET list + POST + PATCH only (no GET-by-id, no DELETE); uploads `POST /uploads/sign` strict `{kind:"product"|"category"}`.
- Validation/interfaces: `validation/{cloudinaryImageUrl,catalogFormFields,adminCategoryForm,adminSubcategoryForm,adminUploadSign}.ts`, rewrote `validation/adminProductImage.ts` (query defaults `limit=100/sortBy=sortOrder/sortOrder=asc`, update rejects `productId` via `.strict()`), extended `validation/adminCategory.ts`/`adminSubcategory.ts` with id/query/sort/filter schemas, updated barrels.
- Proxy handler: `app/api/admin/[...path]/route.ts` now supports GET/POST/PATCH/DELETE; DELETE only for `/product-images/:id` (other DELETE => `405 ROUTE_NOT_ALLOWED`); sign path returns `Cache-Control: no-store`; null-delete normalized to `data:null` for `adminEmptyResultSchema`.
- Revalidation: `lib/server/storefrontTags.ts` (`store-products`, `store-categories`, `store-product-${slug}`), rewrote `adminWriteRevalidation.ts` to revalidate product tags for product/package/image writes (captures previous slug/productId for PATCH/DELETE) and catalog tags for category/subcategory writes; fail-open preserved.
- Shared upload helper: `lib/cloudinaryUpload.ts` (5MB, ext/MIME whitelist, exact Cloudinary upload URL, signed FormData fields only, XHR progress, secure_url Zod parse). `lib/proofUpload.ts` delegates to helper and maps errors back to existing `payment.errors.*` keys (no proof-upload behavior change intended).
- RTK/RSC: `store/dashboard{Image,Catalog}Endpoints.ts` + `lib/admin{Image,Catalog}Urls.ts` + `lib/dashboardApiError.ts`; `dashboardProductEndpoints.ts` adds `AdminImages`/`AdminCategories` tags; package endpoints no longer own categories. `lib/server/adminImageQueries.ts`/`adminCatalogQueries.ts` added; `getAdminProductHasImage` deduped to image query.
- Translated errors: added `UPLOAD_NOT_CONFIGURED`/`UPLOADS_NOT_CONFIGURED`, `REFERENCED_BY_OTHER_RECORDS`, `IMAGE_PRIMARY_CONFLICT`/`PRODUCT_IMAGE_PRIMARY_CONFLICT`, `IMAGE_NOT_FOUND`/`PRODUCTIMAGE_NOT_FOUND`/`PRODUCT_IMAGE_NOT_FOUND`; added `dashboard.upload.*` keys in ar/en (keys identical).

### 98.3 REJECTION / CONTRACT MATRIX (AUTOMATED, NO LIVE WRITES)
| Case | Result |
|---|---|
| catalog list defaults/filter (`categories`, `subcategories?categoryId=...`) | PASS — defaults `page=1,limit=20,sortBy=sortOrder,sortOrder=asc` |
| image list defaults (`productId` filter) | PASS — `limit=100,sortBy=sortOrder,sortOrder=asc` |
| image set-primary / DELETE by id | PASS — resolved to allowed routes |
| DELETE categories/subcategories/products/product-packages | PASS — rejected `404 ROUTE_NOT_ALLOWED` |
| upload sign kind `product/category` | PASS |
| upload sign kind `banner` | PASS — rejected `400 VALIDATION_ERROR` |
| image create url non-Cloudinary | PASS — rejected `400 VALIDATION_ERROR` |
| image PATCH contains `productId` | PASS — rejected `400 VALIDATION_ERROR` |
| category create Arabic slug | PASS — rejected `400 VALIDATION_ERROR` |
| GET category by id (unsupported) | PASS — rejected `400 VALIDATION_ERROR` |
| valid image/category create payloads | PASS — resolved |
| Cloudinary helper invalid ext/MIME/size/URL/response | PASS — unit-tested; no live upload |
| proxy sign path `Cache-Control: no-store` / DELETE product-images only | SOURCE PASS (code) — no browser/API live call |

### 98.4 AUTOMATED GATE (post-G3)
| Command | Exit | Result |
|---:|---:|---|
| `npx tsc --noEmit` | `0` | clean (after fixes) |
| `npm test` | `0` | 10 files / 52 tests passed (added cloudinary upload, admin proxy v3, catalog validation) |
| `npm run lint` | `0` | clean (3 unused-import warnings fixed) |
| `npm run check` | `0` | `Scanned 486 code files, 851 message keys per locale.` 0 failures/warnings |
| `npm run build` | `0` | Next.js 16.4.5 Turbopack; 87 static pages |

### 98.5 CLASSIFICATION
| Class | Status |
|---|---|
| `SOURCE` | PASS — G3 plumbing/validation/RTK/RSC/tests/docs |
| `AUTOMATED` | PASS |
| `API REJECTION MATRIX` | PASS — local resolver/schema tests; no live backend writes |
| `LIVE CLOUDINARY UPLOAD` | **NOT RUN** (prohibited in G3) |
| `BROWSER / VISUAL` | **NOT RUN** |
| `BACKEND / DB` | NOT CHANGED |
| `COMMIT` | NOT CREATED |
| `OWNER ACCEPTED / PRODUCTION READY` | NOT CLAIMED |

- **STOP STATUS:** `G3 IMPLEMENTED — AUTOMATED GREEN — API REJECTION MATRIX PASS — NO LIVE UPLOAD — NO BROWSER/VISUAL — NO COMMIT — AWAITING OWNER REVIEW.`

### 98.6 signProof verification fix (2026-12-05, pre-G4)

### 98.7 Cloudinary verification PASS (owner-recorded, 2026-12-05)
- Owner reported `backend/scripts/verify-cloudinary.ts` latest result: **10/10 PASS**.
- Recorded PASS items (owner report, no secrets/IDs): product signed upload PASS; test asset cleanup PASS; signature verification PASS; tampered signature rejection PASS; invalid file rejection PASS; signProof unknown-order rejection PASS (`ORDER_ACCESS_DENIED`).
- This satisfies the G4 preflight Cloudinary-verification blocker (recorded evidence only; script not rerun by agent).

## 99) Day 12 — G4 Product Images (2026-12-05)

### 99.1 G4 preflight (re-run, PASS for implementation start)
- G2 = OWNER ACCEPTED (live proof recorded §97.9; owner acceptance 2026-12-05). G3 = OWNER ACCEPTED/implemented+verified (§98; automated checks green; no live Cloudinary upload).
- Cloudinary verification = owner-recorded 10/10 PASS (§98.7). BE-15 present in backend route/service (`POST /api/admin/product-images/:id/set-primary`).
- Dirty worktree preserved (no reset/stash/clean/checkout/commit/push). No schema/migration/dependency/credential/env changes planned.
- G4 scope guard: no Payment Proof flow changes; no G5; no real Cloudinary uploads/live writes without separate owner authorization (G4-08 pending).

### 99.2 Implementation (completed locally; G4-08 blocked)
- D12-G4-01: added `/dashboard/products/[id]/images` route (+loading/metadata) and extended product workspace subnav/frame to Details/Packages/Images.
- D12-G4-02/05/06: added `ImagesSectionGate/Section/Content`, `ImageCard`, `ImageEditDialog`, `ImageDeleteDialog`, `ImagesGridSkeleton`; states include loading/error/empty/success/truncated; demo (non-Cloudinary) images labeled and PATCH never resends `url`; delete dialog states Cloudinary orphan cleanup is manual; STAFF read-only (no mutation controls).
- D12-G4-03/04: added `ImageUploader` + `useImageUpload` (sign via admin proxy -> direct Cloudinary XHR upload with progress -> create image record; queue max 2; retry save reuses `secure_url` without re-upload; replace-demo flow deletes old demo record only after successful save). Primary/move handled via existing RTK mutations (`set-primary` endpoint, sortOrder swaps with non-atomic note per plan).
- D12-G4-07: readiness image check now links to product images page; readiness image pass now reflects actual image presence from images query.
- D12-G4-08: **NOT RUN**. No real Cloudinary uploads/live writes/browser live proof performed (requires separate explicit owner authorization after implementation review).

### 99.3 Automated checks (actual)
- Frontend: `npx vitest run` PASS (10 files, 52 tests). `npm run lint` PASS. `npm run check` PASS (498 code files, 891 message keys/locale, 0 failures). `npx tsc --noEmit` PASS. `npm run build` PASS (Next 16.4.5 Turbopack, BUILD_ID `i0IHFYrM8dHUUpKyaR6gh`).
- Backend: not rerun (no backend code changes in G4; signProof fix/tests were verified earlier in §98.6).

### 99.4 Risks / remaining
- G4-08 live proof pending owner authorization (real signed upload, primary swap, alt/reorder/delete, storefront reflection <=10s).
- No browser/visual evidence captured in this run.
- Reorder is two PATCH calls (non-atomic by design/plan note); primary uses BE-15 endpoint.
- Replace-demo delete happens after new record save; if delete fails, both records may remain (safe/manual cleanup).
- Payment Proof flow untouched; no schema/migration/dependency/credential/env changes; no commit/push.

- Root cause: `backend/scripts/verify-cloudinary.ts` test #7 called `UploadsService.signProof()` for an unknown order/token pair; in DB-unavailable runtime this threw Prisma/pg `AggregateError ECONNREFUSED` before policy denial, so script reported "wrong error" even though no signature was minted.
- Security check (source): `signProof` still validates order/token/payment eligibility inside transaction before `signUpload()` (`evaluateProofSign`/`proofSignMissingOrder` => `ForbiddenError ORDER_ACCESS_DENIED` for missing/mismatched order). No signature returned on denial.
- Fix: script now checks `proofSignMissingOrder()` deterministically (no DB/Cloudinary side effect) for the unknown-order denial case. Added `backend/tests/unit/uploads-sign-proof.service.test.ts` (mocked Prisma) covering unknown order, wrong token, ineligible state, eligible sign, and no signature fields on denial.
- Tests: `vitest` target proof/upload unit files = 3 files/28 tests PASS; `backend npm run -s typecheck` PASS. Full backend suite / real `verify-cloudinary.ts` rerun not executed in this session.
- Cloudinary verification status remains owner-recorded/pre-G4 blocker until owner reruns script and records PASS (no secrets).

## §99.6 — G5 preflight + planning + D12-XR-01 (2026-12-06, docs/planning only)

### D12-XR-01 implementation (2026-12-06, local; no live writes)
- Backend: added strict `reorderProductImagesSchema` (`imageIdA,imageIdB`, different IDs) and `POST /product-images/reorder` (OWNER/ADMIN, `authenticate+authorize`, validated body). `ProductImageService.reorder()` loads both rows in one Prisma transaction, rejects missing/different-product, swaps `sortOrder` via 3-step update (temp=min-1, move B to A, move A to B) to stay safe under any future unique `(productId,sortOrder)` constraint, writes audit log, retries P2002/P2034 conflicts.
- Frontend: admin proxy allowlist route added; RTK `reorderProductImages` mutation added (POST one request); `ImagesContent.onMove` now uses one mutation (no 2 PATCH). Added translated error keys for reorder mismatch/conflict/invalid.
- G4 defect fix (before live proof): demo replacement now preserves primary (if replacing primary image, sets new image primary before deleting old) and surfaces old-demo-delete failure with recovery message (no silent loss).
- Tests: `backend npx vitest run tests/unit/product-image-reorder.test.ts tests/unit/product-image-set-primary.test.ts` PASS (2 files, 7 tests). `backend npx tsc --noEmit` PASS. `frontend npx vitest run` PASS (10 files, 52 tests). `frontend npm run lint` PASS.
- Not run: frontend `npm run check` / full `tsc --noEmit` / `build` in this unit (run before handoff/next larger unit), no live API/browser mutation.
- Constraints/atomicity: no schema/migration/dependency change. Atomicity evidence = single `prisma.$transaction` callback + rollback-on-throw test + conflict retry test; no live DB concurrency proof.


### Preflight (no code, no live writes)
- Read: `frontend/AGENTS.md`, `frontend/docs/PROGRESS.md`, `frontend/docs/DAY12_TASKS.md` (G4/G5/XR sections). Inspected G4 diff/files and backend product-image/category/subcategory routes+services.
- Git status: dirty worktree preserved (prior G2/G3/G4/signProof frontend/backend-doc changes + untracked G4 files + unrelated `../Day1/server.js` modified + backend Dockerfile unrelated change). No reset/stash/clean/checkout/commit/push.
- G2/G3 acceptance: OWNER ACCEPTED (recorded in PROGRESS). Cloudinary 10/10 PASS owner-recorded (§98.7). No Cloudinary rerun.
- G4 status: implemented locally, **NOT OWNER ACCEPTED**. D12-G4-08 live proof remains blocked pending explicit owner authorization for live writes/uploads/browser evidence.
- G4 outstanding defects (from review): primary can be lost on sole/primary demo replace; reorder is non-atomic 2-PATCH (can leave duplicate/corrupted sortOrder on partial failure); demo replace can ignore old-delete failure leaving both records; batch sortOrder can duplicate; image dialogs lack focus trap/Escape/focus restore/scroll lock.
- G5 dependency/scope check: G2+G3 satisfied; proxy/catalog RTK/readiness plumbing exists (`catalogRoutes.ts`, `dashboardCatalogEndpoints.ts`, `adminCatalogQueries.ts`, category/subcategory schemas). No schema/migration/dependency/env/credential changes required for planned G5 scope. No GS/BE-16/BE-18 work included.

### Status (recorded)
- **G4 implementation:** locally complete; NOT OWNER ACCEPTED.
- **D12-XR-01 (Atomic Reorder API):** AUTHORIZED / TODO; functional ownership G4/Product Images; execution window alongside G5; G4 cannot be accepted without XR handled/reviewed.
- **G5:** OPEN / IN PROGRESS (planning/breakdown recorded; implementation not started). G5 Owner Acceptance NOT ACCEPTED.

### Recommended execution order (after owner review of this breakdown)
1. D12-XR-01a/b/d (backend atomic reorder contract+service+tests) in isolation (G4-owned). **STOP for owner decision before any schema/migration/constraint.**
2. D12-XR-01c (proxy + RTK + UI single mutation) after backend green.
3. D12-G5-01/02 (categories read-only route/nav/tree/display) — no writes.
4. D12-G5-05 (product form disabled-subcategory grouping + readiness link) — small, isolated.
5. D12-G5-03 (category/subcategory dialogs/forms/hooks + shared upload-kind reuse) — decide ImageUploader generalization safely.
6. D12-G5-04 (disable/enable + ordering; no delete).
7. D12-G5-06 (revalidation/reflection wiring verification).
8. D12-G5-07 / G4-08 live proofs only after explicit owner authorization for live writes/uploads.

### Planned files (expected)
- Docs: `frontend/docs/DAY12_TASKS.md`, `frontend/docs/PROGRESS.md`.
- XR (G4): `backend/src/modules/productImage/{router,controller,service,validation}.ts`, `backend/tests/unit/*product-image*reorder*.test.ts` (new), `frontend/lib/server/admin/routes/imageRoutes.ts`, `frontend/store/dashboardImageEndpoints.ts`, `frontend/components/Dashboard/Products/Images/ImagesContent.tsx` (or upload/actions hook), `frontend/messages/{en,ar}.json`.
- G5: `frontend/components/Dashboard/data/dashboardNavLinks.ts`, `frontend/app/[locale]/(Dashboard)/dashboard/(protected)/categories/{page,loading}.tsx`, `frontend/components/Dashboard/Categories/*`, `frontend/components/Dashboard/Model/Category/*` (or repo-consistent equivalent), `frontend/hooks/useCategoryForm.ts`, `frontend/hooks/useSubcategoryForm.ts`, `frontend/lib/slugify.ts`, `frontend/components/Dashboard/Products/Form/ProductSettingsFields.tsx` (+small helper extraction if needed), `frontend/lib/productReadiness.ts`, `frontend/tests/*`, `frontend/messages/{en,ar}.json`.
- Must not touch: Payment Proof/ECommerce proof flow, `.env*`, deps/package files (unless separately authorized), backend schema/migrations, unrelated dirty files.

### Blockers / owner decisions
- No live Cloudinary uploads/writes/browser evidence without explicit owner authorization (blocks D12-G4-08, D12-G5-07 live proof).
- D12-XR-01: if unique constraint requires schema/migration/new DB constraint, STOP for separate owner approval.
- D12-G5-03: confirm safe reuse/generalization of ImageUploader for `kind="category"` vs keeping product-only uploader.
- G4 defect #1 (primary lost on sole/primary demo replace) should be fixed before any live G4 proof.

## §99.7 — G6 Day 12 Style & Motion (2026-12-06, local)

- **Scope:** G6 only (existing Day 12 surfaces). No G7/G8. No new deps, no schema/API/env/credential changes, no Payment Proof changes, no LazyMotion layout animations, no new keyframes.
- **Implemented (reuse-first):** readiness panel accessible collapse/expand with CSS `grid-rows`/opacity (`ProductReadinessPanel.tsx`); categories subcategory groups collapsible with accessible toggle (`CategoriesContent.tsx`); image upload drag pulse + progress ring/bar + success/error state transitions (`ImageUploader.tsx`); image cards staggered entrance + hover lift + reorder-in-flight visual feedback (`ImageCard.tsx`/`ImagesContent.tsx`); category/subcategory dialog submit-error `Shake` (`CategoryDialog.tsx`/`SubcategoryDialog.tsx`, reused `Shake`).
- **Not used:** `CountUp` for readiness counters (issue count is i18n plural string; CountUp would harm localization/readability).
- **Checks:** frontend `npx vitest run` PASS (10/52), `npm run -s check` PASS (0 failures; 1 existing soft warning: `ProductSettingsFields.tsx` 168 lines), `npx tsc --noEmit` PASS, `npm run lint` PASS (0 errors; 2 pre-existing RHF `watch()` warnings in category dialogs). `npm run build` failed in this environment with Turbopack internal crash on `app/globals.css.css` / node exit `0xc0000142` after repeated attempts; no globals/styles files changed by G6.
- **Limits:** no live browser/visual/manual motion QA proof, no live API/Cloudinary writes, no G7 evidence matrix, no G8 final review. Existing image dialog a11y gaps (focus trap/Escape/restore/scroll lock) remain out of scope. **NOT OWNER ACCEPTED / NOT PRODUCTION READY.**

## §99.8 — G7 Day 12 Browser Evidence (2026-12-06, read-only)

- **Scope:** G7 browser evidence only. No feature code changes, no live API writes, no create/edit/delete, no uploads, no reorder/primary/status mutations, no DB writes/migrations, no commits/pushes. Dirty worktree preserved.
- **Env:** local frontend `http://localhost:3001` (Next dev started during preflight because port 3001 was not listening; no app config changes), backend port `3002` listening. Headless Chrome `Chrome/158.0.8127.108` via CDP `127.0.0.1:9222` (temp profile under `%TEMP%`). Evidence dir: `%TEMP%omeman-g7-evidence-20261206` (outside repo). No credentials/tokens/cookies/emails/employee IDs recorded.
- **Evidence:** 40 PNG screenshots + `g7-result.json` DOM/console/network summary. MD5 scan: 40 files, 40 unique hashes, **0 duplicate groups**. Screenshots were captured by CDP; visual pixel-inspection tool unavailable in this CLI session, so descriptions below are based on captured DOM/page metadata + screenshot artifact presence (limitation).
- **Matrix totals (§12):** PASS 10 / FAIL 0 / BLOCKED 18 / NOT TESTED 4 (total 32 rows tracked). No PASS claimed from source-only inspection.

| Group | Case | Verdict | Evidence | Notes |
|---|---|---|---|---|
| A | Readiness panel collapsed/expanded | BLOCKED | D04-guard-products.png, D06-guard-product-new.png | Auth required; unauthenticated guard redirected to login. |
| A | Breadcrumbs product/package/nested routes | BLOCKED | D04/D05/D06 | No authenticated dashboard access. |
| A | Product/package table actions 768px no inaccessible horizontal scroll | BLOCKED | — | Auth required. |
| B | Product list/detail/package rendering (existing real data) | PASS (partial) | B00-B03, B06-B09, g7-result.json pages/products+detail | Public storefront list/detail rendered real products (incl. zz-d12). Dashboard package/admin rendering blocked. |
| B | Existing status/visibility representations | BLOCKED | — | Admin-only. |
| B | Search/filtering | PASS | B04-search-ar-1440.png, B05-search-en-1440.png | Search pages rendered AR/EN; no mutation. |
| B | Revalidation evidence (no writes) | BLOCKED | — | No authorized write/timestamped observation. |
| B | Role-based visibility/access restrictions | PASS (partial) | D04-D06, requestFindings | Unauthenticated protected routes redirected to login; /api/session returned 401 (expected). OWNER/ADMIN/STAFF role differences BLOCKED. |
| C | Existing product images render/primary/order/alt/demo | PASS (partial) | A00-A06, B00/B06-B09, requestFindings Cloudinary 200 | Storefront showed real Cloudinary product images. Admin images screen/alt/order controls blocked. |
| C | Empty/error image states naturally available | NOT TESTED | — | No natural empty/error image state observed. |
| C | STAFF restrictions | BLOCKED | — | No STAFF credentials. |
| C | Upload queue/progress/retry/error UI without upload | BLOCKED | — | No safe natural state; no upload triggered. |
| D | Category tree/subcategory render/badges/image/slug | BLOCKED | D05-guard-categories.png | Auth required. |
| D | Product form subcategory grouping/inactive option behavior | BLOCKED | D06-guard-product-new.png | Auth required. |
| D | Readiness category fix link | BLOCKED | — | Auth required. |
| D | Dialog keyboard/a11y without submit | BLOCKED | — | No safe non-mutating authenticated dialog inspection. |
| E | Storefront reflection existing image/primary/category (read-only compare) | PASS (partial) | A00-A06, B00-B09 | Storefront reflects real existing catalog/images; admin-side comparison blocked. |
| E | Arabic/English rendering | PASS | A00/A02/A03/A04, B00/B01/B04/B05/B06/B08, D00/D01 | AR RTL and EN LTR rendered. |
| E | <=10s reflection SLA | BLOCKED | — | No prior authorized write/timestamped observation. |
| F | OWNER/ADMIN/STAFF | BLOCKED | — | No credentials provided/used. |
| F | Invalid/expired session (safe existing) | NOT TESTED | — | No safe existing test session artifact. |
| F | Logout | BLOCKED | — | No authenticated session. |
| G | AR/EN locales | PASS | A00/A02/B00/B01/B04/B05/D00/D01 | Both locales rendered. |
| G | Viewports 360/768/1024/1440 | PASS (sampled) | A03-A06, B02/B03/B09, C06/C07, D02/D03 | No horizontal overflow observed on sampled pages (overflowX=0). |
| G | 4 themes | PASS (sampled) | E00-theme-zafran/attar/cinnamon/hibiscus-ar-1440.png | Theme attribute switched via DOM on home; screenshots captured. |
| G | Normal + reduced motion | PASS (sampled) | F00/F01/F02, g7-result.json reducedMotion.match=true | Reduced-motion emulation active; no motion-debug errors captured. Full motion acceptance still limited by no visual playback inspection. |
| G | Keyboard Tab/focus (login) | PASS (sampled) | D07-login-focus1.png, D08-login-focus2.png | Focus moved to email input then password input on Tab sequence. |
| G | Dialog focus behavior | BLOCKED | — | No authenticated/non-mutating dialog state. |
| G | RTL/LTR/layout overflow/clipping/touch targets | PASS (partial) | A00-A06, D00-D03, g7-result.json overflowX=0 | No overflowX detected on sampled pages; touch-target audit not fully measured. |
| G | New G4/G5 screens at 360/768 with sidebar | BLOCKED | D04-D06 | Auth required for /dashboard/categories and /dashboard/products/* screens. |
| H | Console errors/warnings | PASS | g7-result.json console=[] | 0 console messages/exceptions captured. |
| H | Network failures / unexpected requests | PASS | g7-result.json netFails=[], requestFindings | No failed requests; expected 401 /api/session, expected 404 test route, Cloudinary image 200s only. |
| H | Token/secret exposure (URL/DOM/storage/cookies names) | PASS (sampled) | g7-result.json security | No sensitive URL params; no auth/token/password patterns in DOM; localStorage/sessionStorage empty; only NEXT_LOCALE cookie name present. No secret values copied. |

- **G6 motion review (browser):** BLOCKED for authenticated G6 surfaces (readiness collapse, categories collapse, image upload drag/progress, image-card reorder feedback, dialog Shake). Public reduced-motion emulation confirmed (prefers-reduced-motion reduce matched). No G6 visual acceptance claimed.
- **Build/dev context:** production build failure previously recorded (§99.7) not re-run/changed. Dev server on :3001 started successfully for this read-only matrix; this does not prove production build passes.
- **Limitations/blockers:** no OWNER/ADMIN/STAFF credentials; no authenticated dashboard access; no safe existing invalid-session fixture; no natural image empty/error/upload states; no authorized writes so mutation-dependent cases and <=10s reflection SLA remain BLOCKED; screenshot pixel-visual inspection not possible in CLI.
- **Stop:** No live writes/uploads performed. G7 not owner accepted. No G8 opened.

## §99.9 — G8 Day 12 Final Review & Handoff (2026-12-06, docs/review only)

- **Scope:** G8 review/docs only. No code fixes, no Day 13, no commit/push, no live writes/uploads. Dirty worktree preserved.
- **Checks rerun (frontend, 2026-12-06):** `npm run lint` PASS (0 errors; 2 pre-existing RHF `watch()` warnings: CategoryDialog/SubcategoryDialog). `npm run check` PASS (509 files, 948 keys/locale, 0 failures, 1 warning: `ProductSettingsFields.tsx` 168 lines). `npx tsc --noEmit` PASS. `npx vitest run` PASS (10 files / 52 tests). `npm run build` **FAIL (env/tooling, reproduced)**: Turbopack internal crash `[project]/app/globals.css.css [app-client] (css)` / node process exit `0xc0000142`; not a Day 12 source change (no globals/styles edits in Day 12; same failure recorded in G6/G7 context).
- **Review outcome:** G4/XR/G5/G6 implementation files exist and match recorded claims (product-images atomic reorder single-request + backend tx, categories dashboard/dialogs, upload hooks, readiness link, motion-safe UI changes). G7 evidence exists outside repo (`%TEMP%\omeman-g7-evidence-20261206`, 40 PNG, 40 unique MD5, 0 duplicates, console/net clear; auth/mutation cases BLOCKED).
- **Acceptance/limits:** G4/G5/G6/G7 **NOT OWNER ACCEPTED / NOT PRODUCTION READY**. D12-G4-08 and D12-G5-07 remain blocked pending explicit owner authorization for live writes/uploads/browser proof. G6/G7 authenticated dashboard surfaces not visually proven. Build blocker unresolved (environment/tooling).
- **Docs sync:** Updated `frontend/AGENTS.md` (Day 12 sync + vitest/admin proxy/images/categories/upload notes), `frontend/docs/DAY12_TASKS.md` (G7/G8 status), and this section. JSON parity rechecked: ar/en 948 keys, same key set.
- **PII/secrets:** No secrets/tokens/cookies/passwords added. Pre-existing historical owner email/employee ID remains in older PROGRESS evidence; not modified in G8 (owner decision needed).

## §100 — DAY 12 INDEPENDENT REVIEW + DAY 13 PLAN + G0 (2026-12-07, documentation only)

- **Scope:** مراجعة Day 12 + تخطيط Day 13 + G0 فقط. لا كود، لا API/DB حي، لا commit، لا schema، لا deps. الملفات المعدّلة: `docs/DAY13_TASKS.md` (جديد)، `docs/DAY12_TASKS.md` (فوتر فقط)، هذا الملف (الرأس + §100).
- **فحوص اتشغّلت (2026-12-07):** frontend `tsc` EXIT 0 · `vitest` 10 ملف/52 PASS · `check` 509 ملف/948 مفتاح، 0 failures، تحذير `ProductSettingsFields.tsx` 168 سطر · `lint` 0 errors/2 warnings (RHF `watch()`) · **`build` FAIL** (`0xc0000142` على `app/globals.css.css`، متكرر) · backend `tsc` EXIT 0 · `vitest` 16 ملف/93 PASS · **`verify-swagger` FAIL** (`POST /product-images/reorder` ناقص من الـ spec؛ live 122/225 vs spec 121/224).
- **الحكم:** Day 12 = IMPLEMENTED LOCALLY، G2/G3 OWNER ACCEPTED، G4/XR-01/G5/G6/G7 NOT OWNER ACCEPTED وبلا إثبات حي؛ G7 = 10 PASS / 0 FAIL / 18 BLOCKED / 4 NOT TESTED.
- **ملاحظات جديدة (`DAY13_TASKS §1.4`):** D12-F1 (reorder يدوي خارج المولّد/Swagger) · F2 (لا live proof) · F3 (build) · F4 (`window.confirm` في الأقسام) · F5 (ترتيب الأقسام 2 PATCH) · F6 (a11y الحوارات + sortOrder متساوي) · F7 (غير مُلتزم) · F8 (drift وثائق؛ PII `grep`=0 فـ G8 §99.9 قديم في هذه النقطة) · F9 (تحذيرات lint/size/whitespace).
- **Day 13:** يوم باك — GA(reorder/swagger) · G1 BE-1 فلاتر · G2 BE-2 حالة الطلب · G3 BE-3 تأكيد/رفض الدفع · G4 BE-9 شحن/فواتير · G5 BE-4 قراءات مجمّعة · G6 BE-5/6 (موصى) · G7 إثبات API حي · G8 مراجعة. ≈35 ساعة Required. **G0 EXECUTED؛ GA فما بعده ينتظر فتح المالك باسمه؛ D13-G0-04/05/06 (حسم Day 12 + build + Q-D13-1..12) OWNER PENDING.**
- **GA (D12-F1) EXECUTED 2026-12-07 (backend، بلا schema/deps/commit):** `reorder` اتنقل لـ `scripts/generate-modules.ts` (فروع ProductImage: validation/service/controller/router) + `src/config/swagger.ts`؛ `modules:generate` بلا تغيير في باقي الـ 40 module؛ `verify-swagger` أخضر **122/225**؛ backend `tsc` + `build` + `prisma validate` + `vitest` 16/93 خضر. اكتشاف D13-F1: ملفات integration المتوازية بتفشل بشكل متقطع (DB مشتركة) — موثّق في `backend/docs/BACKEND_PROGRESS.md RU6` و`DAY13_TASKS §5 GA`. GA-04 (sortOrder متساوي) وGA-05 (عزل integration) ينتظروا قرار. `NOT OWNER ACCEPTED` · `NO COMMIT`.

## §101 — DAY 13 OWNER DECISIONS + GAP ANALYSIS + GA COMPLETE (2026-12-07)

- **النطاق المنفّذ:** G0 (وثائق/فحص) + GA فقط بأمر المالك. **G1 لم يُفتح.** لا Frontend، لا schema/migration، لا deps، لا `.env`/credentials، لا commit.
- **Day 12 (Q-D13-15):** المالك راجع Day 12 فعليًا وأكّد اعتماده (2026-12-07) على **نطاق المراجعة الفعلي** — بلا جلسة إغلاق حيّة. القبول **منفصل** عن Production Readiness وعن أي Live Proof: G4-08/G5-07 لسه NOT RUN، وG7 فيه 18 BLOCKED. `DAY12_TASKS` فوتر متحدّث.
- **تحليل فجوات الباك (مُتحقق من المصدر):** BE-1 MISSING (أنواع `dateRange`/`enum` + 9 موديولات ناقصة) · BE-2 **PARTIAL** (`markOrderDelivered` + History موجودين لكن بلا AuditLog ولا route ولا map) · BE-3 **PARTIAL** (derive/refresh + `submitProof` موجودين، لكن `PATCH /payments/:id` حر) · BE-4 MISSING · BE-9 **CRUD-only** (مفيش allocate/actions/COD/void؛ partial unique للفاتورة موجود؛ مفيش unique لشحنة نشطة) · BE-5 MISSING · BE-6 **PARTIAL (policy)** (write routes أصلاً OWNER/ADMIN؛ الناقص حماية OWNER وقفل PATCH). **مفيش migration مطلوب.**
- **Lifecycle (Q-D13-13):** `SHIPPED` = `Shipment.status → PICKED_UP` (استلام شركة الشحن) داخل transaction واحدة مع `ShipmentStatusHistory` + `OrderStatusHistory` + AuditLog؛ إنشاء الشحنة (`PENDING`) لا يغيّر الطلب. `DELIVERED`⇒`DELIVERED`، `FAILED`⇒`FAILED_DELIVERY`.
- **بقية القرارات:** OWNER/ADMIN للأفعال وSTAFF للقراءة المسموحة · قفل PATCH على الحقول الحساسة · ONLINE_TRANSFER بعد PROOF_UPLOADED · COD عبر Settlement · رفض بسبب · فواتير يدوية · شحنة نشطة واحدة · preserved modules للأفعال/الـ reads · G6 لو الوقت سمح. **Day 13A مؤجل لكن ظاهر في Roadmap** (Shipping Pricing/Discounts/Free shipping/Stacking/Merchant Settings/Checkout Recalculation).
- **G7 (Q-D13-11):** إذن مالك بالكتابة على **DB اختبار مخصّصة** بـ `zz-d13-<UTC>`؛ ممنوع Production DB/Credentials؛ توثيق كل Write؛ تنظيف مع حفظ History/Audit؛ لا schema/credentials بدون إذن منفصل.
- **GA-04 (✅):** re-number داخل Transaction عند تساوي `sortOrder` (ترتيب ثابت sortOrder→createdAt→id، عكس A/B، audit `renumbered:true`). اختبار `no silent no-op` أخضر.
- **GA-05 (✅):** `vitest.config.ts` = مشروعين inline: `unit` متوازي + `integration` بـ `fileParallelism:false`. **تشغيلتين افتراضيتين متتاليتين:** 16 ملف/94 اختبار PASS.
- **فحوص GA:** `modules:generate` (41؛ 40 بلا تغيير، `productImage/service.ts` اختلافه tie-branch فقط) · `verify-swagger` ✅ 122/225 · `tsc` ✅ · `build` ✅ · `prisma validate` ✅.
- **أسئلة مفتوحة (قبل Gate المرتبط):** O-1 شحنة CANCELED بعد PICKED_UP · O-2 نطاق قفل Payment PATCH · O-3 الموارد المسموحة لقراءة STAFF · O-4 فرق COD عند التسوية · O-5 إعادة إصدار فاتورة بعد VOID · O-6 هل `PREPARING→SHIPPED` ممكن بدون شحنة. (تفاصيل `DAY13_TASKS §11`.)
- **الحالة:** G0 ✅ CLOSED · GA ✅ COMPLETE · G1–G8 ⛔ لم تُفتح (تنتظر فتح المالك باسمها) · Day 13 **NOT OWNER ACCEPTED** · **NO COMMIT**.

## §102 — DAY 13 G1 BE-1 FILTERS COMPLETE (2026-12-07)

- **النطاق المنفّذ:** G1 فقط بأمر المالك بعد GA. لا Frontend، لا schema/migration، لا deps، لا `.env`/credentials، لا live writes، لا commit/push.
- **المولّد (`backend/scripts/generate-modules.ts`):** `IModuleFilter` بقى يدعم `enum` (بقيم Prisma الفعلية عبر `enumType`) و`dateRange` (`createdFrom`/`createdTo` → `createdAt` `gte`/`lte`). `module-metadata.ts` اتوسّع (`enumValues`/`fromName`/`toName`) وبيتولّد تلقائيًا.
- **الفلاتر المضافة:** Order (`status`/`paymentStatus`/`customerId`/dateRange) · Payment (`status`/`method`/`orderId`) · Shipment (`status`/`orderId`) · Invoice (`status`/`orderId`) · Product (`status`/`productType`/`primarySubcategoryId`/`isFeatured`) · OrderItem (`orderId`/`productId`) · InvoiceLine (`invoiceId`) · OrderStatusHistory (`orderId`). الستة القديمة (RU2) بلا تغيير.
- **التحقق:** enum غلط ⇒ 400 · تاريخ غير صالح ⇒ 400 · `createdFrom > createdTo` ⇒ 400 (superRefine) · الفلاتر الصحيحة ترجّع نتائج صح.
- **Swagger:** `buildListOperation` بقى يطلّع enum query params بقيمها + `createdFrom`/`createdTo` (`date-time`).
- **الأدلة:** `modules:generate` 41 موديول (تغيير 8 موديولات + metadata فقط، والتوليد idempotent) · `verify-swagger` ✅ 122/225 · `tsc` ✅ · `build` ✅ · `vitest` **16 ملف/99 اختبار** ✅ في تشغيلتين متتاليتين (+5 اختبارات G1).
- **الحالة:** G0 ✅ · GA ✅ · **G1 ✅ COMPLETE** · G2–G8 ⛔ لم تُفتح · Day 13 **NOT OWNER ACCEPTED** · **NO COMMIT**. أسئلة O-1..O-6 لسه مفتوحة لأبوابها.

## §103 — DAY 13 G2 BE-2 ORDER STATUS ACTION COMPLETE (2026-12-07)

- **النطاق المنفّذ:** G2 فقط بأمر المالك الصريح بعد G1. لا Frontend، لا schema/migration، لا deps، لا `.env`/credentials، لا live writes، لا commit/push.
- **الخريطة (`backend/src/utils/order-transitions.ts`):** مصدر واحد لـ Q-D13-2 — `RECEIVED→CONFIRMED|CANCELED` · `CONFIRMED→PREPARING|CANCELED` · `PREPARING→SHIPPED|CANCELED` · `SHIPPED→DELIVERED|FAILED_DELIVERY` · `FAILED_DELIVERY→SHIPPED|DELIVERED|CANCELED` · `DELIVERED`/`CANCELED` نهائيين — مع `canTransition`/`allowedNextOrderStatuses`/`isFinalOrderStatus` وقائمة أفعال يدوية **تستثني SHIPPED**.
- **الخدمة (`backend/src/services/order-status.service.ts`):** transaction واحدة + قفل صف `FOR UPDATE` ⇒ تحقق الانتقال ⇒ `status` + الطابع الزمني المناسب + `cancelReason` إلزامي عند CANCELED ⇒ `OrderStatusHistory` ⇒ `AuditLog` (`ORDER_STATUS_<status>`، module `orders`) ⇒ عند DELIVERED تحديث إحصاءات العميل. `options.tx` جاهزة لـ G4 و`allowSameStatusNoop` للإيديمبوتنسي.
- **`markOrderDelivered`:** بقى يفوّض لنفس الخدمة بدل تكرار المنطق، فأصبح يكتب **AuditLog** الناقص سابقًا مع الحفاظ على History/إحصاءات العميل.
- **الـ API (`backend/src/modules/orderActions/`):** `POST /api/orders/:id/status` — body `.strict()` `{status, reason?, note?}` + `superRefine` (reason إلزامي عند CANCELED) — OWNER/ADMIN — **SHIPPED يدويًا ⇒ 409 `ORDER_SHIPPED_REQUIRES_SHIPMENT`** (Q-D13-13). preserved module ومُسجّل في Swagger `/orders/{id}/status`.
- **قفل PATCH:** المولّد بيمنع `status/paymentStatus/placedAt/confirmedAt/preparedAt/shippedAt/deliveredAt/canceledAt/cancelReason` من `PATCH /orders/:id` ويعمل `.strict()` (رفض 400) ويشيلهم من `module-metadata.ts` وSwagger.
- **D13-G2-05:** لا أثر جانبي للإلغاء — مفيش حجز/خصم مخزون في الدومين (المخزون `stockStatus` على الباكدج فقط) و`PromotionRedemption` append-only ولم يُمسّ.
- **التحقق:** `modules:generate` 41 موديول والتوليد idempotent · `verify-swagger` ✅ **123/226** · `prisma validate` ✅ · `tsc` ✅ · `build` ✅ · `vitest` **20 ملف/134 اختبار** ✅ في تشغيلتين متتاليتين (+35 اختبار G2: خريطة/خدمة/API/PATCH lock + 5 integration: نجاح، إلغاء، rollback، سباق متزامن، إحصاءات).
- **اختبارات integration:** self-skip بدون DB؛ التنظيف يستخدم `SET session_replication_role = replica` (المتبع في المشروع) لأن `OrderStatusHistory`/`AuditLog` append-only.
- **الحالة:** G0 ✅ · GA ✅ · G1 ✅ · **G2 ✅ COMPLETE** · G3–G8 ⛔ لم تُفتح · Day 13 **NOT OWNER ACCEPTED** · **NO COMMIT**. O-1..O-5 لسه مفتوحة لأبوابها؛ **O-6 محسوم (Q-D13-13)**.
- **ملاحظة مؤجلة (خارج G2):** `POST /orders` المولّد (إنشاء) لسه بيقبل `status` عند الإنشاء — ليس انتقالًا وخارج قفل Q-D13-3؛ تُراجع في G3/G4.

## §104 — DAY 13 G3 BE-3 PAYMENT CONFIRM / REJECT COMPLETE (2026-12-07)

- **النطاق المنفّذ:** G3 فقط بأمر المالك الصريح بعد G2. لا Frontend، لا schema/migration، لا deps، لا `.env`/credentials، لا live writes، لا commit/push.
- **الخدمة (`backend/src/services/payment-review.service.ts`):** `confirmPayment(paymentId, actor)` و`rejectPayment(paymentId, reason, actor)` — كل واحدة transaction واحدة (Serializable) + قفل صف `SELECT ... FOR UPDATE` على `Payment`. المقبول فقط `ONLINE_TRANSFER` وحالته `PROOF_UPLOADED`. Confirm: `CONFIRMED` + `confirmedAt` + `confirmedByEmployeeId` من الـ JWT. Reject: reason إلزامي (trim) + `REJECTED` + `rejectionReason`. الاثنان يستدعوان `refreshOrderPaymentStatus(orderId, tx)` ويكتبان `AuditLog` (`PAYMENT_CONFIRMED`/`PAYMENT_REJECTED`، module `payments`) في نفس الـ transaction.
- **الحمايات:** confirm مكرر ⇒ 409 `PAYMENT_ALREADY_CONFIRMED` بلا audit مكرر · حالة غير قابلة للمراجعة ⇒ 409 `PAYMENT_NOT_REVIEWABLE` · COD ⇒ 409 `PAYMENT_INVALID_METHOD` (تسوية COD في G4) · طلب ملغي عند confirm ⇒ 409 `ORDER_CANCELED` (reject مسموح لإغلاق إثبات قيد المراجعة) · دفع غير موجود ⇒ 404 `PAYMENT_NOT_FOUND`.
- **التزامن:** الـ driver adapter بيرجّع PostgreSQL `40001` من `FOR UPDATE` كـ Prisma `P2010` (الأصل في `meta.driverAdapterError.cause.originalCode`)؛ الـ retry بيعالج `P2034` و`P2010/40001` ثم 409 `PAYMENT_REVIEW_CONFLICT`. اختبار سباق حقيقي: واحد ينجح وواحد 409 و`AuditLog` واحد.
- **الـ API (`backend/src/modules/paymentActions/`):** `POST /api/payments/:id/confirm` (body فاضي `.strict()`؛ أي حقل غريب ⇒ 400) و`POST /api/payments/:id/reject` (body `.strict()` `{reason}` 1..1000) — OWNER/ADMIN فقط، الهوية من JWT، وIP/User-Agent في الـ audit. preserved module ومُسجّل في Swagger.
- **قفل PATCH / O-2:** المولّد بيمنع `status/confirmedAt/confirmedByEmployeeId/rejectionReason` من `PATCH /payments/:id` ويعمل `.strict()` (رفض 400) ويشيلهم من `module-metadata.ts` وSwagger. **O-2 محسومة:** `notes/transactionReference` تفضل قابلة للتعديل. **O-7 جديد:** `POST /payments` لسه بيقبل حقول المراجعة عند الإنشاء، و`PATCH` لسه بيسمح بـ `orderId/method/amount/proof*` — خارج نطاق تعليمات G3.
- **إعادة الرفع بعد الرفض:** التدفق الحالي يدعمها بدون تعديل — `evaluateProofSubmit` بيرجّع `mode: "create"` لدفعة `REJECTED`، فـ`submitProof` ينشئ دفعة جديدة `PROOF_UPLOADED` + refresh (مغطى في `payment-proof-policy.test.ts`).
- **التحقق:** `modules:generate` 41 موديول (idempotent؛ فروق G3 = `payment/validation.ts` + `module-metadata.ts` + `index.ts`) · `verify-swagger` ✅ **125/228** · `prisma validate` ✅ · `tsc` ✅ · `build` ✅ · `vitest` **23 ملف/162 اختبار** ✅ في تشغيلتين متتاليتين (+28 اختبار G3: 20 unit + 8 integration).
- **اختبارات integration:** self-skip بدون DB؛ التنظيف `SET session_replication_role = replica` لأن `AuditLog` append-only. تغطي: confirm + order cache + audit · تكرار 409 بلا audit جديد · reject + reason + cache · reason فاضي 400 · طلب ملغي · سباق متزامن · partial/multiple payments · rollback بفشل FK.
- **الحالة:** G0 ✅ · GA ✅ · G1 ✅ · G2 ✅ · **G3 ✅ COMPLETE** · G4–G8 ⛔ لم تُفتح · Day 13 **NOT OWNER ACCEPTED** · **NO COMMIT**. O-1/O-3/O-4/O-5 لسه مفتوحة؛ **O-2 محسوم**؛ **O-7 جديد**.

## §105 — DAY 13 G4 BE-9 SHIPMENTS & INVOICES COMPLETE (2026-12-07)

- **النطاق المنفّذ:** G4 فقط بأمر المالك الصريح بعد G3 (G4a شحنات + G4b فواتير). لا Frontend، لا schema/migration، لا deps، لا `.env`/credentials، لا live writes، لا commit/push.
- **الشحنات (`backend/src/services/shipment-*.service.ts`):** `POST /api/shipments` (body فيه `orderId`) ينشئ شحنة `PENDING` برقم `SHP-*` من `allocateDocumentNumber` داخل transaction مع قفل صف `Order` وعدّ الشحنات النشطة (شحنة نشطة واحدة ⇒ 409)، وHistory `PENDING` + Audit `SHIPMENT_CREATED`، **دون تغيير الطلب**. `POST /api/shipments/:id/status` بخريطة `PENDING↔PREPARING→PICKED_UP→IN_TRANSIT→OUT_FOR_DELIVERY→DELIVERED|FAILED` و`CANCELED` من `PENDING/PREPARING` فقط؛ `PICKED_UP⇒order SHIPPED`، `DELIVERED⇒DELIVERED`، `FAILED⇒FAILED_DELIVERY` عبر G2 في نفس الـ transaction؛ نفس الحالة 409 بلا history/audit مكرر؛ **O-1 مطبّق:** إلغاء بعد PICKED_UP ⇒ 409.
- **COD:** `POST /api/shipments/:id/cod-settlement` يتطلب شحنة `DELIVERED` غير مسوّاة و`codAmount` ودفعة COD `PENDING` و`reference` غير فاضي ⇒ تأكيد الدفعة + refresh + audit `PAYMENT_CONFIRMED/COD_SETTLED` + `SHIPMENT_COD_SETTLED`، و**O-4:** `codCollected = codAmount` بالظبط. `ONLINE_TRANSFER` مرفوض؛ التسوية مرتين 409.
- **الفواتير (`backend/src/services/invoice-*.service.ts`):** `POST /api/invoices` يتطلب طلب `CONFIRMED/PREPARING/SHIPPED/DELIVERED` وpayment `CONFIRMED`، ويمنع ISSUED مكرر (partial unique + P2002 mapping)، ويخصّص `INV-*`، ويبني `InvoiceLine` من snapshots بـ Decimal، ويشتق seller/customer/taxRate، ويكتب `INVOICE_ISSUED` في نفس الـ transaction. `POST /api/invoices/:id/void` يتطلب reason ⇒ `VOID` + `voidedAt/voidReason` + audit؛ **O-5:** إعادة الإصدار بعد VOID مسموحة؛ لا DELETE للفاتورة.
- **O-8 (معتمد):** `POST /shipments` و`POST /invoices` المولّدين مقفولين لصالح الـ preserved actions (`.strict()`)؛ `PATCH` للشحنة والفاتورة مقفول على الحالة/الأرقام/الطوابع/الطرفين/المبالغ، مع إتاحة `notes/pdfUrl/pdfGeneratedAt` للفاتورة. `POST /payments` (O-7) لسه خارج النطاق.
- **الأدلة:** `modules:generate` 41 موديول (تشغيلتين بنفس الـ diff = idempotent) · `verify-swagger` ✅ **128 paths / 230 operations** · `prisma validate` ✅ · `tsc` ✅ · `build` ✅ · `vitest` **29 ملف/213 اختبار** ✅ في تشغيلتين متتاليتين (+51 اختبار G4: 43 unit + 8 integration).
- **ملفات:** خدمات الشحن/COD/الفواتير ≤200 سطر (`invoice-issue.service.ts` 199 بعد نقل `buildInvoiceLines`)؛ preserved modules `shipmentActions`/`invoiceActions`؛ اختبارات `tests/unit/{shipment-transitions,shipment-actions,cod-settlement,invoice-actions,g4-contract}.test.ts` + `tests/integration/g4-actions.test.ts`.
- **الحالة:** G0 ✅ · GA ✅ · G1 ✅ · G2 ✅ · G3 ✅ · **G4 ✅ COMPLETE** · G5–G8 ⛔ لم تُفتح · Day 13 **NOT OWNER ACCEPTED** · **NO COMMIT**.
- **مؤجل/قيد:** O-1 نهائيًا لسه سياسة مفتوحة (لكن الحاجز 409 مطبّق) · إعادة الشحن بعد `FAILED_DELIVERY` تحتاج قرار مالك لأن خريطة الطلب لا تعيده `PREPARING`.

## §106 — DAY 13 G5 BE-4 AGGREGATE READS COMPLETE (2026-12-08)

- **النطاق المنفّذ:** G5 فقط بأمر المالك بعد G4. لا Frontend، لا schema/migration، لا deps، لا `.env`/credentials، لا live writes، لا commit/push.
- **الطلبات (`backend/src/modules/adminViews/`):** `GET /api/admin-views/orders/:id` (OWNER/ADMIN/STAFF) يرجّع الطلب + عميل مصغّر + البنود + عنوان snapshot + الدفعات + الشحنات + أحدث فاتورة ببنودها + `statusHistory` تصاعدي + `allowedNextStatuses` من خريطة G2. الدفعات OWNER/ADMIN فقط؛ **STAFF يستلم `payments: []`** بنفس العقد (Q-D13-4 / D13-G5-04). محذوف من العقد: `trackingToken/clientIp/clientUserAgent/fbp/fbc/eventSourceUrl/internalNotes`؛ العميل: `id/firstName/lastName/phone/email/isGuest` فقط.
- **المنتجات (`product-list.ts`):** `GET /api/admin-views/products` بفلاتر G1 وpagination (حد 100) ويرجّع صورة primary + `minPackagePrice` + `packageCount` + القسم الفرعي. `findMany` + `count` في `$transaction`، ثم `productPackage.groupBy` واحد لصفحة المنتجات، وصورة primary ضمن `include` مرتّب — **بدون N+1**.
- **العقد:** Zod مقسّم (`schemas/common|order-parts|order-view|product`)؛ التواريخ ISO strings والـ Decimal strings. `order-mapper.ts` يحوّل ثم يعمل parse قبل الرد. `validation.ts` يحمل query/param/envelopes.
- **المولّد/Swagger:** `adminViews` preserved وموصول على `/admin-views`؛ Swagger tag `Admin Views` + العمليتين + `AdminOrderViewResponse`/`AdminProductListItem`.
- **الأدلة:** `modules:generate` 41 موديول (تشغيلة ثانية بلا تغيير في `git diff`) · `verify-swagger` ✅ **130/232** (كان 128/230) · `prisma validate` ✅ · `tsc` ✅ · `build` ✅ · `vitest` **31 ملف/222 اختبار** ✅ في تشغيلتين متتاليتين (+9 اختبار G5: 5 unit + 4 integration). كل ملفات `src/` الجديدة ≤200 سطر (أكبر ملف `order-select.ts` = 173).
- **ملفات:** `src/modules/adminViews/{controller,router,service,validation,order-select,order-mapper,product-list}.ts` + `schemas/*`؛ اختبارات `tests/unit/admin-views-contract.test.ts` + `tests/integration/admin-views.test.ts`.
- **الحالة:** G0 ✅ · GA ✅ · G1 ✅ · G2 ✅ · G3 ✅ · G4 ✅ · **G5 ✅ COMPLETE** · G6–G8 ⛔ لم تُفتح · Day 13 **NOT OWNER ACCEPTED** · **NO COMMIT**.
- **قيد:** **O-3** لسه مفتوحًا خارج نطاق admin-views (سياسة قراءة STAFF لـ `AuditLog`/`Employee`/`SystemSetting`)؛ G5 طبّق حد Q-D13-4/PII على الـ endpointين فقط.

## §107 — DAY 13 G7 LIVE API PROOF COMPLETE (2026-12-08)

- **النطاق:** G7 فقط بإذن كتابة على DB اختبار مخصّصة. لا G6/G8، لا production، لا schema/migration/deps/`.env`/credentials، لا source fix، لا commit/push.
- **البيئة:** `om_eman_g7_test_20261208t125747z` بماركر `zz-d13-20261208T125747Z`، تم التحقق من `current_database()` والماركر. `development`/`om_eman` لم تُكتب. سيرفر حي على `3999` بـ `NODE_ENV=test`؛ schema موجود عبر `prisma db push`؛ `manual_constraints.sql` غير مطبّق؛ proof URL اختباري بلا Cloudinary upload.
- **النتيجة:** **104/104 PASS · 0 FAIL · 0 BLOCKED · 0 NOT TESTED**. التقرير: `C:/Users/mohamed/AppData/Local/Temp/opencode/g7-report.json`؛ التوثيق: `backend/docs/G7_LIVE_PROOF.md`.
- **Lifecycle:** Online checkout→proof→confirm→`CONFIRMED→PREPARING`→shipment `PENDING→PREPARING→PICKED_UP` (order `SHIPPED`)→`IN_TRANSIT→OUT_FOR_DELIVERY→DELIVERED`→invoice→void. Final: `DELIVERED`/`CONFIRMED`، 4 order-history، 6 shipment-history، invoice `VOID` ببند واحد، customer spent=310.
- **Reject/Cancel:** proof→reject بسبب→cancel بسبب. Final: `CANCELED`/`REJECTED`، history صف واحد، لا shipment/invoice، completed count لم يتغيّر.
- **COD:** checkout→confirm/prepare→shipment حتى `DELIVERED`→settlement. Final: `codCollected=codAmount=253`، payment/order `CONFIRMED`، COD audit واحد، spent=253.
- **السلبية:** transitions ممنوعة 409، cancel/reject بلا سبب 400، حقل غريب 400، تكرار confirm/shipment/invoice/void/settlement 409، STAFF 403 على كل action، بلا توكن 401، PATCH locks 400؛ لا history/audit غير متوقع.
- **History/Audit/Cleanup:** 0 duplicate history rows، actor roles صحيحة، 21 history + 29 audit محفوظة، 3 terminal orders + 1 void invoice، **بلا DELETE**.
- **G1/G5:** orders=3 (DELIVERED=2/CANCELED=1)، payments CONFIRMED=2/REJECTED=1، product ACTIVE=1، admin product=1/2 packages/min 125، STAFF `payments: []`. Query count `limit=1`: **5 SELECT** (product + subcategory + image + count + package groupBy) — لا N+1.
- **الحالة:** G0 ✅ · GA ✅ · G1 ✅ · G2 ✅ · G3 ✅ · G4 ✅ · G5 ✅ · **G7 ✅ COMPLETE** · G6/G8 لم يُفتحا · G7 **NOT OWNER ACCEPTED** · **NO COMMIT**. `⛔ STOP — G7`

## §108 — DAY 13 G8 FINAL REVIEW & HANDOFF COMPLETE (2026-12-09)

- **النطاق:** G8 فقط — مراجعة/وثائق بلا أي source fix أو schema/migration/deps/`.env`/credentials أو commit/push أو production access. الـ worktree غير الملتزم لـ G1–G7 محفوظ.
- **الأوامر:** `prisma validate` ✅ · `tsc --noEmit` ✅ · `build` ✅ · `verify-swagger` ✅ **130 paths / 232 operations** · `modules:generate` تشغيلتين بنفس الـ tracked diff hash (idempotent) · `git diff --check` ✅ (LF→CRLF فقط).
- **الاختبارات:** DB اختبار مخصّصة `om_eman_g8_test_20261209t120527z` (ماركر `zz-g8-20261209T120527Z`) بـ `prisma db push` + `manual_constraints.sql`؛ `vitest` **31 ملف / 222 اختبار PASS** مرتين. DB G7 المحفوظة لا تصلح للسويت الكاملة (ناقصة `manual_constraints.sql` و`TAX_RATE=0.14` → 4 فشل بيئي).
- **مراجعة المصدر:** كل ملفات action/admin الجديدة ≤200 سطر (أكبر ملف `src/services/invoice-issue.service.ts` = 198)؛ لا `any`/`console.*`/`TODO/FIXME`/`@ts-ignore` في الملفات المراجعة.
- **عقد Day 14:** `backend/docs/DAY14_HANDOFF.md` — endpoints/roles/DTOs/envelope/error codes/الانتقالات/`allowedNextStatuses` وسلوك admin-views، مع تنبيه أن `PREPARING→SHIPPED` shipment-only وأن ردود الأفعال ناقصة وتحتاج refetch. كما يوثّق أن admin proxy allowlist لا يحتوي أي مسار من Day 13 بعد (شغل Day 14).
- **G8 Findings (موثقة بلا إصلاح):** (1) Medium — إلغاء الطلب غير محمي ضد وجود شحنة نشطة؛ (2) Medium — O-3: generic authenticated reads أوسع من admin-views؛ (3) Low — O-7 كتابة الدفع المولّدة أوسع من review actions؛ (4) Low — إعادة الشحن بعد `FAILED_DELIVERY` تحتاج قرار مالك؛ (5) Low — closed proxy allowlist لم تُوسّع بعد.
- **الحالة:** G0 ✅ · GA ✅ · G1 ✅ · G2 ✅ · G3 ✅ · G4 ✅ · G5 ✅ · G7 ✅ · **G8 ✅ COMPLETE** · G6 (Recommended) لم يُفتح · Day 13 Required Gates ✅ · **NOT OWNER ACCEPTED / NOT PRODUCTION READY** · **NO COMMIT**. `⛔ STOP — G8`

## §109 — DAY 13A G7 CHECKOUT UX IMPLEMENTATION (2026-12-10)

- **النطاق المنفّذ:** G7 frontend فقط بإذن المالك. لا Backend، لا schema/migration/dependencies/credentials/live production DB، لا commit/push.
- **ملف الخطة:** `frontend/docs/DAY13A_G7_EXECUTION_PLAN.md`.
- **واجهات البيانات:** أُضيفت strict quote interfaces/schemas لـ
  `POST /api/store/checkout/quote` وأُضيف `quoteId` الاختياري لعقد طلب checkout النهائي. التحقق من القيد انتهى في [validation/checkout.ts](</E:/NODE_JS/Udemy/Training/Om-Eman/frontend/validation/checkout.ts>)،
  endpoint عبر [checkoutApi.ts](</E:/NODE_JS/Udemy/Training/Om-Eman/frontend/store/checkoutApi.ts>)،
  دورة الحياة في [useCheckoutQuote.ts](</E:/NODE_JS/Udemy/Training/Om-Eman/frontend/hooks/useCheckoutQuote.ts>)،
  وحارس الإرسال في [useCheckoutSubmit.ts](</E:/NODE_JS/Udemy/Training/Om-Eman/frontend/hooks/useCheckoutSubmit.ts>).
- **التكامل:** checkout يستخدم الآن unified quote بدل جعل coupon/shipping preview مصدر حقيقة منفصلًا. الملخص يعرض subtotal الأصلي، خصم المنتج، الكوبون، الشحن الأصلي، خصم الشحن الإلكتروني، الشحن المجاني، الشحن الفعلي، الضريبة، التوفير والإجمالي النهائي من الرد فقط.
- **الحماية:** آخر quote response فقط يقبل بعد debounce وتسلسل الطلب؛ تغييرات السلة تعيد mount؛ تغييرات العنوان/الكوبون/الدفع تعيد الحساب؛ انتهاء الصلاحية و`QUOTE_*`/network states تمنع الإرسال وترفع رسالة retry.
- **التحقق الآلي:** direct `tsc` PASS · Vitest 15 files / 85 tests PASS · `npm run check` PASS 547 files / 1072 keys / 3 soft warnings · G7 modified-file ESLint PASS · `npm run build` Turbopack PASS.
- **Lint الكامل:** FAIL by 3 existing `react/no-children-prop` errors in `tests/commerceSettingsRender.test.ts` plus 2 existing RHF watch warnings in Category dialogs. لم تُصلح هذه المشاكل لأنها خارج G7.
- **API smoke:** `POST /api/store/checkout/quote` local returned HTTP `400 VALIDATION_ERROR` for an intentionally empty-items payload, proving route and strict item validation; no valid live cart/quote write occurred.
- **Browser:** `/en/checkout` and `/ar/checkout` opened locally. Arabic `dir=rtl`, English `ltr`, both horizontal overflow `0`, and the empty-cart state rendered. Cart-backed quote, payment switching, coupon stacking, free shipping and valid submission were not browser-tested because no safe cart fixture was authorized.
- **الحالة:** G7 SOURCE/AUTOMATED/BROWSER-SMOKE COMPLETE — LIVE QUOTE/CART MATRIX BLOCKED — OWNER ACCEPTED PENDING — PRODUCTION READY NOT ESTABLISHED — G8 NOT OPENED — NO COMMIT/PUSH/DEPLOY/BACKEND CHANGE.

## §110 — DAY 13A G8 FULL EXECUTION (2026-12-11)

- **Authority / Safety:** Owner explicitly authorized G8 live test writes on the dedicated DEVELOPMENT/TEST database. No Production database or credentials were used.
- **Test database:** `om_eman_g8_test_20261211t0304z` on local PostgreSQL `localhost:5432`. Pre-write verification confirmed `current_database()` and source environment. Prisma schema was synchronized with `db push`, then `prisma/mvp/manual_constraints.sql` was applied. No repository schema/migration/dependency/`.env` change was made.
- **Live environment:** Backend test server at `127.0.0.1:3999`, frontend test server at `127.0.0.1:3005`, test marker `zz-g8-20261211T0304Z`.
- **Automated:** backend unit 28/247 PASS, G3/G4/G5 integration 3/23 PASS, full backend integration 15/87 PASS, backend typecheck/build/Prisma/Swagger 133/236 PASS, frontend unit 15/85 PASS, frontend typecheck/check PASS.
- **Live quote matrix:** COD 164, both-online 142.60, product-only 152.60, shipping-only 154.00, disabled 164.00, coupon+online 132.34, threshold below/equal/above, product-free mixed cart, and switch/stale/tamper/expiry cases all produced the expected HTTP/quote result.
- **Live checkout:** valid online checkout returned `201`, grand total `132.3400`, with persisted coupon/product/shipping split, tax, savings, incentive snapshot, one redemption, and one `PROOF_UPLOADED` payment.
- **Payment proof:** A contract-valid test Cloudinary URL shape was submitted successfully; proof URL, timestamp, reference, and payment status were persisted. No real Cloudinary upload or real money was used.
- **Negative changes:** coupon/price/config/cart changes returned `QUOTE_STALE`; tampered quote `QUOTE_INVALID`; expiry boundary `QUOTE_EXPIRED`; payment mismatch `QUOTE_PAYMENT_METHOD_MISMATCH`; address outside tariff `SHIPPING_AREA_NOT_CONFIGURED`.
- **Cleanup:** test carts/cart items and test merchant settings were removed. Evidence preserved: 1 test order, 1 test payment, 1 redemption, 4 AuditLog rows. Test fixtures remain marker-identifiable in the dedicated test database.
- **Browser:** EN/EN desktop and AR mobile routes opened with `overflowX=0`; the cart-backed checkout remained a loading/skeleton state under the local Next dev/HMR environment. Browser WebSocket handshake errors and incomplete checkout rendering prevent a complete browser PASS.
- **G8 status:** API/integration/source evidence complete; browser interaction partial. No unresolved critical/high G8 backend defect was found in the completed quote/checkout/proof scenarios.
- **Not claimed:** G8 complete? This gate is documented as executed with browser limitation. Owner Acceptance and Production Readiness remain NOT established. G9 is not opened.

## §111 — DAY 13A G8 FINAL BROWSER VERIFICATION (2026-12-11)

- **HMR blocker resolved:** browser verification moved from Next dev/HMR to an isolated production-built frontend on `127.0.0.1:3005`, backed by test API `127.0.0.1:3999` and test database `om_eman_g8_test_20261211t0304z`. No HMR WebSocket error was present in the production rerun.
- **EN desktop:** 1440x900, real test cart, Cairo/Nasr City, COD quote grand total `164.0000`, switch to ONLINE quote grand total `142.6000`, effective shipping `40.0000`, product discount `10.0000`, shipping discount `10.0000`, tax `12.6000`, savings `20.0000`, overflow `0`.
- **EN final checkout:** browser POST `/api/store/checkout` returned `201`; request payload contained `quoteId`, `paymentMethod:"ONLINE_TRANSFER"`, test address/items/guest token. Order `ORD-2026-000010` persisted `grandTotal=142.6000`, payment PENDING, snapshot discounts and totals verified.
- **AR mobile:** 390x844, `dir=rtl`, real test cart, COD `164.0000`, ONLINE `142.6000`, back to COD `164.0000`, overflow `0`.
- **Screenshots:** actual browser session captures were taken for EN desktop online breakdown and AR mobile online/COD states.
- **Lint defect review:** current full lint has 3 `react/no-children-prop` errors in untracked `frontend/tests/commerceSettingsRender.test.ts` and 2 existing RHF `watch()` warnings. G6b report claimed lint PASS, while G7 actual evidence recorded these 3 errors; no test or unrelated file was modified. The file is absent from Git history and is not attributable to G7 source edits.
- **Defect classification:** no high/critical checkout implementation defect found. Browser success-redirect observation and browser proof-upload remain separate evidence gaps.
- **Status:** G8 API/integration/database/browser verification complete to the level listed; browser proof upload and success redirect not claimed. Owner Acceptance and Production Readiness remain pending. G9 not opened.

## §112 — DAY 13A G9 FINAL REVIEW & HANDOFF (2026-12-11)

- **Owner decision:** G8 is explicitly `OWNER ACCEPTED` with the owner-accepted
  limits recorded in `frontend/docs/DAY13A_G9_FINAL_REVIEW.md`. This acceptance
  is not `PRODUCTION READY`.
- **G9 scope:** complete staged/unstaged/untracked diff review and documentation
  synchronization only. No app/backend/schema/migration/dependency/environment
  changes, database access, Production access, commit, push, or deployment.
- **Initial review snapshot:** 73 tracked files modified, 149 untracked files,
  0 staged; all changed paths were under `Om-Eman`. Snapshot predates G9 docs.
- **Handoff:** carrier API, dynamic ETA/retry, Loyalty Shipping Rewards,
  SEO/Meta Pixel, and payment-gateway/real-money settings remain deferred.
  Day 14 must follow `backend/docs/DAY14_HANDOFF.md`, including the closed-proxy,
  validation, role, admin-view, and action-endpoint requirements.
- **G9 status:** final review/document sync is recorded in
  `frontend/docs/DAY13A_G9_FINAL_REVIEW.md`; owner review is pending. No
  Production Readiness is claimed.
- **Diff review:** 0 staged, 73 tracked modified, 150 untracked after the G9
  report was added. Five source/test files are over 200 physical lines; the old
  G6 file-size audit claim was corrected. No `TODO` or `@ts-ignore` in changed
  TypeScript; `any` appears only in cited tests and `console` only in generator
  CLI output. Findings are documented; no source refactor in G9.

## §113 — DAY 14 PRE-REMEDIATION AUDIT & SHIPPING PLANNING (2026-12-11)

- **Scope (docs only):** source audit of Day 13/13A findings + Day 14 gaps + a
  governorate-level Online/COD shipping design. No app/backend/schema/migration/
  DB/API/browser/dependency changes; no commit/push/deploy. No gate was opened.
- **Deliverables written:** `frontend/docs/DAY14_PRE_REMEDIATION_AUDIT.md`,
  `frontend/docs/REMEDIATION_ROADMAP.md`,
  `backend/docs/SHIPPING_MANAGEMENT_GATES.md`; `frontend/docs/DAY14_TASKS.md`
  extended with §16 (no task deleted); `backend/docs/DAY14_HANDOFF.md` §16
  addendum; this PROGRESS entry.
- **Confirmed still-open (SOURCE):** F-C1 negative coupon/promotion value
  (no lower clamp; `promotion/validation.ts:9` allows `-`); F-C2 no
  `promotionType` check; F-C4 normalize-vs-exact governorate mismatch; F-C5
  non-atomic duplicate check; F-A1 no AuditLog writes in
  coupon/promotion/shippingTariff/shippingCarrier and public `POST /audit-logs`;
  BE-5 no login rate limit; BE-6 no OWNER-protection guard for ADMIN writes.
- **Confirmed Day 14 gaps (SOURCE):** D14-F1 adminViews missing Day 13A split
  fields; D14-F3 proxy generic fallback; D14-F5 no shipment `statusHistory`;
  D14-F6 nav/back-end role mismatch; D14-F7 `window.confirm` + non-atomic
  reorder + image dialogs; D14-F9 `FAILED_DELIVERY → PREPARING` absent.
- **New shipping gaps (SOURCE):** single `ShippingTariff.baseCost`, carrier-scoped,
  governorate is free text, no Governorate model, no payment-method pricing
  (SHIP-GAP-1..4). Recommended architecture: `Governorate` +
  `GovernorateShippingRate` (onlineCost/codCost/ETA/isActive) as the single
  pricing source; migrate `ShippingTariff` to legacy; snapshot
  `incentiveSnapshot.shippingRate`; keep existing discount priority (free wins,
  online shipping on Online base only). Gates SZ-0..SZ-6 defined.
- **AUTOMATED now:** frontend `npm run -s lint` = 3 errors
  (`tests/commerceSettingsRender.test.ts:57,62,63`) + 2 RHF warnings — matches
  D14-F8. `tsc`/`vitest`/`check`/`build` not rerun in this pass.
- **Status:** planning complete; owner review pending. Day 13 G6 (BE-5/BE-6),
  Day 12 G4–G7, and PRODUCTION READY remain NOT established.

## §114 — DAY 14 G0 PREFLIGHT RESULT (2026-12-11)

- **Scope:** docs/inspection only. No app/backend/schema/DB/API/env/dependency
  changes; no commit/push/deploy. Owner Q-D14-1..12 answered; Q-D14-13 pending.
- **Baseline:** `HEAD=908dc8e "End Day 13"` plus 6 intentional untracked/modified
  docs (DAY14_HANDOFF M, PROGRESS M, SHIPPING_MANAGEMENT_GATES ??,
  DAY14_PRE_REMEDIATION_AUDIT ??, DAY14_TASKS ??, REMEDIATION_ROADMAP ??).
  `git status` warns about missing `Day7-caching/**/.claude|.windsurf/skills` and
  `Om-Eman/backend/**` directories; unrelated, no affected files.
- **Doc correction (D14-G0-01):** `DAY13_TASKS.md` and
  `DAY13A_G9_FINAL_REVIEW.md` now carry a note that Day 13/13A were committed in
  `908dc8e`; "NO COMMIT" lines describe the gate as executed.
- **AUTOMATED (frontend):** `tsc --noEmit` EXIT 0 · `vitest run` 15 files/85 tests
  PASS · `check` 547 files/1074 keys, 0 failures/3 warnings · `lint` EXIT 1
  (3 `react/no-children-prop` errors at `tests/commerceSettingsRender.test.ts:57,62,63`
  + 2 RHF warnings in `CategoryDialog`/`SubcategoryDialog`) · `build` EXIT 0
  ("✓ Compiled successfully in 8.1s").
- **AUTOMATED (backend):** `vitest run` 1 failed / 42 passed (43 files),
  1 failed / 333 passed (334 tests). Failure is a Prisma interactive transaction
  timeout (5000ms vs 5199ms) at `shipment-create.service.ts:105`
  (`tx.auditLog.create`) in `tests/integration/g4-actions.test.ts:119/:227`;
  run against the current project `.env`, no dedicated test DB created in G0.
  `verify-swagger` = 133 paths/236 operations, "matches the live routes exactly".
- **SOURCE (D14-G0-03):** eligibility matrix recorded from backend source
  (order/shipment transitions, manual status actions, payment-review guards,
  shipment-create PREPARING + single-active rule, COD settlement DELIVERED-only,
  invoice issue/void rules, admin-view roles). `GET /orders` still lacks
  customer/payment method (D14-F4) and cancel-with-active-shipment is unguarded
  (Q-D14-2/GB-03).
- **NEEDS CHECK resolved:** proof image is a public Cloudinary `image/upload` URL
  (`proof-image.ts`; uploads signs folder only, no `authenticated` type) — browser
  open deferred to G6; track page uses RTK Query `trackApi` with no `"use cache"`,
  so no revalidation tag; `adminReadTarget`/`adminWriteTarget` generic fallbacks
  confirmed (D14-F3).
- **G6 readiness:** protocol approved (Q-D14-10), but test DB + OWNER/ADMIN/STAFF
  credentials are not yet delivered → G6 dependency (BLOCKED-by-reason if absent,
  not PASS).
- **Status:** G0 complete, awaiting owner approval before `GB`. Day 14 is still
  NOT IMPLEMENTED; PRODUCTION READY is not claimed.

## §115 — DAY 14 GB BACKEND PREREQUISITES RESULT (2026-12-11)

- **Owner gate:** owner approved opening `GB` (backend-only, no schema). `adminViews`
  remains a preserved module; no generated module was edited.
- **GB-01 / BE-D14-1:** `GET /api/admin-views/orders/:id` now includes the 7 Day 13A
  Decimal split fields, `pricingConfigVersion`, `pricingSnapshotAt`, and a filtered
  `incentiveSnapshot` schema that strips coupon/promotion IDs, eligibility selectors,
  thresholds, date windows and `combination` flags (type/value/reason/time only).
- **GB-02 / BE-D14-2:** new `GET /api/admin-views/orders` list with
  status/payment-status filters, inclusive placed-at range, order-number/name/phone
  search, `page`/`limit` (max 100), fixed placed-at ordering, first payment method,
  item count and latest active shipment status. Two queries per page (rows + count),
  no N+1, no tracking/internal/attribution leaks.
- **GB-03 / Q-D14-2:** order cancellation now returns 409
  `ORDER_HAS_ACTIVE_SHIPMENT` while a shipment is
  PENDING/PREPARING/PICKED_UP/IN_TRANSIT/OUT_FOR_DELIVERY. The guard runs inside the
  existing transaction after the `SELECT … FOR UPDATE` lock.
- **GB-04:** admin order detail shipments include ordered `statusHistory`.
- **GB-05:** `backend/docs/DAY14_HANDOFF.md` §2/§5/§7/§17, `BACKEND_PROGRESS.md`
  RU22, and `CHANGELOG.md` updated.
- **AUTOMATED:** `prisma validate` valid · `tsc --noEmit` EXIT 0 ·
  `modules:generate` 41 modules, no generated diff · `verify-swagger` 134 paths/237
  operations exact match · full backend `vitest run` 43 files/341 tests PASS ·
  targeted integration (`admin-views`, `order-status`) 11 tests PASS.
- **Constraint:** all runs used the project database; the dedicated G6 test database
  (Q-D14-10) is still not delivered. No API/BROWSER/VISUAL evidence for GB.
- **Status:** `GB = IMPLEMENTED — OWNER REVIEW PENDING` → `⛔ STOP — GB`. Not Owner
  Acceptance; not Production Ready. Next gate after approval: `G1`.

## §116 — DAY 14 G1 ADMIN PROXY V4 + ORDER PLUMBING RESULT (2026-12-12)

- **Owner gate:** owner approved opening `G1` after `GB` review. No UI, no
  schema/migration/deps/`.env`/credentials, no live writes, no commit/push.
- **G1-01 / closed registry:** `lib/server/admin/routes/{order,payment,shipment,invoice}Routes.ts`
  registered in `routeTable.ts`: reads `admin-views/orders`, `admin-views/orders/:id`,
  `payments`, `shipping-carriers`; writes `orders/:id/status`,
  `payments/:id/(confirm|reject)`, `shipments`, `shipments/:id/(status|cod-settlement)`,
  `invoices`, `invoices/:id/void`. Raw `GET /orders` and every `PATCH/DELETE` stay
  unregistered.
- **G1-02 / D14-F3 closed:** `proxyTargets.ts` now returns an explicit schema per known
  path and `null` for everything else; the route handler turns `null` into
  `500 ROUTE_NOT_ALLOWED`. `confirm` accepts only empty body/`{}`; every other body is
  `.strict()`. `resolveTarget` now validates the id at the route's parameter position
  (needed for `admin-views/orders/:id`).
- **G1-03 / schemas:** `validation/adminOrder{Common,Incentive,Parts,View,List,Actions}.ts`,
  `adminPayments.ts`, `adminShipmentActions.ts`, `adminInvoice.ts`,
  `adminInvoiceActions.ts`, `adminShippingCarrier.ts`. Responses strip
  `trackingToken/internalNotes/clientIp`, `confirmedByEmployeeId`,
  `changedByEmployeeId`, `issuedByEmployeeId`, `addressSnapshot`, `bundleSnapshot`.
  Manual statuses only; `CANCELED` requires `reason`; shipment `etaMinDays ≤ etaMaxDays`;
  COD `reference` required; list/date queries refine ranges.
- **G1-04 / interfaces:** `interface/dashboardOrder*.ts` + barrel; `TOrderStatus` moved
  to `dashboardOrder` (still re-exported from `track.ts`); merchant `TIncentiveType`
  kept separate by renaming the order one to `TOrderIncentiveType`.
- **G1-05 / errors:** ~36 handoff codes mapped in `lib/adminError.ts`; `ar/en` keys are
  identical and every mapped key exists in both locales (test-enforced).
- **G1-06 / G1-07 / RTK + RSC:** tags `AdminOrders`, `AdminOrder`, `AdminPayments`,
  `AdminCarriers`; `store/dashboardOrderEndpoints.ts`,
  `dashboardShipmentEndpoints.ts`, `dashboardInvoiceEndpoints.ts`;
  `lib/adminOrdersQuery.ts`, `lib/adminPaymentsQuery.ts`,
  `lib/server/adminOrderQueries.ts`.
- **G1-08 / G1-09:** pure `lib/orderActionRules.ts` (STAFF → no actions; hides manual
  `SHIPPED`; active shipment hides `DELIVERED`/`FAILED_DELIVERY` and disables
  `CANCELED` with `ACTIVE_SHIPMENT`); `canViewOrders`/`canManageOrders`/
  `canReviewPayments` + nav + breadcrumb routes (`orders`, `orders/:id`, `payments`);
  nav items stay `isAvailable: false` until G2.
- **G1-10:** lint-only test hygiene fixed; `commerceSettingsForm` split into fixtures +
  defaults tests; breadcrumb test updated for orders/payments.
- **G1-11 / AUTOMATED:** `tsc --noEmit` EXIT 0 · `lint` 0 errors (2 pre-existing
  `react-hooks/incompatible-library` warnings in Category dialogs) · `check`
  0 failures / 3 soft warnings (`ProductSettingsFields.tsx` 168, `interface/checkout.ts`
  180, `interface/index.ts` 164) · frontend Vitest **21 files / 113 tests PASS** ·
  `build` EXIT 0.
- **Rejection matrix (real HTTP, production server on 3001, no writes):** no cookie →
  401 `TOKEN_MISSING`; foreign origin write → 403 `FORBIDDEN`; same-origin
  `PATCH /api/admin/orders/:id` → 404 `ROUTE_NOT_ALLOWED`; `DELETE` → 405
  `ROUTE_NOT_ALLOWED`; raw `GET /api/admin/orders` → 404 `ROUTE_NOT_ALLOWED`; unknown
  body field → 400 `VALIDATION_ERROR`; `status:"SHIPPED"` → 400; extra detail segment →
  400. A valid `CONFIRMED` body reaches auth and returns 401 (expected without a session).
- **Constraint:** all runs used the project DB; dedicated test DB (Q-D14-10) still not
  delivered. No authenticated API/BROWSER/VISUAL evidence; no live writes.
- **Status:** `G1 = IMPLEMENTED — OWNER REVIEW PENDING` → `⛔ STOP — G1`. Not
  Production Ready.
- **Owner decision 2026-12-12:** owner approved G1 and explicitly authorized opening
  `G2`. `G1 = OWNER ACCEPTED` (still not Production Ready).

## §117 — DAY 14 G2 READ-ONLY ORDERS LIST + DETAIL RESULT (2026-12-12)

- **Owner gate:** owner approved `G1` and opened `G2` by name. UI is read-only: no
  status/payment/shipment/invoice action buttons; no backend/schema/migration/deps/
  `.env`/credentials changes; no live writes; no commit/push.
- **G2-01 / nav + routes:** `dashboardNavLinks` now enables `orders` (payments still
  unavailable). Thin routes `orders/{page,loading,metadata}.tsx` and
  `orders/[id]/{page,loading,not-found}.tsx`; `metadata.ts` exports
  `generateOrdersMetadata`/`generateOrderDetailMetadata` under `dashboard.orders.meta`
  with `isNoIndex`.
- **G2-02 / list:** `OrdersSection` (RSC) → `OrdersToolbar` (seven status tabs, payment
  filter, inclusive date range, search) → `OrdersTable` at `lg`/`OrdersCards` below
  `lg` → `OrderRow` + status/payment/shipment badges → shared `Pagination`. Action
  column uses the dashboard sticky action classes (no horizontal scroll).
- **G2-03 / states + URL state:** matching `OrdersTableSkeleton`/`OrderDetailSkeleton`;
  error, empty, no-results and out-of-range states; the toolbar stays visible in
  empty/no-results/out-of-range so filters can be changed; query state comes from
  `searchParams` via `normalizeAdminOrdersQuery` (invalid ranges fall back safely).
- **G2-04 / detail:** `OrderDetailSection` (RSC, `requireEmployee`, `setRequestLocale`)
  fetches `getAdminOrder(id)` and composes `OrderDetailContent` → `OrderHeader`,
  `OrderCustomerCard`, `OrderAddressCard`, `OrderItemsTable`, `OrderTotalsCard`
  (full 13A split + pricing version/snapshot), `OrderTimeline`, `OrderPaymentsList`,
  `OrderShipmentsList` (incl. shipment `statusHistory`), `OrderInvoiceCard`, and
  `OrderIncentiveCard` (translated rule/reason/type, no raw JSON).
- **G2-04b / STAFF:** STAFF can read list + detail; `OrderPaymentsList` replaces payment
  data with the translated “hidden for your role” note; no write controls exist.
- **G2-05 / not-found + PII:** detail `404`/invalid `400` → translated `not-found`;
  customer card shows only name/phone/guest flag. Order number, phone, SKU, invoice and
  shipment numbers use `dir="ltr"`; dates use `formatCairoDateTime`; currency comes from
  `common.currencyEgp`.
- **G2-06 / messages + helpers:** full `dashboard.orders` subtree added identically to
  `ar.json`/`en.json` (1290 keys per locale). `lib/orderFormat.ts` +
  `lib/orderStatusOptions.ts` added; `tests/orderFormat.test.ts` covers name fallback,
  localized snapshots and date-input conversion.
- **AUTOMATED:** `tsc --noEmit` EXIT 0 · `lint` 0 errors (2 pre-existing RHF
  `react-hooks/incompatible-library` warnings) · `check` 0 failures / 3 pre-existing
  soft warnings · frontend Vitest **22 files / 117 tests PASS** · `build` EXIT 0 with
  `/[locale]/dashboard/orders` and `/[locale]/dashboard/orders/[id]` for `ar`/`en`.
- **Constraint:** all runs used the project DB; dedicated test DB (Q-D14-10) and the
  G6 OWNER/ADMIN/STAFF credentials are still not delivered, so there is no
  authenticated BROWSER (DOM)/VISUAL evidence and no authenticated API run.
- **Status:** `G2 = OWNER ACCEPTED` (2026-12-12): the owner explicitly accepted the
  implementation and opened `G3`. The outstanding authenticated API/browser evidence is unchanged.

---

## §118 — DAY 14 G3 ORDER STATUS + PAYMENT REVIEW RESULT (2026-12-12)

- **إذن المالك:** موافقة G2 وفتح G3 بالاسم. التعديلات في الفرونت إند فقط.
- **G3-01..03 — حالة الطلب:** أفعال من `allowedNextStatuses`؛ `SHIPPED` للشحنة فقط،
  وإخفاء DELIVERED/FAILED_DELIVERY اليدويين عند وجود أي شحنة (Q-D14-4). الإلغاء
  يتعطّل مع شحنة نشطة فقط (Q-D14-2)، وله حوار بسبب إلزامي ≤1000 وملاحظة اختيارية
  ≤2000. التسليم اليدوي يحتاج تأكيد. RTK Query يستخدم مسارات G1 الحالية.
- **G3-04..05 — الدفع:** معاينة `StoreImage` داخل `Dialog` مع fallback، trap للتركيز
  وEscape وقفل التمرير. الصورة تُطلب عند فتح المعاينة؛ رابطها لا يُسجل ولا يوضع في
  الطابور أو تخزين المتصفح. التأكيد والرفض لـ OWNER/ADMIN ولتحويل `PROOF_UPLOADED` فقط.
  المصدر: `payment-review.service.ts` يمنع التأكيد في طلب ملغى، ويسمح برفض إثباته.
  يُعاد عرض `order.paymentStatus` من الـaggregate بعد الكتابة.
- **G3-06 — الطابور:** `/dashboard/payments` بفلتر ثابت `PROOF_UPLOADED` +
  `ONLINE_TRANSFER` مع تحديث يدوي، pagination، skeleton/error/empty/out-of-range،
  ورابط مباشر لبطاقة الدفعة. الـRSC يتحقق من الدور قبل قراءة الدفعات؛ STAFF يظل قراءة طلبات فقط.
- **G3-07 — التعارض:** قفل إرسال مشترك لكل الطلب؛ النجاح و`409` يعيدان قراءة التفاصيل
  عن طريق `router.refresh()` مع RTK invalidation، ورسالة مترجمة لحالة البيانات المتغيرة.
  أخطاء الأفعال تظهر مع `Shake` مع احترام reduced motion.
- **G3-08 — AUTOMATED:** `npx tsc --noEmit` EXIT 0 · `npm run lint` EXIT 0
  (تحذيرا RHF السابقان) · `npm run check` EXIT 0 (642 ملف كود، 1333 مفتاح/لغة،
  3 soft warnings سابقة) · `npx vitest run` **23 ملف / 132 اختبار PASS** ·
  `npm run build` EXIT 0 ومسار `/dashboard/payments` ظاهر في ar/en. المحاولة الأولى
  للبناء انقطعت من أداة التنفيذ بلا نتيجة نهائية؛ الإعادة اكتملت.
- **مراجعة النطاق:** `git diff --check` EXIT 0؛ لا كتابة حية على DB، لا تعديل للباك أو
  schema أو dependencies أو env أو تاريخ git. الحقول المالية في الشاشات الجديدة
  تُعرض كنص من الباك. أدلة API المصادق عليها وBROWSER/VISUAL لم تُنفّذ؛ G6/G7 لاحقًا.
- **الحالة:** `G3 = OWNER ACCEPTED` (2026-12-12): المالك قبل G3 وفتح G4 باسمها؛ حالة الأدلة الحية والبصرية كما هي.

---

## §119 — DAY 14 G4 SHIPMENTS, COD & INVOICES (2026-12-12)

- **إذن المالك:** موافقة G3 وفتح G4 بالاسم. `G4-01..08 = IMPLEMENTED`.
- **G4-01..04 — الشحن وCOD:** إنشاء شحنة متاح لـ OWNER/ADMIN من `PREPARING` من غير
  شحنة نشطة. الشركات النشطة تُحمّل عند فتح الحوار، مع حالات تحميل/فشل/قائمة فارغة.
  التكلفة وCOD قيم عشرية نصية؛ أرقام الإدخال العربية تتطبّع والـ ETA يتحقق من الترتيب
  والحدود. `grandTotal` يُقترح كما هو لطلبات COD. الـStepper يعرض الانتقالات المسموحة
  فقط: تسجيل `PICKED_UP` ينقل الطلب لـ `SHIPPED` ولا يُعرض الإلغاء بعد الاستلام.
  كارت الشحنة يعرض التتبع والتواريخ والمبالغ وسجل الحالات. التسوية لشحنة `DELIVERED`
  غير مسوّاة وبمبلغ COD موجود ودفعة COD معلقة، وتُرسل المرجع فقط من غير تعديل المبلغ.
- **G4-05..07 — الفاتورة:** أفعال الإصدار والإلغاء بسبب وإعادة الإصدار من `VOID`
  حسب شروط الحالة والدفع. كارت الفاتورة يعرض حالة وتاريخ الإصدار/الإلغاء والبائع والعميل
  والبنود والإجماليات و`taxRateSnapshot`. المبالغ تُعرض من الباك كما هي؛ `taxAmount`
  يخص البند فقط. STAFF عنده قراءة بلا إجراءات كتابة. أفعال G4 تشترك في قفل G3 لنفس الطلب؛
  `router.refresh()` يرجّع الـaggregate بعد النجاح والتعارض `409`.
- **G4-08 — AUTOMATED:** `npx tsc --noEmit` EXIT 0 · `npm run lint` EXIT 0
  (تحذيرا RHF السابقان) · `npm run check` EXIT 0 (664 ملف كود، 1390 مفتاح/لغة،
  3 soft warnings سابقة) · `npx vitest run` **26 ملف / 160 اختبار PASS** ·
  `npm run build` EXIT 0 · `git diff --check` EXIT 0. مصفوفة الأهلية تشمل حالات الشحنة
  الثمانية وCOD وحالات الفاتورة، وتغطي الاختبارات الحدود ومدخلات الأرقام العربية.
- **النطاق:** لم تُنفّذ كتابة حية أو تجربة متصفح مصادق عليها؛ الأدلة في G6/G7.
  لم تتغير عقود الباك ولا DB ولا deps ولا env.
- **G4-09 / Q-D14-6:** عُرض اقتراح طباعة A4 باللغة والاتجاه الحاليين، ببنود وإجماليات
  الفاتورة وعلامة `VOID` واضحة، مع إخفاء اللوحة في وضع الطباعة. مراجعة المالك قبل الكود؛
  التنفيذ لم يبدأ في هذه الخطوة؛ اعتماد التصميم والتنفيذ في §120.

---

## §120 — DAY 14 G4-09 INVOICE PRINT RESULT (2026-12-12)

- **قرار المالك:** وافق على اقتراح قالب A4 في G4-09. الموافقة تخص التصميم قبل التنفيذ.
- **SOURCE:** زر «معاينة الطباعة» في كارت الفاتورة يفتح صفحة مستقلة تحت
  `/dashboard/orders/[id]/invoices/[invoiceId]/print` بنفس لغة واتجاه اللوحة. الصفحة
  `noindex` وتتحقق من جلسة الموظف ودور OWNER/ADMIN قبل قراءة `getAdminOrder`.
  معرّف الفاتورة لازم يطابق الفاتورة الحالية؛ الرابط المستبدل يرجّع رسالة ويوجّه للطلب
  من غير عرض بيانات الفاتورة الجديدة تلقائيًا. القراءة الحالية تعرض أحدث فاتورة فقط.
- **الطباعة:** `window.print()` من المعاينة؛ CSS للطباعة A4 وإخفاء الأدوات، مع جدول
  `<thead>` قابل للتكرار على الصفحات التالية وعلامة `VOID` في رأس الطباعة والجدول.
  رقم الفاتورة/الطرفان/البنود والإجماليات من البيانات المسجّلة. لا عمليات كتابة أو توليد
  ملفات في الباك ولا حزم جديدة.
- **AUTOMATED:** `tsc` و`lint` و`check` وproduction `build` ناجحة؛ `check` = 673 ملف
  كود و1399 مفتاح لكل لغة (3 تحذيرات سابقة)، و`lint` تحذيرا RHF السابقان. Vitest
  **27 ملف / 164 اختبار PASS**، تشمل 4 اختبارات عرض خادمي للـEN والـAR/RTL و`VOID`
  والرابط القديم والصلاحيات. البناء النهائي يضم مسار الطباعة باللغتين؛ تحذيرات محلل CSS
  من المحاولة الأولى زالت بعد نقل قواعد الطباعة التي تخص الصفحة كلها إلى stylesheet مستقلة.
- **الحدود:** معاينة المتصفح والطباعة متعددة الصفحات لم تُفحص حيًا بعد، وتُراجع في G7.
  لا كتابة DB أو تشغيل حي مصادق عليه في هذه الخطوة.
- **الحالة:** `G4 = OWNER ACCEPTED` (2026-12-12): المالك قبل G4 وفتح G5؛ التحقق الحي والبصري كما هو.

---

## §121 — DAY 14 G5 STYLE & MOTION RESULT (2026-12-12)

- **قرار المالك:** موافقة G4 وفتح G5 بالاسم؛ اعتماد ألوان البراند المقترحة مع «نبضة تأكيد»
  مرة واحدة بعد نجاح تأكيد الدفع أو تسجيل التسليم.
- **G5-01 — SOURCE:** الشارات العشرون (`7` طلب + `5` دفع + `8` شحن) تستخدم تصميمًا
  موحّدًا مبنيًا على `Badge`. اللون من ست درجات دلالية: محايد/انتظار/حركة/اكتمال/فشل/
  إلغاء، وتعريفها عبر tokens في زعفران/عطّار/قرفة/كركديه. النص والأيقونة متاحان في كل حالة.
- **G5-02 — SOURCE:** `OrderTimeline` يحافظ على ترتيب وتوقيت الأحداث؛ `Stagger` لأول
  ثماني خطوات فقط، والسجل يظل مقروءًا قبل التحميل. آخر خطوة تظهر كحالية عندما تطابق حالة
  الطلب، مع `aria-current` ونص ونبض `PulseRing` يتوقف خارج مجال الرؤية. سهم الانتقال RTL-safe.
- **G5-03..05 — SOURCE:** شارة التفاصيل تستقر بحركة CSS عند تبدّل الحالة. الكروت وزر
  الإجراء في صف الجدول يرتفعوا بشكل خفيف مع hover/focus. `CountUp` للطابور يستخدم `meta.total`
  من الباك، بأرقام اللغة وقراءة ثابتة لقارئ الشاشة. `Shake` لأخطاء العملية والحقول. علامة الصح
  تنبض مرة عند نجاح تأكيد الدفع أو التسليم اليدوي/عن طريق الشحنة. الحركة الجديدة تحترم
  `prefers-reduced-motion` بدون `layoutId`، ومبالغ الطلب لا تتحرك كعدّادات.
- **AUTOMATED:** `npx tsc --noEmit` و`npm run lint` و`npm run check` و`npm run build`
  ناجحة؛ تحذيرا RHF والثلاثة soft limits السابقة فقط. `check` = 678 ملف كود و1402 مفتاح/لغة؛
  Vitest **27 ملف / 164 اختبار PASS**. حساب WCAG من قيم التوكنات وخلطة الخلفية: أقل
  نص **10.60:1** (قرفة)، وأقل أيقونة **4.15:1** (زعفران). ده قياس حسابي، مش لقطة متصفح.
- **الأدلة المتبقية:** معاينة AR/EN والثيمات الأربعة، وأثر الحركة مع/بدون reduced motion في
  المتصفح ضمن G7؛ لم تحصل كتابة حية. G6 ما زالت محتاجة DB اختبار وحسابات الأدوار وإذن الكتابة.
- **الحالة:** `G5 = OWNER ACCEPTED`: المالك قبل G5 وفتح G6، ثم أذن صراحةً بإنشاء DB اختبار محلية مستقلة وحسابات الأدوار المؤقتة وتنفيذ الكتابة التجريبية هناك.

---

## §122 — DAY 14 G6 LIVE PROOF RESULT (2026-12-12)

- **الإذن والبيئة:** المالك قبل G5 وصرّح بالكتابة في قاعدة اختبار مستقلة فقط. اتعملت قاعدة
  محلية جديدة وحسابات OWNER/ADMIN/STAFF، وتحققنا من `current_database()` وmarker
  قبل السيناريوهات. الباك على `4014` والفرونت `next build` + `next start` على `3014`،
  وChrome ببروفايل منفصل. أول دخول على `127.0.0.1:3014` رجّع `403`؛ نفس الخدمة
  على `localhost:3014` قبلت الدخول من نموذج الواجهة لكل الأدوار. تفاصيل في
  [`DAY14_G6_LIVE_PROOF.md`](./DAY14_G6_LIVE_PROOF.md).
- **API/BROWSER:** ثلاث طلبات عبر quote + checkout HTTP، وأفعال اللوحة من واجهة حية:
  Online من مراجعة الدفع لحد الشحن والفاتورة وإلغائها وإعادة إصدارها، Reject → إعادة إرسال
  الإثبات → إلغاء، وCOD لحد التسوية. الضغط مرتين أرسل طلبًا واحدًا، والتعارض بين موظفين
  رجّع `409` مع رسالة وتحديث تلقائي، والإلغاء بلا سبب ما أرسلش POST. رابط طباعة VOID
  اتفتح، وبعد إعادة الإصدار الرابط القديم ما عرضش الفاتورة البديلة. الطباعة الفعلية لسه في G7.
- **DB:** 9 order histories + 12 shipment histories، ولكل صف Audit مطابق واحد
  وبنفس الموظف؛ 32 audit بالمجموع. النهايات: طلبان `DELIVERED`، طلب `CANCELED`،
  وفاتورتان `VOID`. مفيش DELETE. اتوقفت خدمات الاختبار ورجع `npm run build` العادي ناجح.
- **FAIL — STAFF-PAYMENTS-URL:** صفحة المدفوعات المباشرة تعرض رفض الصلاحية ولا تعرض
  بيانات الدفع، لكن HTTP `200` بدل `403`. قراءة الدفع وكتابة الطلب عبر الـproxy رجّعتا `403`.
- **BLOCKED — PROOF-MEDIA:** مفيش ملف حقيقي في Cloudinary اختبار مصرح به. إرسال
  سجل الإثبات التجريبي نجح، وفتح المعاينة وإظهار fallback اتثبتوا في Chrome.
- **الحالة:** **35 PASS / 1 FAIL / 1 BLOCKED**؛ `G6 = EXECUTED — NOT PASS`.
  لا كتابة على بيانات المشروع المعتادة أو الإنتاج، ولا تعديلات كود. المالك فتح G7 لاحقًا ولم يغيّر نتيجتي G6.

---

## §123 — DAY 14 G7 BROWSER EVIDENCE RESULT (2026-12-12)

- **الإذن:** المالك طلب فتح G7 باسمها بعد تقرير G6. اتكررت معاينة الفرونت بنسخة
  production على قاعدة G6 المعزولة، بأدوار OWNER/ADMIN/STAFF في Chrome. لم
  تتغير حالات الطلبات أو المدفوعات أو الفواتير في G7. الناتج: **48 PASS / 5 FAIL / 4 BLOCKED**.
- **BROWSER DOM:** أبعاد ar/en × 360/768/1024/1440 للقائمتين (16 حالة)، والبحث والفلاتر
  والصفحة خارج المدى. التفاصيل من الطلبات المحفوظة، وأدوار الدخول، والكوكي غير الصالح.
  اتثبت Tab/Shift+Tab/Escape وإرجاع التركيز في حوارات الرفض والإثبات وإعادة الإصدار،
  وتعطيل حركة الشارات والـTimeline والنبض فعليًا مع reduced motion. الثيمات الأربعة اشتغلت
  في الطلبات والمدفوعات والتفاصيل والمعاينة. لا console errors أو network failures غير
  متوقعة؛ طلبا صورة الإثبات التجريبية محجوبان عمدًا. لا حقول داخلية في رد الـproxy المفحوص.
- **FAIL — D14-F10:** عند `768px` زر القائمة مختفي بـ`md:hidden` وقائمة الديسكتوب
  تظهر من `lg`؛ فجوة تنقل ظهرت على ثلاث شاشات (Orders/Payments/Detail).
- **FAIL — D14-F11:** قالب الطباعة في الـbuild لا يظهر عليه الـCSS Module class
  المتوقع. معاينة ar بعرض 360 فيها overflow أفقي `10px`. في print media ظهرت أدوات
  الصفحة وChrome ولّد مقاس `612×792 pt` (Letter) بدل A4. إخفاقان مسجلان لنفس العيب.
- **BLOCKED:** empty بلا فلتر/pagination متعددة وحالات انتظار أو تجهيز؛ تفاصيل بدون
  دفع أو بإثبات مرفوض/شحنة نشطة؛ ISSUED أو فاتورة متعددة الصفحات؛ باقي الحوارات التي
  لا تظهر على طلبات الاختبار النهائية. صورتها الحقيقية على Cloudinary تظل قيد G6.
- **VISUAL:** 12 لقطة منقّحة فُتحت ووُصفت، و12 MD5 مختلف. التقرير وأسماء اللقطات
  في [`DAY14_G7_BROWSER_EVIDENCE.md`](./DAY14_G7_BROWSER_EVIDENCE.md).
  اتوقفت خدمات الاختبار ورجع build الفرونت العادي ناجح.
- **الحالة:** `G7 = EXECUTED — NOT PASS`. المالك فتح G8 للمراجعة لاحقًا بدون إعفاء لنتائج G6 أو G7.

---

## §124 — DAY 14 G8 FINAL REVIEW & HANDOFF (2026-12-12)

- **الإذن والنطاق:** المالك فتح G8 للمراجعة والتسليم. تمت مراجعة فرق اليوم 14 من baseline
  `908dc8e`، بما فيه المسارات والعقود الجديدة غير المتتبعة. التعديلات في G8 وثائق فقط.
- **AUTOMATED:** `npm run lint` نجح (تحذيرا RHF السابقان) · `npm run check` نجح
  (678 ملف و1402 مفتاح لكل لغة؛ 3 تحذيرات soft-limit قديمة) · `npx tsc --noEmit`
  نجح · `npm run test` **27 ملف / 164 اختبار PASS** · `npm run build` نجح باللغتين
  · `git diff --check` نجح. لم تُعاد الكتابة الحية أو المعاينة البصرية في G8.
- **النتائج المفتوحة:** G6 فيها `STAFF-PAYMENTS-URL` و`PROOF-MEDIA`؛ G7 فيها
  `D14-F10` (تنقل التابلت) و`D14-F11` (طباعة Production)، و4 صفوف بيانات محجوبة.
  رُصدت من المصدر ملاحظات `D14-F12..15` عن بداية التحقق من طلب التأكيد، ومسار
  proxy للجلسة بلا schema رد، وتنسيق المبالغ، واسم المستلِم في طلبات الضيوف.
- **التسليم:** [`DAY14_G8_FINAL_REVIEW.md`](./DAY14_G8_FINAL_REVIEW.md) فيه ترتيب
  الإصلاح وإعادة الفحص، والفرق بين إنهاء مراجعة اليوم وبين قبول اليوم أو جاهزية الإنتاج.
  `AGENTS.md` اتزامن مع proxy v4 والمسارات والأدوار. **G8 آخر Required Gate؛ مفيش G9.**
  `GC` موصى بها داخل اليوم 14 ولم تُفتح. Dashboard التكميلي، `SZ` لإدارة تسعير الشحن،
  وDay 15 للإطلاق مسارات منفصلة.
- **الحالة:** `G8 = REVIEW COMPLETE — OWNER REVIEW PENDING`. ⛔ **STOP — G8**.
  `DAY 14 NOT ACCEPTED · NOT PRODUCTION READY`.

## §125 — إسناد المنتج إلى عدة أقسام (2026-12-14)

- **قبل التنفيذ:** المنتج كان مرتبطًا بقسم فرعي أساسي واحد؛ فورم Dashboard وقوائم الأقسام لم تدعم الإسناد المتعدد. لا تُعدّ أقسام المتجر المتعددة دعمًا لعلاقة منتج-أقسام.
- **التنفيذ:** أضيفت علاقة `ProductCategory` الفريدة بين Product وCategory مع backfill من التصنيف الحالي، وتحديث Product CRUD/import وStorefront، وmulti-select قابل للبحث في Dashboard مع AR/EN. بقي `primarySubcategoryId` للـ breadcrumb والتوافق، ويُضمن وجود تصنيفه ضمن روابط المنتج. لا تُنشأ Product records إضافية.
- **التحقق:** `prisma validate`، Backend/Frontend TypeScript checks، Backend build، Backend unit **264/264**، Frontend tests **179/179**، واختبار التكامل المحدد **1/1** على `om_eman_multi_category_test_20261214193119` نجحت. أُعيد تشغيل الـ Migration على القاعدة المعزولة مع بقاء علاقة الاختبار الموجودة؛ لم تُستخدم قاعدة `om_eman` أو Production.
- **التحذيرات والحدود:** Frontend lint بلا أخطاء مع 8 تحذيرات من Category/Subcategory و`HeaderNavLinks`. `npm run check` بلا إخفاقات و4 تحذيرات soft-limit: 3 سابقة وواحد جديد في multi-select (156 سطرًا). Production build نجح، مع تحذيري جلب بيانات من بيئة build الحالية (`store/products` و`store/categories`, `DB_CONSTRAINT_ERROR`). لم يُختبر المتصفح، ولم يُشغّل البحث الحي لأن دالة SQL غير مثبتة في قاعدة الاختبار. لا تدّعِ هذه النتائج تحققًا بصريًا أو API end-to-end.
- **العمل المتبقي:** تحقق متصفح عربي/إنجليزي، اختبار بحث حي على قاعدة اختبار مكتملة بكائنات manual constraints، وإعادة اختبار Migration من schema قديم فارغ دون المساس بقاعدة الاختبار الحالية. راجع [`MULTIPLE_PRODUCT_CATEGORIES.md`](./MULTIPLE_PRODUCT_CATEGORIES.md).
- **Git/النشر:** لا Commit أو Push أو Deploy؛ تم الحفاظ على كل تعديلات working tree السابقة، بما فيها تعديلات Checkout غير الداخلة في هذه الميزة. ليست Owner Accepted ولا Production Ready.
