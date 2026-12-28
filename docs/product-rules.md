# Momento — قواعد المنتج المعتمدة (ملخّص ملف التسليم)

المرجع الكامل: ملف التسليم للمبرمجين وملحق القرارات v1.1 على Claude (روابطهم بآخر الملف). هاد الملخص هو المعتمد للكود لحد ما ينزل نسخة أحدث.

## الأدوار

| الدور | شو بيقدر يعمل | شو ما بيقدر |
|---|---|---|
| زائر (بدون حساب) | يتصفح المعرض، يعبّي دعوة بالمحرر السهل، المسودة بتنحفظ على جهازه | ينشر أو يدفع (التسجيل بيصير عند النشر أو الدفع) |
| عميل | المحرر السهل، النشر التجريبي والمدفوع، الضيوف، النقاط، صور الذكرى، التقييم | المحرر المتقدم والبطاقة الفاضية |
| منظّم | كل اللي عند العميل + المحرر المتقدم + البطاقة الفاضية + رصيد دعوات بالباقات | ما في قيود إضافية. ما بنسأله لمين الدعوة |
| إدارة | القوالب (محرر قوالب)، طلبات التصميم الخاص، الطلبات والمدفوعات، المستخدمين، المكافآت، الموسيقى، آراء العملاء، النصوص الجاهزة، الإعدادات | — |

الضيف ما إله حساب. بيفتح رابط الدعوة وبس، وما بنسجّل مين فتح.

## خريطة الشاشات والمسارات (مقترحة)

| الشاشة | ديسكتوب | جوال | المسار |
|---|---|---|---|
| الهبوط | Main + Main-2 | M-Landing + M-Landing-2 | `/` |
| معرض الدعوات | Gallery | M-Gallery | `/templates` |
| معاينة القالب | Preview | M-Preview | `/templates/:slug` |
| المحرر السهل | SimpleEditor | M-Editor | `/create/:draftId` |
| مراجعة ونشر | Package | M-Review | `/create/:draftId/review` |
| إنشاء حساب | Signup | M-Signup | `/signup` |
| الدفع | Checkout | M-Checkout | `/checkout/:orderId` |
| الدفع ما تم | PayFailed | M-PayFailed | `/checkout/:orderId/failed` |
| بانتظار تأكيد الدفع | PayPending | M-PayPending | `/checkout/:orderId/pending` |
| تم النشر (مدفوع) | Success | M-Success | `/i/:slug/published` |
| تم النشر التجريبي | Success-Trial | M-Success-Trial | `/i/:slug/trial` |
| الدعوة للضيف | Guest, Guest-Desktop(-Full) | M-Invite(-Full) | `/i/:slug` و `/i/:slug/:guestSlug` ✅ مبنية |
| مراحل الدعوة / الذكرى | Memory | — | نفس رابط الدعوة |
| حالات خاصة للضيف | GuestStates | — | تحميل، 404، ذكرى منتهية ✅ مبنية |
| بطاقاتي | Dashboard | M-Dashboard | `/account` |
| أسماء الضيوف | Guests | M-Guests | `/account/i/:id/guests` |
| صور الذكرى | MemoryPhotos | — | `/account/i/:id/memory` |
| النقاط والإحالة | Points | M-Points | `/account/points` |
| حسابي | Account | M-Account | `/account/settings` |
| لوحة المنظّم | Org | M-Org | `/org` |
| الرصيد والمشتريات (الرصيد، سجل الشراء، الباقات) | — | — | `/org/credit` |
| شراء رصيد | OrgCheckout | — | `/org/credit/checkout` |
| المحرر المتقدم | Editor | — | `/org/editor/:id` |
| بطاقة فاضية | EditorBlank | — | `/org/editor/new` |
| الإدارة | Admin, Admin-* | — | `/admin/...` (للكمبيوتر بس) |

`Options` و `Flow` لوحات مراجع تصميم، مش شاشات.

## نموذج البيانات (الأساسي)

