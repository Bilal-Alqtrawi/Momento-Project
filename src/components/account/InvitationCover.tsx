import Link from 'next/link';
import { Badge } from '@/components/ui';
import { findTemplate } from '@/lib/catalog';
import { formatShortDate } from '@/lib/format';
import { ACCOUNT, t, UI } from '@/lib/i18n';
import type { InvitationCard } from '@/lib/types';
import { COVER_CARD, CoverMeter, coverVars, FadingCover } from './CardCover';
import { cardTitle, type BadgeTone } from './cardState';

const S = ACCOUNT.ar.guests;

/** كرت الدعوة بصفحة الضيوف: الكرت كله رابط، وتحت الاسم عدد الضيوف */
export function InvitationCover({ card, badge, href }: { card: InvitationCard; badge: { label: string; tone: BadgeTone }; href: string }) {
  const date = formatShortDate(card.eventAt, card.timeZone);

  return (
    <Link href={href} style={coverVars(card)} className={COVER_CARD}>
      <FadingCover card={card} />
      <Badge tone={badge.tone} dot className="absolute start-3 top-3 shadow-xs ring-1 ring-ink/5 @max-[15rem]/card:start-2 @max-[15rem]/card:top-2.5">
        {badge.label}
      </Badge>

      <span className="relative flex flex-1 flex-col justify-between gap-3 bg-(--card-base) px-4 pt-2 pb-4 sm:px-5 sm:pb-5 @max-[15rem]/card:px-2.5 @max-[15rem]/card:pb-3">
        <span className="flex flex-col">
          <b className="font-display text-lg leading-snug @max-[15rem]/card:text-[15px] font-bold wrap-anywhere text-(--card-ink)">{cardTitle(card)}</b>
          <span className="mt-0.5 text-[13px] leading-snug text-(--card-muted)">{[t(findTemplate(card.templateId).name, 'ar'), date].filter(Boolean).join(' · ')}</span>
        </span>
        <CoverMeter label={S.barLabel} text={UI.ar.outOf(card.guestsCount, card.guestsLimit)} value={card.guestsCount} max={card.guestsLimit} />
      </span>
    </Link>
  );
}
