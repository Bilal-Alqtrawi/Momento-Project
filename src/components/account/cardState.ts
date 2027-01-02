/** منطق كرت الدعوة: الحالة المعروضة، الشارة، السطر الرمادي، والأزرار. بدون JSX. */
import { MEMORY_ENABLED } from '@/lib/features';
import type { ButtonVariant } from '@/components/ui';
import { formatNumber, formatShortDate, formatWeekday } from '@/lib/format';
import { ACCOUNT, t, UI } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { InvitationCard, InvitationStatus, Lang } from '@/lib/types';

export type CardView = InvitationStatus | 'expiring';

export type BoardTab = 'published' | 'trial' | 'drafts' | 'weddingDay' | 'memory';

export const TAB_OF: Record<CardView, BoardTab> = {
  live: 'published',
  trial: 'trial',
  stopped: 'trial',
  draft: 'drafts',
  locked: 'weddingDay',
  memory: 'memory',
  expiring: 'memory',
  expired: 'memory',
};

const DAY = 86_400_000;

const daysLeft = (iso: string, now: number) => Math.ceil((new Date(iso).getTime() - now) / DAY);

/** فرق الأيام بالتقويم (مش كل 24 ساعة) حسب منطقة الدعوة */
export function calendarDaysSince(iso: string, timeZone: string, now: number): number {
  const day = (d: Date) => Date.parse(new Intl.DateTimeFormat('en-CA', { timeZone }).format(d));
  return Math.round((day(new Date(now)) - day(new Date(iso))) / DAY);
}

export function cardView(card: InvitationCard, settings: Settings, now: number): CardView {
  if (MEMORY_ENABLED && card.status === 'memory' && daysLeft(card.memoryUntil, now) <= settings.memoryWarnDays) return 'expiring';
  return card.status;
}

export function cardTitle(card: InvitationCard, lang: Lang = 'ar'): string {
  if (!card.named) return lang === 'ar' ? `${UI.ar.occasion[card.occasion]} جديدة` : `New ${UI.en.occasion[card.occasion]}`;
  return ACCOUNT[lang].card.title(card.occasion, t(card.bride, lang), t(card.groom, lang));
}

export type BadgeTone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

const TONES: Record<CardView, BadgeTone> = {
  live: 'success',
  draft: 'neutral',
  locked: 'neutral',
  memory: 'info',
  trial: 'warning',
  stopped: 'error',
  expiring: 'warning',
  expired: 'error',
};

export function cardBadge(view: CardView, lang: Lang = 'ar'): { label: string; tone: BadgeTone } {
  if (!MEMORY_ENABLED && (view === 'memory' || view === 'expired')) {
    const label = view === 'expired' ? (lang === 'ar' ? 'دعوة منتهية' : 'Expired') : (lang === 'ar' ? 'مناسبة سابقة' : 'Past event');
    return { label, tone: 'neutral' };
  }
  return { label: ACCOUNT[lang].card.badge[view], tone: TONES[view] };
}

export function cardMeta(card: InvitationCard, view: CardView, settings: Settings, now: number = Date.now(), lang: Lang = 'ar'): string {
  const s = ACCOUNT[lang].card;
  if (!MEMORY_ENABLED && (view === 'memory' || view === 'expired')) return formatShortDate(card.eventAt, card.timeZone);
  const until = () => formatShortDate(card.memoryUntil, card.timeZone);

  switch (view) {
    case 'live':
      return s.meta.live(`${formatWeekday(card.eventAt, card.timeZone, lang)} ${formatShortDate(card.eventAt, card.timeZone)}`);
    case 'draft':
      return s.meta.draft(s.ago(calendarDaysSince(card.updatedAt, card.timeZone, now)));
    case 'locked':
      return s.meta.locked;
    case 'trial':
      return s.meta.trial(s.viewsCount(Math.max(0, card.trialLimit - card.viewsTotal)));
    case 'stopped':
      return s.meta.stopped(card.trialLimit);
    case 'expiring':
      return s.meta.expiring(s.daysCount(Math.max(1, Math.min(settings.memoryWarnDays, daysLeft(card.memoryUntil, now)))), until());
    case 'memory':
      return s.meta.memory(until());
    case 'expired':
      return s.meta.expired(until());
  }
}

export interface CardAction {
  label: string;
  /** النص القصير لكرت الجوال */
  short?: string;
  href?: string;
  action?: 'share' | 'copy' | 'preview';
  variant: ButtonVariant;
}

/** الفعل الأساسي بلونين بس: primary للمشاركة والدفع، وsoft للمتابعة والمعاينة. الحالة بتوضحها الشارة مش الزر */
export function cardActions(card: InvitationCard, view: CardView, settings: Settings, lang: Lang = 'ar'): [CardAction, CardAction] {
  const s = ACCOUNT[lang].card.actions;
  // TODO: المحرر /create/:draftId وصفحة /i/:slug/published جايين
  const editHref = `/create/${card.id}`;
  const guestsHref = `/account/i/${card.id}/guests`;
  const photosHref = `/account/i/${card.id}/memory`;
  // TODO(backend): POST /api/orders وبيرجّع /checkout/:orderId (صفحة الدفع جاية)
  const checkoutHref = (type: 'invitation' | 'memoryExtension') => `/checkout/new?invitation=${card.id}&type=${type}`;

  const edit: CardAction = { label: s.edit, href: editHref, variant: 'neutral' };
  const copy: CardAction = { label: ACCOUNT[lang].copyLink, action: 'copy', variant: 'neutral' };

  if (!MEMORY_ENABLED && (view === 'memory' || view === 'expired')) {
    const href = view === 'expired' ? `/preview/${card.id}?full=1` : `/i/${card.slug}`;
    return [{ label: lang === 'ar' ? 'معاينة الدعوة' : 'Preview invitation', action: 'preview', href, variant: 'soft' }, copy];
  }

  switch (view) {
    case 'live':
      return [{ label: s.share, short: s.shareShort, href: `/i/${card.slug}/published`, variant: 'primary' }, edit];
    case 'draft':
      return [
        { label: s.continue, href: editHref, variant: 'soft' },
        { label: lang === 'ar' ? 'معاينة' : 'Preview', action: 'preview', href: `/preview/${card.id}?full=1`, variant: 'neutral' },
      ];
    case 'trial':
      return [{ label: s.pay, short: s.payShort, href: checkoutHref('invitation'), variant: 'primary' }, edit];
    case 'stopped':
      return [{ label: s.revive, short: s.reviveShort, href: checkoutHref('invitation'), variant: 'primary' }, edit];
    case 'locked':
      return [{ label: s.guestLinks, short: s.guestLinksShort, href: guestsHref, variant: 'primary' }, copy];
    case 'memory':
      return [{ label: s.photos, href: photosHref, variant: 'soft' }, { label: lang === 'ar' ? 'مشاركة' : 'Share', action: 'share', variant: 'neutral' }];
    case 'expiring':
    case 'expired': {
      const price = `${formatNumber(settings.memoryExtensionPrice)} ${settings.currency}`;
      return [
        { label: s.extend(price), short: s.extendShort, href: checkoutHref('memoryExtension'), variant: 'primary' },
        { label: s.photos, href: photosHref, variant: 'neutral' },
      ];
    }
  }
}
