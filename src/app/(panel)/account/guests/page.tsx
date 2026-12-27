import type { Metadata } from 'next';
import Link from 'next/link';
import { CardThumb } from '@/components/account/CardThumb';
import { PageHeader } from '@/components/account/PageHeader';
import { SectionCard } from '@/components/account/SectionCard';
import { cardBadge, cardTitle, cardView } from '@/components/account/cardState';
import { ACCOUNT_GALLERY_HREF } from '@/components/landing/nav';
import { Badge, ButtonLink, ProgressBar } from '@/components/ui';
import { formatShortDate } from '@/lib/format';
import { ACCOUNT } from '@/lib/i18n';
import { getMyInvitations, getSettings } from '@/lib/mock';

export const metadata: Metadata = { title: ACCOUNT.ar.nav.guests, robots: { index: false } };

/** بيانات خاصة بالمستخدم ومعتمدة على الوقت */
export const dynamic = 'force-dynamic';

/** اختيار الدعوة قبل إدارة ضيوفها، للعميل والمنظّم */
export default async function GuestsIndexPage() {
  const [cards, settings] = await Promise.all([getMyInvitations(), getSettings()]);
  const s = ACCOUNT.ar.guests;
  const now = Date.now();

  return (
    <>
      <PageHeader title={ACCOUNT.ar.nav.guests} lead={s.indexLead} />

      {cards.length === 0 ? (
        <SectionCard className="items-center text-center">
          <h2 className="text-lg font-semibold">{s.indexEmptyTitle}</h2>
          <p className="text-sm text-ink-2">{s.indexEmptyBody}</p>
          <ButtonLink href={ACCOUNT_GALLERY_HREF}>{ACCOUNT.ar.board.emptyAction}</ButtonLink>
        </SectionCard>
      ) : (
        <ul className="grid gap-3.5 md:grid-cols-2 lg:gap-5 2xl:grid-cols-3">
          {cards.map((card) => {
            const badge = cardBadge(cardView(card, settings, now));
            const title = cardTitle(card);
            return (
              <li key={card.id}>
                <Link
                  href={`/account/i/${card.id}/guests`}
                  className="flex h-full items-center gap-4 rounded-[20px] border border-line bg-white p-4 shadow-xs transition hover:border-plum/30 hover:bg-tint-2/70 lg:rounded-3xl lg:p-5"
                >
                  <CardThumb card={card} layout="row" />
                  <span className="flex min-w-0 flex-1 flex-col gap-2">
                    <span className="flex items-start justify-between gap-2">
                      <b className="min-w-0 text-[15px] wrap-anywhere">{title}</b>
                      <Badge tone={badge.tone} className="shrink-0">{badge.label}</Badge>
                    </span>
                    <span className="flex flex-wrap justify-between gap-x-3 text-[13px] text-ink-3">
                      <span>{formatShortDate(card.eventAt, card.timeZone)}</span>
                      <span>
                        {s.count(card.guestsCount)} {s.ofLimit(card.guestsLimit)}
                      </span>
                    </span>
                    <ProgressBar value={card.guestsCount} max={card.guestsLimit} label={`${s.barLabel}: ${title}`} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
