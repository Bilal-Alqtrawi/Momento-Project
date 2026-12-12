'use client';

import { LogoMark } from '@/components/ui';
import { cn } from '@/lib/cn';
import { SITE } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { CopyIcon } from './icons';
import { useReveal } from './useReveal';

/**
 * بطاقة نقاط توضيحية (متل لوحة العميل): شريط النقاط بيتعبّى لما توصل للشاشة.
 * زخرفة بس (aria-hidden): الأرقام والرابط أمثلة، والشرح الحقيقي بالنص جنبها.
 */
export function PointsCard({ lang, total }: { lang: Lang; total: number }) {
  const c = SITE[lang].loyalty.card;
  const have = Math.max(1, Math.round(total * 0.6));
  const { ref, state } = useReveal<HTMLDivElement>(0.3);

  return (
    <div ref={ref} data-reveal={state} aria-hidden className="group relative mx-auto w-full max-w-sm">
      {/* كرت خلفي للعمق */}
      <span className="absolute inset-x-6 -top-3 bottom-6 -z-1 rotate-3 rounded-3xl bg-white/60 ring-1 ring-line" />

      <div className="flex flex-col gap-5 rounded-3xl bg-white p-5 shadow-card ring-1 ring-line md:p-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">{c.title}</span>
          <span className="flex size-8 items-center justify-center rounded-full bg-tint">
            <LogoMark className="w-5 text-plum" />
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <p className="flex items-baseline gap-2">
            <span className="font-display text-5xl leading-none font-bold text-shine">{have}</span>
            <span className="text-sm text-ink-3">{c.of(total)}</span>
          </p>
          <div className="flex gap-1">
            {Array.from({ length: total }, (_, i) => (
              <span
                key={i}
                className={cn(
                  'h-2 flex-1 rounded-full transition-colors duration-300',
                  i < have ? 'bg-plum group-data-[reveal=hidden]:bg-plum/10' : 'bg-plum/10',
                )}
                style={{ transitionDelay: `${300 + i * 60}ms` }}
              />
            ))}
          </div>
          <span className="text-xs font-medium text-orange">{c.left(total - have)}</span>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold text-ink-3">{c.link}</span>
          <div className="flex items-center justify-between gap-2 rounded-xl bg-tint-2 py-1.5 ps-3 pe-1.5 ring-1 ring-line">
            <span dir="ltr" lang="en" className="truncate text-[13px] font-medium text-ink">
              {c.sampleLink}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-shine px-2.5 py-1.5 text-[11px] font-semibold text-white">
              <CopyIcon className="size-3.5" />
              {c.copy}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-semibold text-ink-3">{c.activity}</span>
          <ul className="flex flex-col divide-y divide-line">
            {c.when.map((w, i) => (
              <li
                key={w}
                className="flex items-center gap-3 py-2.5 transition duration-500 ease-soft group-data-[reveal=hidden]:translate-y-2 group-data-[reveal=hidden]:opacity-0"
                style={{ transitionDelay: `${900 + i * 150}ms` }}
              >
                <span dir="ltr" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-success-bg font-display text-xs font-bold text-success">+1</span>
                <span className="flex-1 text-[13px] text-ink-2">{c.entry}</span>
                <span className="text-[11px] text-ink-3">{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
