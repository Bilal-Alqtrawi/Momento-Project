'use server';

/** TODO(backend): POST/PATCH /api/invitations. المسودة، الحفظ التلقائي، النشر، وعدّاد المشاهدات */
import { initialDesign } from '../studio';
import { sanitizeDesign } from '../server/design';
import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { findTemplate, READY_TEXTS, templateShades } from '../catalog';
import { PROGRAM_MAX, publishIssues, SLUG_PATTERN, type DraftInput } from '../draft';
import { db, mutate } from '../server/db';
import { canEdit, findOwned } from '../server/invitations';
import type { InvitationRecord } from '../server/model';
import { currentUser, ensureOwnerId } from '../server/session';
import { SETTINGS } from '../server/settings';
import { saveUpload } from '../server/uploads';

export async function createDraft(templateSlug: string, form: FormData): Promise<void> {
  const template = findTemplate(templateSlug);
  const shades = templateShades(template.slug);
  const user = await currentUser();
  const advanced = form.get('editor') === 'advanced';
  if (advanced && user?.type !== 'organizer') redirect('/account');
  const blank = form.get('blank') === '1';
  const ownerId = await ensureOwnerId();
  const now = new Date().toISOString();
  const inv: InvitationRecord = {
    id: randomUUID().slice(0, 8),
    slug: '',
    ownerId,
    design: advanced ? initialDesign(blank,template.slug) : undefined,
    templateId: template.slug,
    shade: shades.find((s) => s.id === form.get('shade')) ?? shades[0],
    occasion: template.occasions[0],
    lang: 'ar',
    coverMode: 'opening',
    opening: advanced ? { ar: 'بسم الله الرحمن الرحيم' } : READY_TEXTS.opening[0],
    // من معاينة نقش العمر: الأسماء اللي كتبها الزبون بتنتقل معه للمحرر
    bride: { ar: clip(form.get('bride'), 24).trim() },
    groom: { ar: clip(form.get('groom'), 24).trim() },
    intro: READY_TEXTS.intro[0],
    closing: READY_TEXTS.closing[0],
    eventAt: '',
    timeZone: 'Asia/Jerusalem',
    venue: { ar: '' },
    showCountdown: true,
    showMapButton: true,
    music: null,
    memoryUntil: '',
    ownerReferral: user?.referralCode ?? '',
    paid: false,
    views: 0,
    createdAt: now,
    updatedAt: now,
    reviewed: false,
    extraNames: 0,
    guests: [],
    album: { photos: [], coverId: null, thanks: '' },
  };
  await mutate((d) => void d.invitations.push(inv));
  if (advanced) redirect(`/org/editor/${inv.id}`);
  redirect(`/create/${inv.id}`);
}

type Text = { ar?: string; en?: string } | undefined;
const clip = (v: unknown, max = 300) => String(v ?? '').slice(0, max);
const l10n = (v: Text) => ({ ar: clip(v?.ar), en: clip(v?.en) || undefined });
const optional = (v: Text) => (v?.ar?.trim() ? l10n(v) : undefined);
/** فقرات البرنامج الكاملة بس (وقت ونص)، مرتّبة زي ما كتبها العميل */
function cleanProgram(items: DraftInput['program']) {
  if (!Array.isArray(items)) return undefined;
  const rows = items
    .slice(0, PROGRAM_MAX)
    .filter((item) => /^([01]\d|2[0-3]):[0-5]\d$/.test(item?.time) && item.label?.ar?.trim())
    .map((item) => ({ time: item.time, label: { ar: clip(item.label.ar, 60), en: clip(item.label.en, 60) || undefined } }));
  return rows.length ? rows : undefined;
}
const bounded = (n: unknown, min: number, max: number) => Math.min(max, Math.max(min, Number(n) || min));
const isUpload = (src: string) => /^\/api\/uploads\/[\w-]+\.\w+$/.test(src);

function addMonths(iso: string, months: number): number {
  const d = new Date(iso);
  d.setMonth(d.getMonth() + months);
  return d.getTime();
}

export async function saveDraft(id: string, input: DraftInput, revision: number): Promise<{ ok: boolean; revision?: number; conflict?: boolean }> {
  const inv = await findOwned(id);
  if (!inv || !canEdit(inv)) return { ok: false };
  const design = input.design == null ? undefined : sanitizeDesign(input.design);
  if (design === null) return { ok: false };
  if (inv.design || input.design) {
    const user = await currentUser();
    if (!inv.design || !design || user?.type !== 'organizer' || inv.ownerId !== user.id) return { ok: false };
  }
  const shade = templateShades(input.templateId).find((s) => s.id === input.shadeId);
  const eventAt = Number.isNaN(Date.parse(input.eventAt)) ? '' : input.eventAt;
  // الدعوة المدفوعة ما بتنقل لتاريخ فايت (بتصير ذكرى وبينقفل التعديل)
  if (inv.paid && (!eventAt || Date.parse(eventAt) <= Date.now())) return { ok: false };

  return mutate((d) => {
    const target = d.invitations.find((i) => i.id === id && i.ownerId === inv.ownerId);
    if (!target || !canEdit(target)) return { ok: false };
    if ((target.revision ?? 0) !== revision) return { ok: false, conflict: true };
    Object.assign(target, {
      revision: revision + 1,
      templateId: findTemplate(input.templateId).slug,
      design: design ?? undefined,
      shade: shade ?? target.shade,
      occasion: ['wedding', 'engagement', 'katb'].includes(input.occasion) ? input.occasion : target.occasion,
      lang: input.lang === 'both' ? 'both' : 'ar',
      coverMode: input.coverMode === 'photo' ? 'photo' : 'opening',
      opening: optional(input.opening),
      cover:
        input.cover && isUpload(input.cover.src)
          ? {
              src: input.cover.src,
              focusX: bounded(input.cover.focusX, 0, 100),
              focusY: bounded(input.cover.focusY, 0, 100),
              zoom: bounded(input.cover.zoom, 100, 200),
              overlay: bounded(input.cover.overlay, 0, 85),
            }
          : undefined,
      bride: l10n(input.bride),
      groom: l10n(input.groom),
      families: optional(input.families),
      intro: optional(input.intro),
      closing: optional(input.closing),
      note: optional(input.note),
      program: cleanProgram(input.program),
      eventAt,
      memoryUntil: eventAt ? new Date(addMonths(eventAt, SETTINGS.memoryMonths)).toISOString() : '',
      venue: l10n(input.venue),
      address: optional(input.address),
      mapUrl: /^https:\/\//.test(input.mapUrl ?? '') ? clip(input.mapUrl, 500) : undefined,
      showCountdown: Boolean(input.showCountdown),
      showMapButton: Boolean(input.showMapButton),
      music: input.music && isUpload(input.music.src) ? { src: input.music.src, title: clip(input.music.title, 80) } : null,
      updatedAt: new Date().toISOString(),
    } satisfies Partial<InvitationRecord>);
    return { ok: true, revision: target.revision };
  });
}

