/**
 * أنواع البيانات الأساسية. مبنية على "نموذج البيانات" بملف التسليم.
 * كل نص قابل للترجمة بيتخزّن { ar, en? } — إذا الإنجليزي فاضي بيظهر العربي.
 */

export type Lang = 'ar' | 'en';

export type L10n = { ar: string; en?: string };

/** حالات الدعوة — شوف قسم "حالات الدعوة" بملف التسليم */
export type InvitationStatus =
  | 'draft' // مسودة
  | 'trial' // نشر تجريبي (لحد trialLimit مشاهدات)
  | 'stopped' // النشر التجريبي خلص وما في دفع
  | 'live' // مدفوعة ومنشورة
  | 'locked' // يوم الفرح: التعديل مقفل
  | 'memory' // بعد الفرح: صفحة ذكرى
  | 'expired'; // الذكرى انتهت بدون تمديد

export type Occasion = 'wedding' | 'engagement' | 'katb';

/** درجة ألوان من اللي بيحددها مصمم القالب */
export interface Shade {
  id: string;
  name: string;
  /** خلفية الغلاف والهيدر (CSS background) */
  bg: string;
  main: string;
  accent: string;
  muted: string;
  btnBg: string;
  btnFg: string;
  /** ألوان إضافية لقوالب المشاهد، بترتيب متفق عليه مع كل مشهد (--sc-1، --sc-2…) */
  tones?: string[];
}

export interface CoverPhoto {
  src: string;
  /** نقطة التركيز بالنسبة المئوية */
  focusX: number;
  focusY: number;
  /** تكبير 100-200 */
  zoom: number;
  /** تعتيم 0-85 */
  overlay: number;
}

export interface Music {
  src: string;
  title: string;
}

export interface Invitation {
  revision?: number;
  design?: import('./studio').Design;
  id: string;
  slug: string;
  status: InvitationStatus;
  occasion: Occasion;
  lang: 'ar' | 'both';
  templateId: string;
  shade: Shade;
  coverMode: 'opening' | 'photo';
  opening?: L10n;
  cover?: CoverPhoto;
  bride: L10n;
  groom: L10n;
  families?: L10n;
  intro?: L10n;
  closing?: L10n;
  /** "ملاحظة للضيوف" الاختيارية */
  note?: L10n;
  /** برنامج الحفل (اختياري)، لحد PROGRAM_MAX فقرة */
  program?: ProgramItem[];
  /** ISO مع المنطقة الزمنية، مثلاً 2027-05-14T20:00:00+03:00 */
  eventAt: string;
  timeZone: string;
  venue: L10n;
  address?: L10n;
  mapUrl?: string;
  showCountdown: boolean;
  showMapButton: boolean;
  music: Music | null;
  viewsTotal: number;
  trialLimit: number;
  /** آخر يوم لصفحة الذكرى (ISO) */
  memoryUntil: string;
  /** كود إحالة صاحب الدعوة — بينضاف لرابط Momento بأسفل الدعوة */
  ownerReferral: string;
  memory?: { coverIndex: number; days: number; photos: string[]; thanks: L10n };
}

export interface Guest {
  slug: string;
  /** اللقب: الأستاذ، السيدة، عائلة… */
  title?: string;
  name: string;
  partySize: number;
}

/** أسلوب القالب (للتصنيف بالمعرض وصفحة الهبوط) */
export type TemplateStyle = 'lux' | 'soft' | 'min';

/** قوالب المشاهد: رسمتها بتطلع بالمعرض وعلى الغلاف وجوّا الدعوة */
export type SceneKey = 'tatreez';

/** المشاهد الحيّة: مرسومة بـ WebGL وبتنفتح مع الختم (components/invitation/live) */
export type LiveKey =
  | 'velvet'
  | 'candles'
  | 'court'
  | 'marble'
  | 'sea'
  | 'crystal'
  | 'silk'
  | 'mashrabiya'
  | 'envelope'
  | 'lanterns'
  | 'rosewater'
  | 'peacock'
  | 'dome'
  | 'arches'
  | 'jouri';

/** فقرة ببرنامج الحفل. الوقت "20:30" */
export interface ProgramItem {
  time: string;
  label: L10n;
}

/** ملخّص قالب للعرض بالكروت. الصورة الحقيقية رح تيجي من الخادم، هلق بنرسمها بـ art */
export interface TemplateSummary {
  slug: string;
  name: L10n;
  style: TemplateStyle;
  occasions: Occasion[];
  /** وصف قصير للشكل: "إطار مزدوج"، "رسم زهور"… */
  tagline: L10n;
  /** TODO(backend): مؤقتاً مفتاح رسمة جاهزة بالواجهة، بعدين بيصير رابط صورة الغلاف */
  art: 'royal' | 'pure' | 'night' | 'rose' | 'katb' | 'wax' | 'emblem' | 'veil' | SceneKey | LiveKey;
}

/** رأي عميل وافقت عليه الإدارة (Review بحالة approved) */
export interface Review {
  id: string;
  stars: 1 | 2 | 3 | 4 | 5;
  text: L10n;
  /** الاسم الأول بس، أو الاسمين بدون عائلة */
  name: L10n;
  occasion: Occasion;
  city?: L10n;
  /** مثبّت من الإدارة: بيطلع أول وبشكل مميّز */
  pinned?: boolean;
}

/** كرت دعوة بلوحة العميل والمنظّم: ملخّص خفيف من Invitation */
export interface InvitationCard {
  id: string;
  slug: string;
  status: InvitationStatus;
  occasion: Occasion;
  bride: L10n;
  groom: L10n;
  /** false: مسودة لسا بدون أسماء (bride وgroom نص بديل) */
  named: boolean;
  templateId: string;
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

/** طريقة الدخول. ما في دخول برمز واتساب */
export type AuthProvider = 'google' | 'apple' | 'password';

/** إشعارات الواتساب */
export interface NotificationPrefs {
  trialViews: boolean;
  memoryEnding: boolean;
  newPoint: boolean;
  offers: boolean;
}

export interface Me {
  id: string;
  name: string;
  /** رقم الواتساب */
  phone: string;
  email: string;
  authProvider: AuthProvider;
  notificationPrefs: NotificationPrefs;
  type: AccountType;
  points: number;
  referralCode: string;
  /** للمنظّم بس: رصيد الدعوات وحجم آخر باقة */
  orgCredit?: { balance: number; packSize: number };
}
