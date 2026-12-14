'use client';

import { ButtonLink } from '@/components/ui';
import { ACCOUNT } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { InvitationCard } from '@/lib/types';
import { InvitationBoard } from './InvitationBoard';
import { StatsRow } from './StatsRow';
import { ACCOUNT_GALLERY_HREF } from '@/components/landing/nav';

/** الأرقام والتبويبات بتستخدم نفس القائمة المحدّثة من الخادم */
export function CardsDashboard({
  initialCards: cards,
  points,
  settings,
  now,
}: {
  initialCards: InvitationCard[];
  points: number;
  settings: Settings;
  now: number;
}) {
  const s = ACCOUNT.ar;

  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-white px-6 py-14 text-center">
        <h2 className="text-xl font-bold">{s.board.emptyTitle}</h2>
        <p className="max-w-sm text-sm leading-relaxed text-ink-2">{s.board.emptyBody}</p>
        <ButtonLink href={ACCOUNT_GALLERY_HREF} className="mt-2">
          {s.board.emptyAction}
        </ButtonLink>
      </div>
    );
  }

  return (
    <>
      <StatsRow cards={cards} points={points} pointsForReward={settings.pointsForReward} />
      <InvitationBoard cards={cards} settings={settings} now={now} />
    </>
  );
}
