import { SectionCard } from '@/components/account/SectionCard';
import { ButtonLink } from '@/components/ui';
import { cn } from '@/lib/cn';
import { ACCOUNT } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import { money, packHref } from './credit';

const S = ACCOUNT.ar.org;

/** باقات الرصيد. الوسطى مميّزة */
export function CreditPacks({ settings }: { settings: Settings }) {
  const packs = settings.orgPacks;
  const featured = Math.floor(packs.length / 2);

  return (
    <SectionCard id="packs" aria-labelledby="credit-title" className="scroll-mt-6 border border-line">
      <h2 id="credit-title" className="text-lg font-semibold">
        {S.buyCredit}
      </h2>
      <ul className="grid gap-3.5 md:grid-cols-3">
        {packs.map((p, i) => (
          <li key={p.count} className={cn('flex flex-col gap-1.5 rounded-[18px] p-4.5', i === featured ? 'border-2 border-plum bg-tint-2' : 'border border-line-strong')}>
            <b className="text-base">{S.packTitle(p.count)}</b>
            <span className="text-xs text-ink-3">{S.perInvite(money(p.price / p.count, settings))}</span>
            <span className={cn('font-display text-[26px] font-bold', i === featured && 'text-plum')}>{money(p.price, settings)}</span>
            <ButtonLink href={packHref(p.count)} variant={i === featured ? 'primary' : 'neutral'} size="sm" className="mt-1.5">
              {S.buy}
              <span className="sr-only"> {S.packTitle(p.count)}</span>
            </ButtonLink>
          </li>
        ))}
      </ul>
      <p className="text-xs text-ink-3">{S.packNote}</p>
    </SectionCard>
  );
}
