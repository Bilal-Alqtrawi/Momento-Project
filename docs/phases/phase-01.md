# المرحلة 01 · أساس بيانات الحساب

**الموديل:** haiku. كل المواصفات هون بالحرف، ما في قرارات تصميم.

## اقرأ
- `src/lib/types.ts`
- `src/lib/mock.ts`
- `src/lib/i18n.ts` (بس لتشوف شكل بلوك `SITE`)

ما في داعي تقرأ ملفات التصميم، الداتا تحت مأخوذة منها.

## المهام

### 1. `types.ts`: زيد بآخر الملف
```ts
/** كرت دعوة بلوحة العميل والمنظّم: ملخّص خفيف من Invitation */
export interface InvitationCard {
  id: string;
  slug: string;
  status: InvitationStatus;
  occasion: Occasion;
  bride: L10n;
  groom: L10n;
  shade: Shade;
  eventAt: string;
  timeZone: string;
  /** العدد الكلي بس، بدون مين فتح */
  viewsTotal: number;
  trialLimit: number;
  memoryUntil: string;
  updatedAt: string;
  /** صاحب الدعوة قيّم تجربته؟ */
  reviewed: boolean;
  /** عدد أسماء الضيوف المضافة، والحد المدفوع */
  guestsCount: number;
  guestsLimit: number;
}

export type AccountType = 'customer' | 'organizer';

export interface Me {
  id: string;
  name: string;
  type: AccountType;
  points: number;
  referralCode: string;
  /** للمنظّم بس: رصيد الدعوات وحجم آخر باقة */
  orgCredit?: { balance: number; packSize: number };
}
```

### 2. `mock.ts`: الإعدادات
زيد على `interface Settings` وعلى `SETTINGS`:
- `memoryExtensionPrice: 10`، تمديد صفحة الذكرى سنة
- `trialReminderAt: 8`، تذكير صاحب الدعوة التجريبية
- `memoryWarnDays: 30`، قبل قديش بنقول "الذكرى قربت تخلص"
- `maxMemoryPhotos: 30`

كل وحدة مع تعليق قصير بنفس أسلوب الملف.

### 3. `mock.ts`: داتا الحساب
زيد دالة مساعدة `daysFromNow(n)` بترجّع ISO، عشان الأمثلة ما تخرب مع الوقت.

`MY_CARDS: InvitationCard[]`، وفيها 7 أمثلة بالترتيب (وكلها `timeZone: 'Asia/Jerusalem'`، `trialLimit: 10`):

| id | status | الأسماء ar / en | shade | eventAt | views | ملاحظات |
|---|---|---|---|---|---|---|
| c1 | live | سارة / Sara · محمد / Mohammad | royal | `2027-05-14T20:00:00+03:00` | 230 | guests 6/100 |
| c2 | draft | ليلى / Laila · يوسف / Yousef | night | بعد 60 يوم | 0 | updatedAt امبارح |
| c3 | locked | جنى / Jana · أحمد / Ahmad | ivory | اليوم | 170 | occasion: engagement |
| c4 | trial | رنا / Rana · كريم / Karim | ivory | بعد 40 يوم | 7 | |
| c5 | stopped | نور / Nour · علي / Ali | ivory | بعد 30 يوم | 10 | occasion: katb |
| c6 | memory | دينا / Dina · مراد / Murad | ivory | قبل 345 يوم | 655 | memoryUntil بعد 20 يوم (عشان تطلع "قربت تخلص") |
| c7 | memory | هبة / Heba · عمر / Omar | royal | قبل 60 يوم | 412 | memoryUntil بعد 300 يوم، `reviewed: false` |

الباقي: `reviewed: true` و `memoryUntil` بعد سنة من الفرح، إلا إذا مكتوب غير هيك.

ودوال، كل وحدة مع `TODO(backend)`:
```ts
/** TODO(backend): GET /api/me */
export async function getMe(): Promise<Me>              // سارة، customer، 9 نقاط، sara-24
/** TODO(backend): GET /api/me/invitations */
export async function getMyInvitations(): Promise<InvitationCard[]>
/** TODO(backend): DELETE /api/invitations/:id (المسودات بس) */
export async function deleteDraft(_id: string): Promise<void>
/** TODO(backend): POST /api/reviews، بتنحفظ pending لحد ما الإدارة توافق */
export async function submitReview(_input: { invitationId: string; stars: number; text: string; consent: boolean }): Promise<{ ok: true }>
```
`submitReview` بتستنى 600ms متل `submitCustomRequest`.

### 4. `i18n.ts`: بلوك `ACCOUNT`
بنفس شكل `SITE` (`ar` و `en`، و `as const`). النصوص الحرفية:
- nav: `بطاقاتي`، `معرض الدعوات`، `النقاط والإحالة`، `حسابي`، `دعوات زبائني`، `الرصيد والمشتريات`، `حساب منظّم`
- navShort (جوال): `بطاقاتي`، `المعرض`، `النقاط`، `حسابي`
- `hello: 'أهلاً'`، `subtitle: 'كل بطاقاتك محفوظة هون، المسودات والمنشورة.'`، `newInvite: 'دعوة جديدة'`
- stats: `كل البطاقات`، `منشورة`، `تجريبية`، `مسودات`، `مجموع المشاهدات`
- tabs: `الكل`، `منشورة`، `تجريبية`، `مسودات`، `يوم الفرح`، `ذكرى`، و `tablistLabel: 'تصفية البطاقات'`
- points: `نقاطك`، `شارك رابطك ←`
- `views: 'مشاهدة'`، `copied: 'تم النسخ ✓'`، `copyLink: 'نسخ الرابط'`

## خلص لما
- typecheck بيمرق
- ولا صفحة موجودة تغيّرت
