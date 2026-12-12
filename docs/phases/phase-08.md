# المرحلة 08 · النقاط والإحالة

**الموديل:** haiku. صفحة عرض، والمكونات كلها جاهزة من المراحل 02 و03.

## اقرأ
- `design/screens/Points.dc.html` و`M-Points.dc.html`
- `src/components/ui/index.ts`، و`src/lib/mock.ts` (`Settings` و`getMe`)

## المهام
1. **mock:** `getPointsLedger()` ترجّع 5 أسطر متل التصميم (`{ id, initials, reason, createdAt, delta, status: 'confirmed' | 'pending' }`)، و`requestReward(kind: 'freeInvitation' | 'cash')`. الاثنين `TODO(backend)`.
2. **الصفحة `app/account/points/page.tsx`:**
   - كرت النقاط الكبير (`bg-shine`): "9 / 15"، و`ProgressBar`، و"باقي 6 دعوات منشورة…"، والأرقام من `pointsForReward`
   - رابط الإحالة `momento.app/r/{referralCode}` مع `CopyButton`، وأزرار واتساب وإنستغرام ومشاركة، والملاحظة حرفياً
   - اختيار المكافأة: كرتين `role="radiogroup"`، دعوة مجانية ومكافأة مالية (`rewardCash` ₪). زر الاستبدال مقفول تحت الحد، ومكتوب عليه "باقي N"
   - سجل النقاط: شارة "مؤكدة" success و"بتنحسب لما يدفع" warning. التاريخ بأسماء الأشهر الشامية من `format.ts`
3. **الجوال:** حسب `M-Points`.

## ما تعمل
- ما في نقاط على النشر التجريبي، وما في تفاصيل عن مين الصديق. الحروف الأولى بس.

## خلص لما
- typecheck بيمرق، والصفحة مطابقة للتصميم بالشكلين
