'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { Badge, Button, ButtonLink, CopyButton, ProgressBar, Sheet } from '@/components/ui';
import { formatNumber } from '@/lib/format';
import { ACCOUNT } from '@/lib/i18n';
import { deleteDraft } from '@/lib/actions/invitations';
import type { Settings } from '@/lib/mock';
import type { InvitationCard as Card, Lang } from '@/lib/types';
import { QuickActions } from './QuickActions';
import { CardThumb } from './CardThumb';
import { cardActions, cardBadge, cardMeta, cardTitle, cardView, type CardAction } from './cardState';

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

  function renderAction(a: CardAction, { short = false, className }: { short?: boolean; className: string }) {
    const label = (short && a.short) || a.label;
    // اسم الدعوة بينضاف للقارئ الصوتي لأنه النصوص بتتكرر بين الكروت
    const ariaLabel = `${label}: ${title}`;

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
        <article className="flex min-w-0 flex-col gap-3 rounded-[20px] border border-line bg-white p-2.5 shadow-xs transition-[translate,border-color,box-shadow] duration-200 hover:border-plum/20 hover:shadow-card-sm motion-safe:hover:-translate-y-0.5 focus-within:border-plum/30 @2xl:grid @2xl:grid-cols-[32%_1fr_11rem] @2xl:items-center @2xl:gap-5 @2xl:pe-5">
          <h3 className="sr-only">{title}</h3>
          <div className="relative">
            <CardThumb card={card} layout="grid" lang={lang} />
            <QuickActions card={card} title={title} onDelete={() => setConfirming(true)} />
          </div>
          <div className="flex flex-col gap-2 px-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 @2xl:justify-start @2xl:gap-4">
              <Badge tone={badge.tone} className={badge.tone === 'warning' ? 'text-warning-ink!' : undefined}>{badge.label}</Badge>
              {view !== 'draft' && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2 tabular-nums">
                  <EyeIcon />
                  {isTrial ? s.viewsOf(views, card.trialLimit) : views} {ACCOUNT[lang].views}
                </span>
              )}
            </div>
            <p className="text-[13px] leading-5 text-ink-2">{cardMeta(card, view, settings, now, lang)}</p>
            {isTrial && (
              <ProgressBar className="h-1!" value={card.viewsTotal} max={card.trialLimit} label={s.viewsBar} tone={view === 'stopped' ? 'error' : 'orange'} />
            )}
          </div>
          <div className="mx-1.5 mt-auto flex flex-wrap gap-2 border-t border-line pt-3 pb-1.5 @2xl:m-0 @2xl:flex-col @2xl:border-0 @2xl:p-0">
            {renderAction(primary, { className: 'min-h-10 grow-2 rounded-xl! px-3! text-center not-hover:shadow-none!' })}
            {renderAction(secondary, { className: 'min-h-10 grow rounded-xl! px-3! text-center' })}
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

function EyeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4 text-plum">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
