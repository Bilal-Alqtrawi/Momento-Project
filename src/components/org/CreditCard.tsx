import Link from 'next/link';
import { ButtonLink, ProgressBar } from '@/components/ui';
import { formatNumber } from '@/lib/format';
import { ACCOUNT } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import { cn } from '@/lib/cn';
import { money, packHref, suggestPack } from './credit';

const S = ACCOUNT.ar.org;

/** كرت رصيد الدعوات، مع تنبيه لما الرصيد يقرب يخلص */
export function CreditCard({ balance, packSize, settings, buyHref = '/org/credit', className }: { balance: number; packSize: number; settings: Settings; buyHref?: string; className?: string }) {
  const suggestion = balance <= settings.lowCreditAt ? suggestPack(settings.orgPacks, packSize) : null;

  return (
    <section aria-label={S.creditTitle} className={cn('relative isolate flex flex-col gap-3.5 overflow-hidden rounded-[22px] bg-linear-150 from-night via-plum-dark to-plum-mid p-4.5 text-white shadow-cta lg:rounded-3xl lg:from-plum-light lg:via-plum lg:to-plum-dark lg:px-6.5 lg:py-6', className)}>
      <span aria-hidden className="pointer-events-none absolute -end-16 -top-20 -z-10 size-64 rounded-full border border-white/10" />
      <span aria-hidden className="pointer-events-none absolute -end-4 -top-8 -z-10 size-36 rounded-full border border-white/8" />
      <span className="text-xs font-bold text-orange-light lg:hidden">{S.accountTag}</span>
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-sm text-white/80 max-lg:sr-only">{S.creditTitle}</span>
          <span className="flex items-baseline gap-2">
            <span className="font-display text-[40px] leading-none font-extrabold lg:text-[52px]">{formatNumber(balance)}</span>
            <span className="text-sm text-white/70 lg:text-lg">{S.creditOf(packSize)}</span>
          </span>
        </div>
        <Link href={buyHref} className="shrink-0 rounded-full bg-white px-3 py-2 text-xs font-bold text-plum transition hover:bg-tint lg:px-5 lg:py-2.5 lg:text-sm">
          {S.buyCredit}
        </Link>
      </div>
      <ProgressBar value={balance} max={packSize} label={S.creditTitle} track="on-plum" />
      <span className="text-[13px] text-white/80 max-lg:hidden">{S.packLine(packSize, settings.includedNames)}</span>

      {suggestion && (
        <div role="status" className="flex flex-wrap items-center gap-3 rounded-2xl bg-warning-bg px-3.5 py-3 text-warning-ink">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-warning">
            <path d="M12 3 2 20h20L12 3zM12 10v4M12 17h.01" />
          </svg>
          <span className="min-w-[180px] flex-1 text-[13px] leading-6">
            <b>{balance === 0 ? S.empty : S.low}</b>{' '}
            {suggestion.saving > 0 ? S.lowSave(suggestion.pack.count, money(suggestion.saving, settings)) : S.lowPlain(suggestion.pack.count)}
          </span>
          <ButtonLink href={packHref(suggestion.pack.count)} variant="warning" size="sm">
            {S.buyN(suggestion.pack.count)}
          </ButtonLink>
        </div>
      )}
    </section>
  );
}
