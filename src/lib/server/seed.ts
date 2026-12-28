/** البيانات الأولى: حسابين للتجربة + دعوات العرض. التواريخ النسبية عشان ما تخرب مع الوقت */
import { READY_TEXTS, templateShades } from '../catalog';
import type { Guest } from '../types';
import type { Db, InvitationRecord, UserRecord } from './model';
import { hashPassword } from './password';

export const DEMO_PASSWORD = 'momento123';

const fromNow = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();
/** موعد المناسبة: بعد كذا يوم، الساعة 8 مساءً بتوقيت فلسطين */
const eventIn = (days: number) => `${fromNow(days).slice(0, 10)}T20:00:00+02:00`;

const SAMPLE_PHOTOS = [
  ['#D7B8CB', '#9E6F8C'], ['#E7DCE3', '#CDB5C4'], ['#F3D9C4', '#B27C8F'],
  ['#CDB5C4', '#7A4A60'], ['#F6E2D3', '#D7B8CB'], ['#B48AA4', '#6E3A52'],
].map(([from, to], i) => ({
  id: `sample-${i + 1}`,
  src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><defs><linearGradient id="g" x2="0.35" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="10" height="10" fill="url(#g)"/></svg>`)}`,
}));

interface Seed {
  id: string;
  slug: string;
  ownerId: string;
  /** العروس، العريس، وبالإنجليزي إذا الدعوة بلغتين */
  names: [string, string, string?, string?];
  eventAt: string;
  /** من القوالب المعتمدة */
  template: string;
  /** رقم الدرجة بالقالب */
  shade?: number;
  paid?: boolean;
  draft?: boolean;
  views?: number;
  guests?: Guest[];
  occasion?: InvitationRecord['occasion'];
  reviewed?: boolean;
}

function invitation({ id, slug, ownerId, names, eventAt, template, shade = 0, paid = true, draft, views = 0, guests = [], occasion = 'wedding', reviewed = true }: Seed): InvitationRecord {
  const [bride, groom, brideEn, groomEn] = names;
  return {
    id, slug, ownerId, occasion, views, guests, reviewed, eventAt,
    lang: brideEn ? 'both' : 'ar',
    templateId: template,
    shade: templateShades(template)[shade],
    coverMode: 'opening',
    opening: READY_TEXTS.opening[0],
    bride: { ar: bride, en: brideEn },
    groom: { ar: groom, en: groomEn },
    intro: READY_TEXTS.intro[0],
    closing: READY_TEXTS.closing[0],
    timeZone: 'Asia/Jerusalem',
    venue: { ar: 'قاعة الياسمين', en: 'Al-Yasmin Hall' },
    address: { ar: 'رام الله، شارع الإرسال', en: 'Ramallah, Al-Irsal St.' },
    mapUrl: 'https://maps.google.com/?q=Ramallah',
    showCountdown: true,
    showMapButton: true,
    music: null,
    memoryUntil: new Date(new Date(eventAt).getTime() + 365 * 86_400_000).toISOString(),
    ownerReferral: ownerId === 'lamsa' ? 'lamsa-7' : 'sara-24',
    paid: paid && !draft,
    publishedAt: draft ? undefined : fromNow(-20),
    createdAt: fromNow(-30),
    updatedAt: fromNow(-2),
    extraNames: 0,
    album: { photos: SAMPLE_PHOTOS, coverId: 'sample-1', thanks: 'شكراً لكل من شاركنا فرحتنا، فقد كان حضوركم أجمل هدية.' },
  };
}

const GUESTS: Guest[] = [
  { slug: 'ahmad', title: 'الأستاذ', name: 'أحمد وعائلته' },
  { slug: 'rana', title: 'الآنسة', name: 'رنا خليل' },
  { slug: 'almasri', title: 'عائلة', name: 'المصري الكريمة' },
  { slug: 'sami', title: 'الدكتور', name: 'سامي عودة' },
  { slug: 'huda', title: 'السيدة', name: 'هدى ناصر' },
  { slug: 'friends', name: 'شباب الجامعة' },
];

const user = (u: Pick<UserRecord, 'id' | 'name' | 'email' | 'type' | 'referralCode'> & Partial<UserRecord>): UserRecord => ({
  phone: '+970 59 000 0000',
  authProvider: 'password',
  passwordHash: hashPassword(DEMO_PASSWORD),
  notificationPrefs: { trialViews: true, memoryEnding: true, newPoint: true, offers: false },
  points: 0,
  freeInvites: 0,
  ledger: [],
  ...u,
});

