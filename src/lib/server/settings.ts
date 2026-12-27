/** إعدادات المنصة (سجل واحد بلوحة الإدارة). TODO(backend): GET /api/settings */
export interface Settings {
  invitationPrice: number;
  currency: string;
  includedNames: number;
  trialViews: number;
  /** التصميم الخاص "يبدأ من" */
  customDesignFrom: number;
  /** أسماء إضافية: extraNamesPrice لكل extraNamesBlock اسم */
  extraNamesPrice: number;
  extraNamesBlock: number;
  /** مدة صفحة الذكرى بالأشهر */
  memoryMonths: number;
  /** باقات المنظّم: عدد الدعوات وسعر الباقة كاملة */
  orgPacks: { count: number; price: number }[];
  /** مدة الرد على طلب التصميم الخاص بالساعات. null = لسا مش مقررة، والسطر ما بيطلع */
  customReplyHours: number | null;
  /** أكبر حجم للصورة أو الصوت بالميغا */
  maxUploadMb: number;
  /** النقاط: كم نقطة للمكافأة، وقيمة المكافأة المالية */
  pointsForReward: number;
  rewardCash: number;
  /** رقم واتساب الدعم بصيغة دولية بدون + (مثلاً 970599000000). null = لسا مش محدد، والأزرار بتختفي */
  supportWhatsApp: string | null;
  /** روابط السوشال. اللي مش موجود ما بيطلع */
  social: Partial<Record<'instagram' | 'tiktok' | 'facebook', string>>;
  /** القالب اللي بيفتحه زر "تجربة دعوة حقيقية" بصفحة الهبوط (نفس الجوال اللي بالنص) */
  demoTemplateSlug: string;
  /** سعر تمديد صفحة الذكرى سنة */
  memoryExtensionPrice: number;
  /** تذكير صاحب الدعوة التجريبية عند هالعدد من المشاهدات */
  trialReminderAt: number;
  /** قبل قديش يوم بنقول "الذكرى قربت تخلص" */
  memoryWarnDays: number;
  /** أقصى عدد صور بصفحة الذكرى */
  maxMemoryPhotos: number;
  /** رصيد المنظّم "قرب يخلص" لما الباقي هالعدد أو أقل */
  lowCreditAt: number;
}

export const SETTINGS: Settings = {
  invitationPrice: 60,
  currency: '₪',
  includedNames: 50,
  trialViews: 10,
  customDesignFrom: 150,
  extraNamesPrice: 10,
  extraNamesBlock: 10,
  memoryMonths: 12,
  orgPacks: [
    { count: 20, price: 800 },
    { count: 50, price: 1750 },
    { count: 100, price: 3000 },
  ],
  customReplyHours: null,
  maxUploadMb: 10,
  pointsForReward: 15,
  rewardCash: 60,
  supportWhatsApp: null, // TODO(backend): من إعدادات الإدارة
  social: {}, // TODO(backend): من إعدادات الإدارة
  demoTemplateSlug: 'silk-pearls',
  memoryExtensionPrice: 10,
  trialReminderAt: 8,
  memoryWarnDays: 30,
  maxMemoryPhotos: 30,
  lowCreditAt: 2,
};
