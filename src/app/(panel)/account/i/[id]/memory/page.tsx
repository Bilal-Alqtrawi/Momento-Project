import { MEMORY_ENABLED } from '@/lib/features';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cardTitle } from '@/components/account/cardState';
import { MemoryPhotos } from '@/components/account/memory/MemoryPhotos';
import { PageHeader } from '@/components/account/PageHeader';
import { ThanksCard } from '@/components/account/memory/ThanksCard';
import { ButtonLink } from '@/components/ui';
import { formatNumber, formatShortDate } from '@/lib/format';
import { ACCOUNT } from '@/lib/i18n';
import { getMemoryPhotos, getMyInvitations, getSettings } from '@/lib/mock';

export const metadata: Metadata = { title: MEMORY_ENABLED ? ACCOUNT.ar.memory.title : 'Momento', robots: { index: false } };

/** بيانات خاصة بالمستخدم ومعتمدة على الوقت */
export const dynamic = 'force-dynamic';

export default async function MemoryPhotosPage({ params }: { params: Promise<{ id: string }> }) {
  if (!MEMORY_ENABLED) notFound();
  const { id } = await params;
  // TODO(backend): GET /api/invitations/:id، والخادم بيتحقق إنها إلك وإنها locked أو memory
  const [cards, settings] = await Promise.all([getMyInvitations(), getSettings()]);
  const card = cards.find((c) => c.id === id);
  if (!card) notFound();

  const S = ACCOUNT.ar.memory;
  const until = formatShortDate(card.memoryUntil, card.timeZone);
  const price = `${formatNumber(settings.memoryExtensionPrice)} ${settings.currency}`;
  // TODO(backend): POST /api/orders { type: 'memoryExtension' } وبيرجّع /checkout/:orderId (صفحة الدفع جاية)
  const extendHref = `/checkout/new?invitation=${card.id}&type=memoryExtension`;
  const expired = card.status === 'expired' || (card.status === 'memory' && new Date(card.memoryUntil).getTime() <= Date.now());
  const open = !expired && (card.status === 'locked' || card.status === 'memory');

  if (!open) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-line bg-white p-8 text-center">
        <h1 className="font-display text-xl font-bold">{expired ? S.expiredTitle : S.closedTitle}</h1>
        <p className="text-[15px] text-ink-2">{expired ? S.expiredBody(until) : S.closedBody}</p>
        <div className="flex flex-wrap justify-center gap-2.5">
          {expired && (
            <ButtonLink href={extendHref} variant="warning">
              {S.extend(price)}
            </ButtonLink>
          )}
          <ButtonLink href="/account" variant="neutral">
            {S.backToCards}
          </ButtonLink>
        </div>
      </div>
    );
  }

  const album = await getMemoryPhotos(card.id);

  return (
    <>
      <nav aria-label={ACCOUNT.ar.guests.crumbsLabel} className="text-[13px] text-ink-3 max-lg:hidden">
        <Link href="/account" className="text-plum hover:text-plum-deep">
          {ACCOUNT.ar.nav.cards}
        </Link>{' '}
        ‹ {cardTitle(card)} ‹ <span aria-current="page">{S.crumb}</span>
      </nav>

      <PageHeader
        title={S.title}
        lead={S.lead}
        mobile
        action={
          <ButtonLink href={`/i/${card.slug}`} variant="secondary" size="sm">
            {S.view}
          </ButtonLink>
        }
      />

      <div className="flex flex-wrap items-center gap-4 rounded-[18px] border border-orange/35 bg-warning-bg px-5 py-4">
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-warning">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
        <span className="min-w-[200px] flex-1 text-sm leading-7 text-warning-ink">
          {S.availableBefore} <b>{until}</b>. {S.availableAfter}
        </span>
        <ButtonLink href={extendHref} variant="warning" size="sm">
          {S.extend(price)}
        </ButtonLink>
      </div>

      <div className="grid items-start gap-[22px] lg:grid-cols-[1.6fr_1fr]">
        <MemoryPhotos
          invitationId={card.id}
          initialPhotos={album.photos}
          initialCoverId={album.coverId}
          maxPhotos={settings.maxMemoryPhotos}
          maxMb={settings.maxUploadMb}
        />
        <ThanksCard invitationId={card.id} initial={album.thanks} />
      </div>
    </>
  );
}
