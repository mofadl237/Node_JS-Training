# إسناد المنتج إلى أكثر من قسم

**الحالة:** التنفيذ موجود في الـ working tree، والاختبارات الآلية المحددة نجحت. لم يُنشر التغيير ولم يُقبل من المالك.

## المراجعة قبل التنفيذ

قبل التغيير كان `Product` يحتفظ بـ `primarySubcategoryId` واحد فقط. شاشة Dashboard لم تكن تدعم اختيار عدة أقسام، كما أن قوائم الأقسام كانت تعتمد على القسم الفرعي الأساسي وحده. البحث العام كان يعيد هوية المنتج مرة واحدة، لكنه لم يكن يمثل عضوية المنتج في عدة أقسام.

## التصميم والتنفيذ

- أُضيفت علاقة صريحة `ProductCategory(productId, categoryId)` بمفتاح أساسي مركب وفهرس على `categoryId, productId`. لا تُنشأ نسخة أخرى من المنتج.
- بقي `primarySubcategoryId` كما هو للتوافق والـ breadcrumb. يجب أن يظل تصنيف هذا القسم الفرعي ضمن `categoryIds`؛ الـ API يرفض علاقة تناقض ذلك، والواجهة تضيفه تلقائيًا عند تغيير القسم الفرعي وتمنع إزالته.
- تنشئ الـ Migration الجدول ومفاتيح الحذف المتسلسل، ثم تعبئ علاقات المنتجات القديمة من `Product.primarySubcategoryId` عبر `Subcategory.categoryId`. `ON CONFLICT DO NOTHING` يجعل إعادة تنفيذ الـ backfill آمنة ولا تكرر العلاقة.
- يقبل Product Create/Update قائمة `categoryIds`، ويتحقق من وجود جميع الأقسام ومن عدم فراغ القائمة، ويحفظ العلاقات ضمن Transaction. الطلبات القديمة التي لا ترسل القائمة تحتفظ بتوافقها؛ وCSV import يربط المنتج بتصنيف قسمه الأساسي.
- تستخدم قوائم المتجر شرط `EXISTS` للعلاقة بدل JOIN مضاعف، وتُحسب أعداد المنتجات الفريدة. يظل البحث والتفاصيل مرتبطين بهوية Product واحدة، ولا تتغير روابط المنتج أو بياناته أو حزمته/سعره.
- الأقسام الإضافية للعرض فقط. يظل القسم الأساسي هو المرجع لقواعد الشحن والدفع، ويشترط ظهور المنتج أن يكون القسم الأساسي والفرعي نشطين.
- أُضيفت في Dashboard قائمة متعددة قابلة للبحث، تعرض المختار وتتيح إزالة التصنيفات الإضافية، مع رسائل AR/EN وترطيب بيانات Edit.

## الملفات المرتبطة بالتنفيذ

- **Database/Backend:** `backend/prisma/schema.prisma`, `backend/prisma/migrations-manual/20261213_multiple_product_categories.sql`, `backend/scripts/generate-modules.ts`, `backend/src/config/swagger.ts`, `backend/src/modules/module-metadata.ts`.
- **Product/API/import:** `backend/src/modules/product/{service.ts,types.ts,validation.ts}`, `backend/src/modules/productImport/{service.ts,validation.ts}`.
- **Storefront:** `backend/src/modules/store/{categories/service.ts,products/list.ts}`, `frontend/lib/server/storefrontTags.ts`.
- **Dashboard:** `frontend/components/Dashboard/Products/Form/{ProductCategoryMultiSelect.tsx,ProductSubcategorySelect.tsx,ProductSettingsFields.tsx,productFormLabels.ts}`, `frontend/hooks/useProductForm.ts`, `frontend/interface/{dashboard.ts,index.ts}`, `frontend/lib/{productFormValues.ts,server/adminQueries.ts}`, `frontend/validation/{adminProduct.ts,adminProductForm.ts,index.ts}`, `frontend/messages/{ar.json,en.json}`.
- **Tests:** `backend/tests/{unit/product-multiple-categories.test.ts,integration/product-multiple-categories.test.ts}`؛ `frontend/tests/{productFormValues.test.ts,fixtures/productReadinessFixtures.ts}`.

## تشغيل الميزة على قاعدة موجودة

بعد أخذ نسخة احتياطية، شغّل `npm run db:product-categories` من `backend` على قاعدة التطبيق قبل تشغيل النسخة الجديدة. الأمر يضيف جدول الربط ويملأه بأقسام المنتجات الحالية، ويمكن تكراره. على قاعدة التطوير المحلية تم ربط ١١ منتجًا وبقيت الـ١٩ عبوة، وعادت طلبات المنتجات والأقسام بنجاح.

## سجل الاختبار الأولي قبل إصلاح قاعدة التطوير

- قاعدة الاختبار المحلية المعزولة: `om_eman_multi_category_test_20261214193119` على `localhost:5432`؛ لم تُستخدم قاعدة `om_eman` أو أي Production DB.
- في بداية التحقق كانت قاعدة الاختبار تحتوي Product واحدًا وعلاقة واحدة. أُعيد تشغيل الـ Migration عليها بنجاح، وظل عدد العلاقات واحدًا. اختبارات التكامل تنظف بياناتها الخاصة، مع بقاء fixture العلاقة السابق.
- لم يُنفّذ `db push` على قاعدة بيانات المشروع أو Production. أُوقف إعداد schema قديم تجريبي قبل التطبيق لأن Prisma كشف أن جدول العلاقات يحوي صفًا؛ لم يُستخدم `--accept-data-loss` ولم تُحذف بيانات الاختبار.
- اختبار التكامل الخاص بالميزة: **1/1 PASS** على قاعدة الاختبار؛ شمل الإسناد لثلاثة أقسام، إضافة رابع، إزالة إضافي، رفض فقد تصنيف القسم الأساسي، ظهور منتج واحد في كل قائمة، تحديث السعر، pagination، تعطيل/حذف تصنيف، وإخفاء المنتج غير النشط.
- Backend unit tests: **31 ملفًا / 264 اختبارًا PASS**. Frontend tests: **31 ملفًا / 179 اختبارًا PASS**. Backend وFrontend TypeScript checks وPrisma schema validation نجحت.
- فحص مصدر البحث يؤكد أن SQL يجمع النتائج حسب Product ID وأن إثراء البطاقات يستخدم `EXISTS`. لم يُشغّل اختبار بحث API حي: دالة `search_products` غير مثبتة في قاعدة الاختبار الحالية.
- لم يُنفّذ اختبار متصفح أو تحقق بصري لـ Create/Edit أو AR/EN. البناء الإنتاجي لا يثبت وحده سلوك المتصفح؛ راجع نتيجة build والـ lint النهائية في `PROGRESS.md`.
- `npm run lint` لا يملك أخطاء، لكن تبقى تحذيرات React Hook Form في شاشتي Category/Subcategory وتحذيرات imports قديمة في `HeaderNavLinks`. لا تُعالج هذه التحذيرات غير المرتبطة هنا.

**لا Commit أو Push أو Deploy.** تبقى التغييرات غير منشورة، ويلزم اختبار متصفح/بحث حي على إعداد اختبار مكتمل قبل ادعاء التحقق الشامل.
