/**
 * قراءة البيانات (على الخادم بس). فريق الباك إند بيستبدل الدوال تحت باستدعاءات الـ API.
 * التعديلات بـ lib/actions، والبيانات نفسها بـ lib/server.
 */
import { MEMORY_ENABLED } from '@/lib/features';
import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { TEMPLATES } from './catalog';
import { slugify } from './slug';
import { db as readDb } from './server/db';
import { canEdit, findOwned as readOwned, toCard, toInvitation } from './server/invitations';
import type { InvitationRecord, UserRecord } from './server/model';
import { currentUser as readUser, ownerIds, requireUser as readRequiredUser } from './server/session';
import { SETTINGS, type Settings } from './server/settings';
import type { Guest, Invitation, InvitationCard, Me, Review, TemplateSummary } from './types';

// Memoize only server-render reads within the current React request.
const db = cache(readDb);
const findOwned = cache(readOwned);
const currentUser = cache(readUser);
const requireUser = cache(readRequiredUser);
export type { Settings };
export type { LedgerRecord as PointsLedgerEntry } from './server/model';
export type RewardKind = 'freeInvitation' | 'cash';
export interface MemoryPhoto {
  id: string;
  src: string;
}
export interface MemoryAlbum {
  photos: MemoryPhoto[];
  coverId: string | null;
  thanks: string;
}

export async function getSettings(): Promise<Settings> {
  return SETTINGS;
}

export async function getFeaturedTemplates(): Promise<TemplateSummary[]> {
  return TEMPLATES;
}

/** TODO(backend): GET /api/invitations/:slug */
export const getInvitation = cache(async (slug: string): Promise<Invitation | null> => {
  const found = (await db()).invitations.find((i) => i.publishedAt && i.slug === slug);
  return found ? toInvitation(found) : null;
});

/** TODO(backend): GET /api/invitations/:slug/guests/:guestSlug */
export async function getGuest(invitation: Invitation, guestSlug: string): Promise<Guest | null> {
  return (await db()).invitations.find((i) => i.id === invitation.id)?.guests.find((g) => g.slug === guestSlug) ?? null;
}

function publicMe(u: UserRecord): Me {
  const { id, name, phone, email, authProvider, notificationPrefs, type, points, referralCode, orgCredit } = u;
  return { id, name, phone, email, authProvider, notificationPrefs, type, points, referralCode, orgCredit };
}

/** المستخدم الحالي أو null (لصفحة الهبوط وصفحات الدخول) */
export async function getSession(): Promise<Me | null> {
  const user = await currentUser();
  return user ? publicMe(user) : null;
}

/** بيحوّل على /login إذا ما في جلسة */
export async function getMe(): Promise<Me> {
  return publicMe(await requireUser());
}

const newestFirst = (a: InvitationRecord, b: InvitationRecord) => b.createdAt.localeCompare(a.createdAt);

export async function getMyInvitations(): Promise<InvitationCard[]> {
  const user = await requireUser();
  return (await db()).invitations.filter((i) => i.ownerId === user.id).sort(newestFirst).map(toCard);
}

export async function getOrgInvitations(): Promise<InvitationCard[]> {
  const user = await requireUser();
  if (user.type !== 'organizer') redirect('/account');
  return getMyInvitations();
}

/** TODO(backend): GET /api/org/purchases. مشتريات باقات المنظّم، الأحدث أول */
export async function getOrgPurchases(): Promise<{ id: string; pack: number; amount: number; status: 'pending' | 'paid' | 'failed'; createdAt: string }[]> {
  const user = await requireUser();
  return (await db())
    // طلب معلّق بدون طريقة دفع = فتح صفحة الدفع وما كمّل، فما بينحسب شراء
    .orders.filter((o) => o.userId === user.id && o.type === 'orgPack' && o.pack && !(o.status === 'pending' && !o.method))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(({ id, pack, amount, status, createdAt }) => ({ id, pack: pack!, amount, status, createdAt }));
}

export async function getInvitationForCard(id: string): Promise<{ card: InvitationCard; invitation: Invitation } | null> {
  const found = await findOwned(id);
  return found ? { card: toCard(found), invitation: toInvitation(found) } : null;
}

export async function getInvitationGuests(id: string): Promise<Guest[]> {
  return [...((await findOwned(id))?.guests ?? [])];
}

export async function getMemoryPhotos(id: string): Promise<MemoryAlbum> {
  if (!MEMORY_ENABLED) return { photos: [], coverId: null, thanks: '' };
  const album = (await findOwned(id))?.album;
  return album ? { ...album, photos: [...album.photos] } : { photos: [], coverId: null, thanks: '' };
}

