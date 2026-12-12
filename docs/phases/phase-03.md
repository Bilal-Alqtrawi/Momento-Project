# المرحلة 03 · إطار الحساب (للعميل والمنظّم)

**الموديل:** sonnet.

## اقرأ
- `design/screens/Dashboard.dc.html`: بس `<aside>` (الشريط الجانبي)
- `design/screens/M-Dashboard.dc.html`: بس `<header>` و `<nav>` تحت
- `design/screens/Org.dc.html`: بس `<aside>` (فيه شارة "حساب منظّم" وروابط مختلفة)
- `src/components/ui/Logo.tsx`، و`src/lib/mock.ts` (بس `getMe` و`getSettings`)، و`src/lib/i18n.ts` (بلوك `ACCOUNT`)

## المهام
1. **`components/account/nav.ts`:** روابط كل نوع حساب:
   - customer: بطاقاتي `/account`، معرض الدعوات `/templates`، النقاط والإحالة `/account/points`، حسابي `/account/settings`
   - organizer: دعوات زبائني `/org`، معرض الدعوات `/templates`، الرصيد والمشتريات `/org/credit`، النقاط والإحالة `/account/points`، حسابي `/account/settings`
   - كل رابط إله أيقونة SVG من الـ dc.html (`aria-hidden`)
2. **`AccountSidebar.tsx`:** `hidden lg:flex`، عرضه 260px، `bg-hero`. اللوغو، وتحته شارة "حساب منظّم" للمنظّم بس، وبعدين الروابط والرابط الحالي `aria-current="page"` (client صغير بـ `usePathname`). تحت: كرت النقاط بـ `ProgressBar` (`track="on-plum"`) و"شارك رابطك ←".
3. **`AccountTabBar.tsx`:** `lg:hidden`، ثابت تحت، و4 روابط بالأسماء القصيرة. للمنظّم بيصير: زبائني، المعرض، الرصيد، حسابي.
4. **`AccountHeader.tsx` (جوال):** اللوغو، وعنوان الصفحة، وزر + دائري (`aria-label`). بيستقبل `title` و`action`.
5. **`AccountShell.tsx`:** بيجمعهم وبياخد `me` و`settings`. فيه `main` بـ `min-w-0 flex-1` وpadding من الـ dc.html، و`pb-28` على الجوال.
6. **`app/account/layout.tsx`** و**`app/org/layout.tsx`:** كل واحد بيستخدم `AccountShell`. ضيف `TODO(backend)` للتحويل: إذا ما في جلسة يروح على `/signup`، وإذا نوع الحساب غلط يروح على لوحته.
7. **`app/account/page.tsx` و`app/org/page.tsx`:** مؤقتاً عنوان بس، عشان تشوف الإطار. خلي `getMe` يقبل باراميتر تجريبي، أو اعمل `getOrgMe()` بـ mock: "استوديو لمسة"، organizer، رصيد 2 من 20.

## خلص لما
- `/account` و`/org` بيفتحوا بالإطار الصح على 390 و1440
- typecheck بيمرق
