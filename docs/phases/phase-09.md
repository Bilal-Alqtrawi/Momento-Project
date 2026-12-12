# المرحلة 09 · حسابي

**الموديل:** haiku. فورمات بمكونات جاهزة.

## اقرأ
- `design/screens/Account.dc.html` و`M-Account.dc.html`
- `src/components/ui/Field.tsx` و`Checkbox.tsx` و`Sheet.tsx`، و`src/lib/types.ts` (`Me`)

## المهام
1. **mock:** وسّع `Me` بـ `phone` و`email` و`authProvider: 'google' | 'apple' | 'password'` و`notificationPrefs`، وزيد `updateMe` و`signOut` و`deleteAccount`، كلهم `TODO(backend)`.
2. **الصفحة `app/account/settings/page.tsx`:**
   - البيانات الشخصية: الاسم، رقم الواتساب (`dir="ltr"` و`inputMode="tel"`)، والإيميل، و"حفظ التغييرات" مع رسالة نجاح
   - طريقة الدخول: كرت "مربوط بحساب Google" وشارة "مفعّل"، ورابط "أضف كلمة مرور كمان"
   - إشعارات الواتساب: 4 `Checkbox` بالنصوص الحرفية. رقم "8 مشاهدات" من `trialReminderAt`
   - تسجيل الخروج
   - حذف الحساب: كرت بإطار أحمر، والزر `danger` بيفتح `Sheet` تأكيد فيه النص الحرفي
3. **الجوال:** حسب `M-Account`.

## ما تعمل
- ما في دخول برمز واتساب (مرفوض).

## خلص لما
- typecheck بيمرق
