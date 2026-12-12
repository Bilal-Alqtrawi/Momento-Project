# المرحلة 04 · حالات الكرت + كرت الدعوة

**الموديل:** sonnet.

## اقرأ
- `design/screens/Dashboard.dc.html`: الـ `<article>` جوا `sc-for cards`، والسكربت كامل (فيه `ST` وأزرار كل حالة)
- `design/screens/M-Dashboard.dc.html`: كرت واحد بس من الكروت الأفقية
- `src/lib/types.ts` (`InvitationCard`)، و`src/lib/format.ts` (`formatShortDate`، `formatNumber`)، و`src/components/ui/index.ts`

## المهام
1. **`components/account/cardState.ts`** (بدون JSX):
   - `CardView = InvitationStatus | 'expiring'`، و`cardView(card, settings, now)`: الـ memory بتصير expiring إذا باقي `memoryWarnDays` أو أقل
   - `BoardTab` و`TAB_OF`: stopped بتروح لتبويب trial، وexpiring وexpired بيروحوا لتبويب memory
   - `cardBadge(view)`: النص وtone الـ Badge. المسودة **neutral** (مش برتقالي)، وlocked neutral، وexpired "انتهت الذكرى" error
   - `cardMeta(card, view, settings)`: السطر الرمادي، والأرقام محسوبة: "باقي 3 مشاهدات"، "بتنتهي بعد 20 يوم"
   - `cardActions(card, view, settings)`: بيرجّع `[primary, secondary]`، وكل واحد `{ label, short?, href?, action?: 'copy' | 'delete', variant }`، حسب السكربت بالـ dc.html. "تعديل" و"كمّل التعبئة" بيروحوا على `/create/:id`، والدفع على `/checkout/new?invitation=:id&type=…` مع `TODO(backend)`. والمبلغ بزر التمديد من `settings.memoryExtensionPrice`
2. **`CardThumb.tsx`:** خلفية من `shade.bg` ولون الأسماء من `shade.main` والخط من `shade.accent`. هاي ألوان داتا، فالـ inline style مسموح هون. الأسماء بـ `font-display`.
3. **`InvitationCard.tsx`** (client، عشان النسخ والحذف):
   - `layout="grid"`: متل الـ article بالديسكتوب: الصورة 230px، والشارة `start-3 top-3`، والعنوان، والسطر، والمشاهدات بأيقونة عين، و`ProgressBar` للتجريبي والمتوقف، وزرّين
   - `layout="row"`: متل الجوال: صورة 56×80، والشارة (للتجريبي "تجريبية · 7/10")، وزر واحد بالنص القصير
   - الحذف بيفتح `Sheet` للتأكيد وبينادي `deleteDraft`
4. **صفحة تجريبية مؤقتة** على `/dev` (أو قسم فيها) بتعرض الكروت السبعة بالشكلين، عشان المراجعة.

## خلص لما
- الحالات الثمانية بتطلع صح بالشكلين، وtypecheck بيمرق
