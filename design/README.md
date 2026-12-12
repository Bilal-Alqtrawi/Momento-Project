# دليل التصميم — Momento

كل شاشة ملف `screens/<اسم>.dc.html` (HTML + CSS داخل الملف). افتح الملف واقرأ الـ markup والـ styles كمرجع بصري دقيق: الألوان، المسافات، الخطوط، النصوص. الملفات بتحتاج بيئة Claude Design لتشتغل تفاعلياً، فاعتبرها **مرجع**، مش كود للنسخ.

**أسرع طريقة تشوف الشاشة:** صورتها في `screenshots/<اسم>.jpg` (الشاشات الطويلة مقسومة `part1`, `part2`…). الصور مأخوذة بدون خطوط Google وبدون اللوغو، فالخطوط الحقيقية والألوان الدقيقة خدها من ملف الـ `.dc.html`.

الشاشات اللي اسمها يبدأ بـ `M-` هي نسخة الجوال (عرض 390). الباقي ديسكتوب (عرض 1440).


## صفحة الهبوط

| الملف · الصورة | العنوان | المقاس |
|---|---|---|
| `screens/Main.dc.html` · `screenshots/Main*` | صفحة الهبوط (1 من 2) | 1440×5800 |
| `screens/Options.dc.html` · `screenshots/Options*` | خيارات الأقسام | 1440×5500 |
| `screens/Main-2.dc.html` · `screenshots/Main-2*` | صفحة الهبوط (2 من 2) | 1440×6300 |

## رحلة العميل

| الملف · الصورة | العنوان | المقاس |
|---|---|---|
| `screens/Gallery.dc.html` · `screenshots/Gallery*` | 0. معرض الدعوات | 1440×2000 |
| `screens/Preview.dc.html` · `screenshots/Preview*` | 1. معاينة القالب | 1440×1000 |
| `screens/SimpleEditor.dc.html` · `screenshots/SimpleEditor*` | 2. المحرر السهل · العميل | 1440×960 |
| `screens/Package.dc.html` · `screenshots/Package*` | 3. مراجعة ونشر | 1440×1200 |
| `screens/Signup.dc.html` · `screenshots/Signup*` | 4. إنشاء حساب | 1440×1100 |
| `screens/Checkout.dc.html` · `screenshots/Checkout*` | 5. الدفع | 1440×1000 |
| `screens/Success.dc.html` · `screenshots/Success*` | 6. تم النشر (مدفوع) | 1440×1100 |
| `screens/Flow.dc.html` · `screenshots/Flow*` | فلو إنشاء الدعوة | 1440×1420 |
| `screens/EditorBlank.dc.html` · `screenshots/EditorBlank*` | المحرر المتقدم · بطاقة فاضية (منظّم فقط) | 1440×960 |
| `screens/PayFailed.dc.html` · `screenshots/PayFailed*` | 5ب. الدفع ما تم | 1440×1000 |
| `screens/Success-Trial.dc.html` · `screenshots/Success-Trial*` | 6ب. تم النشر التجريبي | 1440×1100 |
| `screens/PayPending.dc.html` · `screenshots/PayPending*` | 5ج. بانتظار تأكيد الدفع (دفع محلي) | 1440×1000 |
| `screens/Editor.dc.html` · `screenshots/Editor*` | المحرر المتقدم · المنظّم (بيصمم لزبائنه) | 1440×960 |

## صفحة الضيف

| الملف · الصورة | العنوان | المقاس |
|---|---|---|
| `screens/Guest.dc.html` · `screenshots/Guest*` | الدعوة التفاعلية · الغلاف ثم التفاصيل | 1440×1000 |
| `screens/Memory.dc.html` · `screenshots/Memory*` | قبل الفرح · يوم الفرح · الذكرى | 1440×1060 |
| `screens/Guest-Desktop.dc.html` · `screenshots/Guest-Desktop*` | الدعوة على الكمبيوتر (اضغط الغلاف) | 1440×900 |
| `screens/Guest-Desktop-Full.dc.html` · `screenshots/Guest-Desktop-Full*` | الدعوة على الكمبيوتر · كاملة | 1440×1500 |
| `screens/GuestStates.dc.html` · `screenshots/GuestStates*` | حالات خاصة · تحميل · رابط غلط · ذكرى منتهية · معاينة الواتساب | 1440×1000 |

## حساب العميل

