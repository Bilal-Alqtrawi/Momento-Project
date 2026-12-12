# المرحلة 10 · صور الذكرى والتمديد

**الموديل:** sonnet. فيها رفع ملفات وحدود.

## اقرأ
- `design/screens/MemoryPhotos.dc.html` (ما إلها نسخة جوال، اعملها responsive)
- `src/lib/mock.ts` (`Settings`، `MY_CARDS`)، و`src/components/account/cardState.ts`

## المهام
1. **mock:** `getMemoryPhotos(id)` و`uploadMemoryPhoto(id, file)` و`removeMemoryPhoto` و`setMemoryThanks`، كلهم `TODO(backend)`.
2. **الصفحة `app/account/i/[id]/memory/page.tsx`:** حسب الـ dc.html:
   - منطقة رفع (ضغط وسحب وإفلات). صور بس، وحجم لحد `maxUploadMb`، وعدد لحد `maxMemoryPhotos`. رسائل الخطأ حرفية أو بنفس الأسلوب
   - شبكة الصور مع حذف (`aria-label`) وعدّاد "12 من 30"
   - نص الشكر إذا موجود بالتصميم
   - كرت التمديد: "بتنتهي بـ{تاريخ}"، والزر بـ `memoryExtensionPrice` بيروح للدفع بنوع `memoryExtension`
3. هاي الصفحة الوحيدة اللي بتتعدّل بعد القفل. إذا الدعوة مش `locked` أو `memory`، اعرض رسالة بدل الصفحة.

## خلص لما
- الرفع والحذف شغّالين على الـ mock (`URL.createObjectURL`)، وtypecheck بيمرق