export async function uploadDraftFile(id: string, kind: 'image' | 'audio', file: File): Promise<{ src: string } | { error: string }> {
  if (!(await findOwned(id))) return { error: 'المسودة غير موجودة' };
  try {
    return { src: await saveUpload(file, kind) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'تعذّر رفع الملف' };
  }
}

export async function deleteDraft(id: string): Promise<void> {
  const inv = await findOwned(id);
  if (!inv || inv.publishedAt) throw new Error('not a draft');
  await mutate((d) => {
    const draft = d.invitations.find(i=>i.id===id && i.ownerId===inv.ownerId);
    if (!draft || draft.publishedAt) throw new Error('not a draft');
    d.invitations = d.invitations.filter((i) => i.id !== id);
  });
  revalidatePath('/account');
  revalidatePath('/org');
}

export async function checkSlug(id: string, slug: string): Promise<'ok' | 'invalid' | 'taken'> {
  if (!SLUG_PATTERN.test(slug)) return 'invalid';
  return (await db()).invitations.some((i) => i.slug === slug && i.id !== id) ? 'taken' : 'ok';
}

/**
 * زر النشر بصفحة المراجعة.
 * trial: نشر مجاني محدود المشاهدات. pay: المنظّم بيتخصم من رصيده، والعميل بيروح على الدفع.
 */
export async function publish(id: string, slug: string, mode: 'trial' | 'pay'): Promise<{ error: string }> {
  const inv = await findOwned(id);
  if (!inv || !canEdit(inv)) return { error: 'لا يمكن نشر هذه الدعوة' };
  if (publishIssues(inv).length) return { error: 'يرجى استكمال البيانات الأساسية قبل النشر' };
  const finalSlug = inv.publishedAt ? inv.slug : slug;
  if (!inv.publishedAt && (await checkSlug(id, finalSlug)) !== 'ok') return { error: 'يرجى اختيار رابط آخر' };
  await mutate((d) => {
    d.invitations.find((i) => i.id === id)!.slug = finalSlug;
  });

  const user = await currentUser();
  // بعد التسجيل: الدفع بيكمل لصفحة الدفع، والتجريبي بيرجع للمراجعة
  const next = mode === 'pay' ? `/checkout/new?invitation=${id}&type=invitation` : `/create/${id}/review`;
  if (!user) redirect(`/signup?next=${encodeURIComponent(next)}`);

  if (mode === 'pay') {
    if (user.type !== 'organizer') redirect(next);
    if (inv.paid) redirect(`/i/${finalSlug}/published`);
    if (!user.orgCredit?.balance) redirect('/org/credit');
    await mutate((d) => {
      const target = d.invitations.find((i) => i.id === id)!;
      if (target.paid) return;
      const credit = d.users.find((u) => u.id === user.id)?.orgCredit;
      if (!credit || credit.balance < 1) redirect('/org/credit');
      credit.balance -= 1;
      target.paid = true;
      target.publishedAt ??= new Date().toISOString();
    });
    redirect(`/i/${finalSlug}/published`);
  }

  if (!inv.publishedAt) {
    await mutate((d) => {
      d.invitations.find((i) => i.id === id)!.publishedAt = new Date().toISOString();
      const referrer = d.users.find((u) => u.referralCode === user.referredBy && u.id !== user.id);
      referrer?.ledger.push({ id: randomUUID(), initials: user.name.slice(0, 1), reason: 'نشر صديق دعوة تجريبية', createdAt: new Date().toISOString(), delta: 0, status: 'pending' });
    });
  }
  redirect(`/i/${finalSlug}/trial`);
}

/** عدّاد بس، بدون أي معلومة عن مين فتح. مشاهدات صاحب الدعوة ما بتنحسب */
export async function recordView(slug: string): Promise<void> {
  const inv = (await db()).invitations.find((i) => i.publishedAt && i.slug === slug);
  if (!inv || (await currentUser())?.id === inv.ownerId) return;
  await mutate((d) => {
    d.invitations.find((i) => i.id === inv.id)!.views++;
  });
}