| الملف · الصورة | العنوان | المقاس |
|---|---|---|
| `screens/Dashboard.dc.html` · `screenshots/Dashboard*` | بطاقاتي · لوحة العميل | 1440×1800 |
| `screens/Guests.dc.html` · `screenshots/Guests*` | أسماء الضيوف وروابطهم | 1440×1100 |
| `screens/Points.dc.html` · `screenshots/Points*` | النقاط والإحالة | 1440×1240 |
| `screens/Org.dc.html` · `screenshots/Org*` | لوحة المنظّم | 1440×1300 |
| `screens/MemoryPhotos.dc.html` · `screenshots/MemoryPhotos*` | صور الفرح للذكرى · التمديد | 1440×1000 |
| `screens/OrgCheckout.dc.html` · `screenshots/OrgCheckout*` | المنظّم · شراء رصيد | 1440×1000 |
| `screens/Account.dc.html` · `screenshots/Account*` | حسابي | 1440×1250 |

## نسخة الجوال

| الملف · الصورة | العنوان | المقاس |
|---|---|---|
| `screens/M-Landing.dc.html` · `screenshots/M-Landing*` | صفحة الهبوط · 1 | 390×2200 |
| `screens/M-Landing-2.dc.html` · `screenshots/M-Landing-2*` | صفحة الهبوط · 2 | 390×3000 |
| `screens/M-Gallery.dc.html` · `screenshots/M-Gallery*` | المعرض | 390×1250 |
| `screens/M-Editor.dc.html` · `screenshots/M-Editor*` | المحرر السهل | 390×844 |
| `screens/M-Review.dc.html` · `screenshots/M-Review*` | مراجعة ونشر | 390×960 |
| `screens/M-Dashboard.dc.html` · `screenshots/M-Dashboard*` | بطاقاتي | 390×844 |
| `screens/M-Guests.dc.html` · `screenshots/M-Guests*` | أسماء الضيوف | 390×844 |
| `screens/M-Invite.dc.html` · `screenshots/M-Invite*` | الدعوة · الغلاف ثم التفاصيل (اضغط) | 390×844 |
| `screens/M-Invite-Full.dc.html` · `screenshots/M-Invite-Full*` | الدعوة من جوا · كاملة | 390×1500 |
| `screens/M-Account.dc.html` · `screenshots/M-Account*` | حسابي | 390×844 |
| `screens/M-Preview.dc.html` · `screenshots/M-Preview*` | معاينة القالب | 390×844 |
| `screens/M-Signup.dc.html` · `screenshots/M-Signup*` | إنشاء حساب | 390×940 |
| `screens/M-Checkout.dc.html` · `screenshots/M-Checkout*` | الدفع | 390×844 |
| `screens/M-Success.dc.html` · `screenshots/M-Success*` | تم النشر | 390×960 |
| `screens/M-Points.dc.html` · `screenshots/M-Points*` | النقاط | 390×844 |
| `screens/M-Org.dc.html` · `screenshots/M-Org*` | لوحة المنظّم | 390×844 |
| `screens/M-PayFailed.dc.html` · `screenshots/M-PayFailed*` | الدفع ما تم | 390×844 |
| `screens/M-PayPending.dc.html` · `screenshots/M-PayPending*` | بانتظار الدفع | 390×844 |
| `screens/M-Success-Trial.dc.html` · `screenshots/M-Success-Trial*` | نشر تجريبي | 390×900 |

## لوحة الإدارة

| الملف · الصورة | العنوان | المقاس |
|---|---|---|
| `screens/Admin-TemplateEditor.dc.html` · `screenshots/Admin-TemplateEditor*` | تصميم قالب جديد (الإدارة) | 1440×960 |
| `screens/Admin.dc.html` · `screenshots/Admin*` | نظرة عامة | 1440×1100 |
| `screens/Admin-Templates.dc.html` · `screenshots/Admin-Templates*` | القوالب | 1440×1260 |
| `screens/Admin-Requests.dc.html` · `screenshots/Admin-Requests*` | طلبات التصميم الخاص | 1440×900 |
| `screens/Admin-Orders.dc.html` · `screenshots/Admin-Orders*` | الطلبات والمدفوعات | 1440×1000 |
| `screens/Admin-Users.dc.html` · `screenshots/Admin-Users*` | المستخدمين | 1440×1000 |
| `screens/Admin-Rewards.dc.html` · `screenshots/Admin-Rewards*` | النقاط والمكافآت | 1440×900 |
| `screens/Admin-Music.dc.html` · `screenshots/Admin-Music*` | مكتبة الموسيقى | 1440×900 |
| `screens/Admin-Settings.dc.html` · `screenshots/Admin-Settings*` | الإعدادات والأسعار | 1440×1100 |
| `screens/Admin-Reviews.dc.html` · `screenshots/Admin-Reviews*` | آراء العملاء | 1440×900 |
| `screens/Admin-Texts.dc.html` · `screenshots/Admin-Texts*` | النصوص الجاهزة | 1440×900 |

## الهوية والمكونات

| الملف · الصورة | العنوان | المقاس |
|---|---|---|
| `screens/Identity.dc.html` · `screenshots/Identity*` | الألوان والخطوط والمكونات | 1440×1500 |