export async function getPointsLedger() {
  return [...(await requireUser()).ledger].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** أمثلة للتطوير بس، وبالإنتاج فاضي لحد ما يجهز الـ API (والسكشن بيختفي) */
const SAMPLE_REVIEWS: Review[] = [
  r('r1', 5, ['سارة ومحمد', 'Sara & Mohammad'], 'wedding', ['رام الله', 'Ramallah'], ['رأى كل ضيف اسمه على الظرف، وأسعدهم ذلك كثيراً.', 'Every guest saw their name on the envelope. They loved it.'], true),
  r('r2', 5, ['رنا', 'Rana'], 'engagement', ['نابلس', 'Nablus'], ['صمّمتها من الهاتف خلال دقائق، وجرّبتها قبل الدفع.', 'I designed it on my phone in minutes and tried it before paying.']),
  r('r3', 4, ['هبة وعمر', 'Heba & Omar'], 'katb', ['عمّان', 'Amman'], ['وفّر علينا زر الخريطة كثيراً من الأسئلة.', 'The map button saved us a lot of questions.']),
  r('r4', 5, ['لينا', 'Lina'], 'wedding', ['الخليل', 'Hebron'], ['تصميمها راقٍ، وأضافت الموسيقى إليها إحساساً جميلاً.', 'It looks elegant, and the music gave it a lovely feel.']),
  r('r5', 5, ['أحمد', 'Ahmad'], 'wedding', ['بيت لحم', 'Bethlehem'], ['أرسلنا رابطاً واحداً عبر واتساب وانتهى الأمر.', 'We sent one link on WhatsApp and that was it.']),
  r('r6', 5, ['دانة وسامي', 'Dana & Sami'], 'engagement', ['جنين', 'Jenin'], ['ساعدتنا الدعوة بلغتين مع أصدقائنا في الخارج.', 'The two languages helped with our friends abroad.']),
  r('r7', 4, ['نور', 'Nour'], 'katb', ['طولكرم', 'Tulkarm'], ['سهلة ومرتّبة، والعد التنازلي لمسة لطيفة.', 'Easy and neat, and the countdown is a nice touch.']),
  r('r8', 5, ['ميس', 'Mais'], 'wedding', ['أريحا', 'Jericho'], ['أجمل من البطاقة الورقية وأسرع.', 'Nicer than a paper card, and faster.']),
];

function r(id: string, stars: Review['stars'], name: [string, string], occasion: Review['occasion'], city: [string, string], text: [string, string], pinned?: boolean): Review {
  return { id, stars, name: { ar: name[0], en: name[1] }, occasion, city: { ar: city[0], en: city[1] }, text: { ar: text[0], en: text[1] }, pinned };
}

/** TODO(backend): GET /api/reviews?status=approved */
export async function getApprovedReviews(): Promise<Review[]> {
  if (process.env.NODE_ENV === 'production') return [];
  return [...SAMPLE_REVIEWS].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
}

/** للتطوير: قائمة الأمثلة بصفحة /dev */
export const DEMO_LINKS = [
  { href: '/i/sara-mohammad', label: 'دعوة بالرابط العام (بلغتين)' },
  { href: '/i/sara-mohammad/ahmad', label: 'دعوة باسم ضيف' },
  { href: '/i/laila-yousef/nour', label: 'فوانيس السماء باسم ضيف (عربي بس)' },
  { href: '/i/rana-karim', label: 'رابط متوقف (خلص النشر التجريبي)' },
  { href: '/i/heba-omar', label: MEMORY_ENABLED ? 'ذكرى منتهية' : 'دعوة منتهية' },
  { href: '/i/not-a-real-link', label: 'رابط غلط' },
  { href: '/dev/templates', label: 'القوالب بكل درجاتها' },
  { href: '/ui-kit', label: 'المكونات (UI kit)' },
  { href: '/dev/cards', label: 'كروت الدعوة بكل الحالات' },
];

/** آخر مسودة للمستخدم أو الزائر، لكرت "المسودة محفوظة" بصفحة التسجيل */
export async function getPendingDraft(): Promise<InvitationCard | null> {
  const owners = await ownerIds();
  const draft = (await db()).invitations.filter((i) => owners.includes(i.ownerId) && !i.publishedAt).sort(newestFirst)[0];
  return draft ? toCard(draft) : null;
}

/** دعوة المحرر: للمالك بس، ومع معلومة إذا التعديل مفتوح */
export async function getEditable(id: string) {
  const found = await findOwned(id);
  if (!found) return null;
  return { invitation: toInvitation(found), editable: canEdit(found), published: Boolean(found.publishedAt), paid: found.paid };
}

/** رابط مقترح فريد من أسماء العروسين */
export async function suggestSlug(invitation: Invitation): Promise<string> {
  const root = slugify([invitation.bride.en || invitation.bride.ar, invitation.groom.en || invitation.groom.ar].join(' '), 'invite');
  const { invitations } = await db();
  const taken = (slug: string) => invitations.some((i) => i.slug === slug && i.id !== invitation.id);
  let slug = root.length < 3 ? root + '-invite' : root;
  for (let n = 2; taken(slug); n++) slug = root + '-' + n;
  return slug;
}

export async function getOrder(id: string) {
  const user = await requireUser('/checkout/' + id);
  const data = await db();
  const order = data.orders.find((o) => o.id === id && o.userId === user.id);
  if (!order || (!MEMORY_ENABLED && order.type === 'memoryExtension')) return null;
  const inv = data.invitations.find((i) => i.id === order.invitationId);
  return { order, card: inv ? toCard(inv) : null, templateId: inv?.templateId, userName: user.name, freeInvites: user.freeInvites };
}