- **User**: name, phone (واتساب), email, authProvider, type (`customer` | `organizer`), referralCode, notificationPrefs.
- **Invitation**: ownerId, templateId, shadeId, slug (فريد، بيتثبّت بعد أول نشر), status, lang (`ar` | `both`), coverMode (`opening` | `photo`), openingId أو openingCustom, coverImage + focusX/focusY/zoom/overlay, fields (كل نص `{ar, en}`), eventDate, eventTime, venue, address, mapUrl, showCountdown, showMapButton, guestNote, trackId أو customAudio, musicOn, viewsTotal, memoryUntil.
- **Guest**: invitationId, title (لقب), name, guestSlug. الحد 50 اسم بالسعر. كل اسم = دعوة وحدة، وما بنسأل عن عدد الأشخاص.
- **Template**: name, description, occasions[], style, tags[], status (`draft` | `live` | `hidden`), featured, animatedCover, shades[3], layout, sortOrder.
- **Track**: title, kind, duration, fileUrl, visible, uses.
- **Order**: userId, type (`invitation` | `extraNames` | `orgPack` | `memoryExtension` | `pointsInvitation`), amount, method (`card` | `wallet` | `local` | `points`), status (`pending` | `paid` | `failed`). **ما في `refunded`.**
- **OrgCredit**: userId, balance, purchases[]. كل نشر من منظّم بيخصم 1.
- **PointsLedger**: userId, delta, reason, sourceInvitationId, createdAt.
- **RewardRequest**: kind (`freeInvitation` | `cash`), status (`pending` | `contacted` | `paid` | `rejected` | `active`).
- **MemoryPhoto** (حد 30)، **Review** (stars, text, consent, status, pinned)، **CustomRequest** (status: new → contacted → in_progress → delivered، التسليم = رابط الدعوة)، **ReadyText** (category: opening | intro | closing | guestNote | whatsapp، ar/en)، **Settings** (سجل واحد).

## الأسعار والإعدادات الابتدائية (كلها قابلة للتعديل من إعدادات الإدارة)

| الإعداد | القيمة |
|---|---|
| سعر الدعوة | 60 ₪ |
| أسماء مشمولة | 50 اسم |
| أسماء إضافية | 10 ₪ لكل 10 أسماء، ويمكن شراء أكثر من حزمة للدعوة نفسها |
| حد المشاهدات للنشر التجريبي | 10 مشاهدات (تذكير عند 8) |
| مدة صفحة الذكرى | 12 شهر، والتمديد 10 ₪ للسنة |
| باقات المنظّم | 20 = 800 ₪، 50 = 1,750 ₪، 100 = 3,000 ₪ |
| النقاط | نقطة لكل دعوة **مدفوعة** جاية من رابط الإحالة أو من "صمّم دعوتك مع Momento" بأسفل الدعوة |
| المكافأة | 15 نقطة = دعوة مجانية (رصيد) أو مكافأة مالية 60 ₪ (الإدارة بتتواصل واتساب وبتحوّل يدوي) |
| التصميم الخاص | يبدأ من 150 ₪ |
| صور الذكرى | 30 صورة |
| الملفات | صور وصوت لحد 10 ميغا |

## المحرر السهل (للعميل)

قالب جاهز + 5 أقسام بس، ومعاينة حيّة جنبه:
1. **الغلاف**: فاتحة بدون صورة (فواتح جاهزة أو نص خاص) أو صورة (نقطة تركيز، تكبير 100–200%، تعتيم 0–85%).
2. **الأسماء**: العروس، العريس، سطر العائلات (اختياري).
3. **الموعد والمكان**: التاريخ، الوقت، القاعة، العنوان، رابط Google Maps، إظهار العد التنازلي وزر الموقع، وبرنامج الحفل (اختياري: وقت ونص لكل فقرة، لحد 8 فقرات).
4. **النص**: الافتتاحية والختام وملاحظة للضيوف، مع نصوص جاهزة من `ReadyText`.
5. **الموسيقى**: من المكتبة أو MP3/M4A لحد 10 ميغا، أو بدون.

فوق: اسم القالب وزر "بدّل القالب" + 8 درجات ألوان + اللغة (عربي أو عربي + English). المعاينة: غلاف/دعوة، جوال/كمبيوتر، والغلاف بيعرض الرابط العام ("ضيوفنا الكرام"). أسماء الضيوف بتنضاف من صفحة الضيوف بس. المسودة بتنحفظ تلقائياً.

