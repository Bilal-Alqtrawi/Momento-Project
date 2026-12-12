# المرحلة 05 · صفحة بطاقاتي كاملة

**الموديل:** sonnet.

## اقرأ
- `design/screens/Dashboard.dc.html`: كل الـ `<main>` (العنوان، والأرقام، والتبويبات، وقسم التقييم)
- `design/screens/M-Dashboard.dc.html`: كرتين الأرقام والحبوب
- `src/components/account/cardState.ts`، و`InvitationCard.tsx`، و`AccountHeader.tsx`
- `src/app/account/page.tsx`

## المهام
1. **`DashboardHeader`:** "أهلاً {name}" والسطر، وزر "دعوة جديدة" `ButtonLink href="/templates"`. على الجوال بيختفي، لأنه بالهيدر.
2. **`StatsRow`:** كمبيوتر 5 أرقام، والأخير `bg-shine`. جوال رقمين: المشاهدات والنقاط. **احسب من الداتا:** الكل = عدد الكروت، منشورة = live + locked، تجريبية = trial + stopped. (التصميم كاتب 6 غلط.)
3. **`InvitationBoard`** (client): `Tabs` (line على الكمبيوتر وpill على الجوال، والتبويبات الستة كلها حتى "يوم الفرح" على الجوال)، وشبكة `repeat(auto-fill,minmax(250px,1fr))` بالكمبيوتر، وقائمة صفوف بالجوال. التبويب بينحفظ بـ `?tab=`.
4. **الحالة الفاضية:** إذا ما في كروت، بتطلع رسالة لطيفة وزر للمعرض. وإذا التبويب فاضي، سطر قصير.
5. **`ReviewPrompt`** (client): بيطلع إذا في كرت `memory` و`!reviewed`. فيه `StarRating` وtextarea بـ `inputBase` و`Checkbox` للموافقة، و"إرسال التقييم" بينادي `submitReview`، وبعدها الرسالة الخضرا من الـ dc.html. الإرسال بدون نجوم ممنوع.
6. **`loading.tsx`:** هياكل بنفس أحجام الكروت بـ `bg-surface`، وبدون حركة إذا "تقليل الحركة".
7. **metadata:** `title: 'بطاقاتي'`، `robots: { index: false }`.

## خلص لما
- الصفحة على 1440 بتشبه `Dashboard.jpg` وعلى 390 بتشبه `M-Dashboard.jpg` (افتح الصورتين هون بس للمقارنة)
- typecheck بيمرق
