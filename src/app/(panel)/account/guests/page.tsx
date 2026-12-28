import type { Metadata } from 'next';
import { InvitationCover } from '@/components/account/InvitationCover';
import { PageHeader } from '@/components/account/PageHeader';
import { SectionCard } from '@/components/account/SectionCard';
import { CARD_GRID } from '@/components/account/cardGrid';
import { cardBadge, cardView } from '@/components/account/cardState';
import { ACCOUNT_GALLERY_HREF } from '@/components/landing/nav';
import { ButtonLink } from '@/components/ui';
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
        <ul className={CARD_GRID}>
          {cards.map((card) => {
            return (
              <li key={card.id}>
                <InvitationCover card={card} badge={cardBadge(cardView(card, settings, now))} href={`/account/i/${card.id}/guests`} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