## صفحة الضيف ✅ (مبنية في الكود)

غلاف → ضغطة على الختم → انقسام الغلاف → الأقسام بالترتيب: الافتتاحية، سطر العائلات، الأسماء، العد التنازلي، برنامج الحفل (إذا انكتب)، القاعة والعنوان، زر الموقع، أضف للتقويم (Google + .ics)، ملاحظة للضيوف، الختام، رابط "صمّم دعوتك مع Momento" (بيحمل كود الإحالة). الموسيقى بتبدأ بعد ضغطة الفتح. زر "تخطي". مبدّل عربي/English إذا الدعوة بلغتين. الرابط الخاص بيعرض "إلى حضرة الأستاذ أحمد وعائلته"، العام "إلى ضيوفنا الكرام". OG image بدون اسم الضيف.

حالات: تحميل، رابط متوقف (تجريبي وصل الحد: "الدعوة مش متاحة حالياً" بدون ذكر الدفع)، رابط غلط، ذكرى منتهية.

## النشر والدفع

- بيوقف النشر: تاريخ فايت، أسماء أو تاريخ أو قاعة ناقصة، slug غلط أو محجوز. تنبيه بس: نص إنجليزي ناقص، تباين ضعيف.
- الـ slug: حروف إنجليزية صغيرة وأرقام وشَرطة، 3 أحرف على الأقل، فحص التوفّر لحظي.
- طرق الدفع: بطاقة، Apple Pay، دفع محلي (بانتظار التأكيد لحد 24 ساعة). بيانات البطاقة ما بتنخزن عندنا.
- **ما في استرجاع** ولا فواتير. النشر التجريبي المجاني هو طريقة التجربة.
- شاشة النجاح: الرابط، QR، رسالة واتساب قابلة للتعديل بـ3 أساليب (رسمي، ودّي، قصير).
- رسائل واتساب تلقائية: التجريبي وصل 8 مشاهدات، تأكيد الدفع المحلي والنشر، صفحة الذكرى بتنتهي بعد شهر، نقطة جديدة، عروض (حسب الإعداد).

## الهوية

ألوان: plum `#820355`، plum-dark `#4E0233`، tint `#F9EEF5`، orange `#F4900C`، gold `#F6B04F`، ivory `#FFFBF6`، ink `#141014` / `#4A424A` / `#6B636B`، line `rgba(20,16,20,.08)`، success `#2E7D4F` على `#E8F4EC`، warning `#C26E00` على `#FFF3E3`، error `#B3261E` على `#FDECEA`.
خطوط: Alexandria للعناوين، IBM Plex Sans Arabic للنص، Amiri للآيات والفواتح. كلها موجودة في `src/app/globals.css` و `layout.tsx`.
حلقة تركيز برتقالية على كل عنصر تفاعلي، تباين 4.5 على الأقل، و `prefers-reduced-motion` بيلغي الحركة.

## مرفوض — لا تبنيه

تأكيد الحضور (RSVP)، تتبّع مين فتح الدعوة، الاسترجاع، تسجيل الدخول برمز واتساب، الفواتير والإيصالات، قوالب خاصة للمنظّم، هوية المنظّم على دعواته، فريق إدارة بصلاحيات، المحرر المتقدم للعميل العادي، سؤال المنظّم عن اسم الزبون.

## أمور لسا مش مقررة

مزود الدفع، صفحات الشروط والخصوصية، مدة الرد على التصميم الخاص، ترخيص الموسيقى، قيمة المكافأة المالية لما يتغيّر سعر الدعوة، النسخة الإنجليزية من الموقع، الدومين النهائي (التصاميم بتستخدم momento.app مؤقتاً).

## المراجع على Claude

- كانفس التصميم: https://claude.ai/artifact/VXsCCoeXufbCWwJp2kT1BG
- ملف التسليم للمبرمجين: https://claude.ai/artifact/RqjsioK7vRa9KAiWXBFi3J
- ملحق قرارات المتطلبات v1.1: https://claude.ai/artifact/T3PpjxYfs4oSDLnXQoo6bH
