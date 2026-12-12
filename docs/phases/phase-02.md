# المرحلة 02 · مكونات UI جديدة

**الموديل:** sonnet. مكونات عامة رح تنستخدم بكل الحساب والمنظّم والإدارة، فلازم تكون نظيفة.

## اقرأ
- `src/components/ui/index.ts` و `Button.tsx` و `Badge.tsx` و `Segmented.tsx` (عشان الأسلوب)
- `src/app/ui-kit/page.tsx` و `demos.tsx`
- `src/app/globals.css`: بلوك `@theme` بس (أول 110 سطر تقريباً)

## المهام
1. **`Button`:** صدّر `type ButtonVariant`، وزيد variant `warning` (`bg-warning text-white`) و `danger-solid` (`bg-error text-white`) مع hover مناسب.
2. **`@theme`:** زيد `--shadow-card-sm: 0 14px 30px rgb(78 2 51 / 0.06);` (ظل كروت الحساب).
3. **مكونات جديدة بـ `components/ui`** وصدّرها من `index.ts`:
   - `Tabs`: تبويبات بعدّاد. props: `items: {value,label,count?}[]`، `value`، `onChange`، `label`، `variant: 'line' | 'pill'`. `line` للكمبيوتر (خط تحت 3px plum)، و`pill` للجوال (حبوب بتسكرول أفقي). `role="tablist"`/`tab` و`aria-selected`، والأسهم يمين ويسار بتنقّل (انتبه إنه RTL).
   - `ProgressBar`: `value`، `max`، `label` (لـ `aria-label`)، `tone: 'orange' | 'error' | 'plum'`، `track: 'light' | 'on-plum'`. `role="img"`.
   - `CopyButton`: بينسخ نص، وبيعرض "تم النسخ ✓" ثانيتين، مع `aria-live="polite"`. بياخد نفس props الـ Button (variant، size).
   - `StarRating`: 5 نجوم `role="radiogroup"`، كل نجمة `role="radio"` و`aria-label="3 من 5"`، والنجمة 40px.
   - `Checkbox`: label و input بـ `accent-plum`، والمربع 18px، وبيقبل `description` اختياري.
4. **`/ui-kit`:** زيد قسم لكل مكون وللـ variants الجديدة. اللي بدو state يروح على `demos.tsx`.

## ما تعمل
- ما تلمس صفحات تانية غير `/ui-kit`.

## خلص لما
- typecheck بيمرق، وكل مكون ظاهر على `/ui-kit`
