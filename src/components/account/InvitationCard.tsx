'use client';

import { MEMORY_ENABLED } from '@/lib/features';
import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { Badge, Button, ButtonLink, CopyButton, ProgressBar, Sheet } from '@/components/ui';
import { formatNumber } from '@/lib/format';
import { ACCOUNT, t } from '@/lib/i18n';
import { findTemplate } from '@/lib/catalog';
import { deleteDraft } from '@/lib/actions/invitations';
import type { Settings } from '@/lib/mock';
import type { InvitationCard as Card, Lang } from '@/lib/types';
import { QuickActions } from './QuickActions';
import { CardThumb } from './CardThumb';
import { cardActions, cardBadge, cardMeta, cardTitle, cardView, type CardAction, type CardView } from './cardState';
import { cn } from '@/lib/cn';

export function InvitationCard({
  card,
  settings,
  now,
  layout = 'grid',
  lang = 'ar',
  onDeleted,
}: {
  card: Card;
  settings: Settings;
  /** وقت الخادم، عشان ما يختلف العرض بين الخادم والمتصفح */
  now: number;
  layout?: 'grid' | 'row';
  lang?: Lang;
  /** الصفحة بتشيل الكرت من القائمة وبتحدّث العدّادات. بدونها الكرت بيخفي حاله */
  onDeleted?: (id: string) => void;
}) {
  const notify = useToast();
  const s = ACCOUNT[lang].card;
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const view = cardView(card, settings, now);
  const badge = cardBadge(view, lang);
  const [primary, secondary] = cardActions(card, view, settings, lang);
  const title = cardTitle(card, lang);
  const templateName = t(findTemplate(card.templateId).name, lang);
  const isTrial = view === 'trial' || view === 'stopped';
  const views = formatNumber(card.viewsTotal);

  if (deleted) return null;

  function closeConfirm() {
    if (busy) return;
    setConfirming(false);
    setFailed(false);
  }

  async function confirmDelete() {
    setBusy(true);
    setFailed(false);
    try {
      await deleteDraft(card.id);
      notify('تم حذف المسودة');
      setConfirming(false);
      if (onDeleted) onDeleted(card.id);
      else setDeleted(true);
    } catch {
      setFailed(true);
      notify(s.deleteError, true);
    } finally {
      setBusy(false);
    }
  }

  async function shareMemory() {
    const url = window.location.origin + '/i/' + card.slug;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        notify(ACCOUNT[lang].copied);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      notify(lang === 'ar' ? 'تعذّرت المشاركة. جرّبوا نسخ الرابط من القائمة.' : 'Could not share. Try copying the link from the menu.', true);
    }
  }

  function renderAction(a: CardAction, { short = false, className }: { short?: boolean; className: string }) {
    const label = (short && a.short) || a.label;
    // اسم الدعوة بينضاف للقارئ الصوتي لأنه النصوص بتتكرر بين الكروت
    const ariaLabel = `${label}: ${title}`;

    if (a.action === 'share') {
      return <Button variant={a.variant} size="sm" className={className} aria-label={ariaLabel} onClick={shareMemory}>{label}</Button>;
    }
    if (a.action === 'copy') {
      return (
        <CopyButton text={() => window.location.origin + '/i/' + card.slug} copiedLabel={ACCOUNT[lang].copied} variant={a.variant} size="sm" className={className} title={ariaLabel}>
          {label}
        </CopyButton>
      );
    }
    return (
      <ButtonLink href={a.href ?? '#'} target={a.action === 'preview' ? '_blank' : undefined} variant={a.variant} size="sm" className={className} aria-label={ariaLabel}>
        {label}
      </ButtonLink>
    );
  }

  return (
    <>
      {layout === 'grid' ? (
        <article className="group flex min-w-0 flex-col gap-3 rounded-[22px] border border-line bg-white p-2.5 shadow-xs transition-[translate,border-color,box-shadow] duration-300 ease-soft hover:border-plum/20 hover:shadow-card-sm motion-safe:hover:-translate-y-1 focus-within:border-plum/30 @2xl:grid @2xl:grid-cols-[17rem_1fr_11rem] @2xl:items-center @2xl:gap-5 @2xl:pe-5">
          <div className="relative">
            <CardThumb card={card} layout="grid" />
            <Badge tone={badge.tone} dot className={cn('absolute start-2.5 top-2.5 z-1 shadow-xs ring-1 ring-ink/5', badge.tone === 'warning' && 'text-warning-ink!')}>{badge.label}</Badge>
            <QuickActions card={card} title={title} onDelete={() => setConfirming(true)} />
          </div>
          <div className="flex flex-col gap-2 px-1.5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 font-display text-base leading-relaxed font-bold text-balance wrap-anywhere">{title}</h3>
                {view !== 'draft' && !isTrial && (
                  <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-plum tabular-nums">
                    <EyeIcon />
                    {views}
                    <span className="sr-only">{ACCOUNT[lang].views}</span>
                  </span>
                )}
              </div>
              <p className="text-[13px] text-ink-3">{lang === 'ar' ? `قالب ${templateName}` : `${templateName} template`}</p>
            </div>
            <p className="flex min-w-0 items-start gap-1.5 text-[13px] leading-5 text-ink-2">
              <MetaIcon view={view} />
              <span>{cardMeta(card, view, settings, now, lang)}</span>
            </p>
            {MEMORY_ENABLED && card.status === 'memory' && (
              <div className="flex items-center justify-between gap-2 text-sm font-bold text-plum">
                <a href={`/i/${card.slug}`} target="_blank" rel="noopener" className="py-1 hover:underline">
                  {lang === 'ar' ? 'معاينة الذكرى' : 'Preview memory'} ↗
                </a>
                {view === 'expiring' && <button type="button" className="py-1 hover:underline" onClick={shareMemory}>{lang === 'ar' ? 'مشاركة' : 'Share'}</button>}
              </div>
            )}
            {isTrial && (
              <div className="flex items-center gap-2.5">
                <ProgressBar className="h-1.5! flex-1" value={card.viewsTotal} max={card.trialLimit} label={s.viewsBar} tone={view === 'stopped' ? 'error' : 'orange'} />
                <span className="shrink-0 text-xs font-bold text-ink-2 tabular-nums">{s.viewsOf(views, card.trialLimit)}</span>
              </div>
            )}
          </div>
          <div className="mx-1.5 mt-auto flex flex-wrap gap-2 pt-1 pb-1.5 @2xl:m-0 @2xl:flex-col @2xl:p-0">
            {renderAction(primary, { className: 'min-h-10 grow-2 rounded-xl! px-3! text-center not-hover:shadow-none!' })}
            {(MEMORY_ENABLED || view !== 'expired') && renderAction(secondary, { className: 'min-h-10 grow rounded-xl! px-3! text-center' })}
          </div>
        </article>
      ) : (
        <article className="flex items-center gap-3 rounded-[18px] bg-white p-3">
          <CardThumb card={card} layout="row" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h3 className="text-sm font-bold">{title}</h3>
            <Badge tone={badge.tone} className="self-start">
              {view === 'trial' ? `${badge.label} · ${card.viewsTotal}/${card.trialLimit}` : view === 'locked' ? s.badge.lockedShort : badge.label}
            </Badge>
            <span className="text-xs text-ink-3">
              {view === 'draft' ? s.meta.notPublished : isTrial ? s.viewsOfShort(views, card.trialLimit) : `${views} ${ACCOUNT[lang].views}`}
            </span>
          </div>
          {renderAction(primary, { short: true, className: 'flex-none whitespace-nowrap' })}
        </article>
      )}

      {view === 'draft' && layout === 'grid' && (
        <Sheet open={confirming} onClose={closeConfirm} title={s.deleteTitle}>
          <h2 className="text-lg font-bold">{s.deleteTitle}</h2>
          <p className="text-sm leading-relaxed text-ink-2">{s.deleteBody(title)}</p>
          {failed && (
            <p role="alert" className="text-sm font-semibold text-error">
              {s.deleteError}
            </p>
          )}
          <Button variant="danger-solid" className="mt-2" disabled={busy} onClick={confirmDelete}>
            {s.deleteConfirm}
          </Button>
          <Button variant="neutral" disabled={busy} onClick={closeConfirm}>
            {s.deleteCancel}
          </Button>
        </Sheet>
      )}
    </>
  );
}

/** أيقونة السطر الرمادي: تقويم للمناسبة، ساعة للمسودة والتجربة، صورة للذكرى */
function MetaIcon({ view }: { view: CardView }) {
  const d =
    view === 'draft' || view === 'trial' || view === 'stopped'
      ? 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z'
      : view === 'live' || view === 'locked'
        ? 'M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z'
        : 'M4 5h16v14H4zM4 15l4-4 5 5M14 13l2-2 4 4M15.5 8.5h.01';
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 size-4 shrink-0 text-ink-3">
      <path d={d} />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