export function seed(): Db {
  const ledger = (id: string, initials: string, daysAgo: number, paid = true) => ({
    id,
    initials,
    reason: paid ? 'نشر صديق دعوة مدفوعة' : 'نشر صديق دعوة تجريبية',
    createdAt: fromNow(-daysAgo),
    delta: paid ? 1 : 0,
    status: paid ? ('confirmed' as const) : ('pending' as const),
  });

  return {
    users: [
      user({ id: 'sara', name: 'سارة', email: 'sara@email.com', type: 'customer', referralCode: 'sara-24', points: 9, ledger: [ledger('p1', 'ر.خ', 7), ledger('p2', 'م.ع', 11), ledger('p3', 'هـ.ن', 14, false), ledger('p4', 'س.ع', 22)] }),
      user({ id: 'lamsa', name: 'استوديو لمسة', email: 'studio@email.com', type: 'organizer', referralCode: 'lamsa-7', points: 9, orgCredit: { balance: 2, packSize: 20 } }),
    ],
    sessions: {},
    invitations: [
      /* دعوات حساب سارة */
      invitation({ id: 'c1', slug: 'sara-mohammad', ownerId: 'sara', names: ['سارة', 'محمد', 'Sara', 'Mohammad'], template: 'velvet-curtain', eventAt: '2027-05-14T20:00:00+03:00', views: 230, guests: GUESTS }),
      invitation({ id: 'c2', slug: '', ownerId: 'sara', names: ['ليلى', 'يوسف'], template: 'sky-lanterns', eventAt: eventIn(60), draft: true }),
      invitation({ id: 'c3', slug: 'jana-ahmad', ownerId: 'sara', names: ['جنى', 'أحمد'], template: 'jouri-rose', shade: 2, occasion: 'engagement', eventAt: eventIn(0), views: 170 }),
      invitation({ id: 'c4', slug: 'rana-and-karim', ownerId: 'sara', names: ['رنا', 'كريم'], template: 'silk-pearls', eventAt: eventIn(40), paid: false, views: 7 }),
      invitation({ id: 'c5', slug: 'nour-ali', ownerId: 'sara', names: ['نور', 'علي'], template: 'mashrabiya', occasion: 'katb', eventAt: eventIn(30), paid: false, views: 10 }),
      invitation({ id: 'c6', slug: 'dina-murad', ownerId: 'sara', names: ['دينا', 'مراد'], template: 'marble-gold', eventAt: eventIn(-345), views: 655 }),
      invitation({ id: 'c7', slug: 'hiba-omar', ownerId: 'sara', names: ['هبة', 'عمر'], template: 'peacock', eventAt: eventIn(-60), views: 412, reviewed: false }),
      /* دعوات المنظّم */
      invitation({ id: 'o1', slug: 'rami-dana', ownerId: 'lamsa', names: ['رامي', 'دانا'], template: 'sea-sunset', eventAt: eventIn(12), views: 412 }),
      invitation({ id: 'o2', slug: 'nisreen-fadi', ownerId: 'lamsa', names: ['نسرين', 'فادي'], template: 'rose-water', occasion: 'engagement', eventAt: eventIn(0), views: 268 }),
      invitation({ id: 'o3', slug: 'leen-samer', ownerId: 'lamsa', names: ['لين', 'سامر'], template: 'golden-dome', occasion: 'katb', eventAt: eventIn(22), views: 190 }),
      invitation({ id: 'o4', slug: '', ownerId: 'lamsa', names: ['مها', 'يزن'], template: 'crystal-curtain', shade: 2, eventAt: eventIn(36), draft: true }),
      /* دعوات العرض العامة (صفحة /dev) */
      invitation({ id: 'demo-night', slug: 'laila-yousef', ownerId: 'demo', names: ['ليلى', 'يوسف'], template: 'sky-lanterns', eventAt: eventIn(90), guests: [{ slug: 'nour', title: 'الآنسة', name: 'نور' }] }),
      invitation({ id: 'demo-stopped', slug: 'rana-karim', ownerId: 'demo', names: ['رنا', 'كريم', 'Rana', 'Karim'], template: 'velvet-curtain', eventAt: eventIn(90), paid: false, views: 10 }),
      invitation({ id: 'demo-expired', slug: 'heba-omar', ownerId: 'demo', names: ['هبة', 'عمر', 'Heba', 'Omar'], template: 'stone-arcade', eventAt: eventIn(-430) }),
    ],
    orders: [],
    reviews: [],
    customRequests: [],
  };
}
