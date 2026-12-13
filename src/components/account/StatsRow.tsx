'use client';

import { useSearchParams } from 'next/navigation';
import { TAB_OF, type BoardTab } from './cardState';
import { selectBoardTab } from './boardTab';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { ACCOUNT } from '@/lib/i18n';
import type { InvitationCard } from '@/lib/types';

const ICONS = {
  all: 'M6 3h7a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM18 7v13a2 2 0 0 1-2 2H8',
  published: 'M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z',
  trial: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  drafts: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4',
  views: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
};

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cn('size-[18px]', className)}>
      <path d={d} />
    </svg>
  );
}

type Tile = { tab: 'all' | BoardTab; label: string; value: number; icon: string; chip: string; color: string };

/**
 * كمبيوتر: المشاهدات + 4 أرقام، وكل رقم بيفتح تبويبه باللوحة تحت.
 * جوال: المشاهدات والنقاط بس.
 */
export function StatsRow({ cards, points, pointsForReward }: { cards: InvitationCard[]; points: number; pointsForReward: number }) {
  const s = ACCOUNT.ar;
  const current = useSearchParams().get('tab') ?? 'all';
  const count = (tab: BoardTab) => cards.filter((card) => TAB_OF[card.status] === tab).length;
  const totalViews = cards.reduce((sum, c) => sum + c.viewsTotal, 0);

  const tiles: Tile[] = [
    { tab: 'all', label: s.stats.all, value: cards.length, icon: ICONS.all, chip: 'bg-surface text-ink', color: 'text-ink' },
    { tab: 'published', label: s.stats.published, value: count('published'), icon: ICONS.published, chip: 'bg-tint text-plum', color: 'text-plum' },
    { tab: 'trial', label: s.stats.trial, value: count('trial'), icon: ICONS.trial, chip: 'bg-warning-bg text-warning', color: 'text-warning' },
    { tab: 'drafts', label: s.stats.drafts, value: count('drafts'), icon: ICONS.drafts, chip: 'bg-surface text-ink-2', color: 'text-ink-2' },
  ];

  return (
    <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-[1.35fr_repeat(4,minmax(0,1fr))] lg:gap-3.5">
      <li className="relative isolate flex flex-col justify-between gap-3 overflow-hidden rounded-[22px] bg-shine p-4 text-white shadow-cta lg:p-5">
        <span aria-hidden className="pointer-events-none absolute -end-10 -top-14 -z-10 size-44 rounded-full border border-white/12" />
        <span aria-hidden className="pointer-events-none absolute -end-2 -top-6 -z-10 size-28 rounded-full border border-white/10" />
        <span aria-hidden className="pointer-events-none absolute -bottom-16 -start-10 -z-10 size-40 rounded-full bg-white/6 blur-2xl" />
        <span className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-white/85 lg:text-[13px]">{s.stats.totalViews}</span>
          <span className="grid size-9 place-items-center rounded-xl bg-white/15 max-lg:hidden">
            <Icon d={ICONS.views} />
          </span>
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="font-display text-[28px] leading-none font-bold tabular-nums lg:text-[36px]">{formatNumber(totalViews)}</span>
          <span className="text-xs text-white/70 max-lg:hidden">{s.stats.viewsHint}</span>
        </span>
      </li>

      {tiles.map((it) => {
        const on = current === it.tab;
        return (
          <li key={it.tab} className="max-lg:hidden">
            <button
              type="button"
              aria-label={`${s.stats.showOf(it.label)} (${formatNumber(it.value)})`}
              aria-pressed={on}
              onClick={() => selectBoardTab(it.tab, { scroll: true })}
              className="group flex size-full cursor-pointer flex-col justify-between gap-4 rounded-[22px] border border-line bg-white p-5 text-start shadow-xs transition-[translate,border-color,box-shadow] duration-200 hover:border-plum/25 hover:shadow-card-sm motion-safe:hover:-translate-y-0.5 aria-pressed:border-plum/40 aria-pressed:ring-4 aria-pressed:ring-plum/6"
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-ink-2">{it.label}</span>
                <span className={cn('grid size-9 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-105', it.chip)}>
                  <Icon d={it.icon} />
                </span>
              </span>
              <span className="flex w-full items-end justify-between gap-2">
                <span className={cn('font-display text-[32px] leading-none font-bold tabular-nums', it.color)}>{formatNumber(it.value)}</span>
                <span aria-hidden className="inline-flex items-center gap-1 text-xs font-semibold text-plum opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {s.stats.show}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="size-3.5 rtl:-scale-x-100">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </span>
            </button>
          </li>
        );
      })}

      <li className="flex flex-col justify-between gap-3 rounded-[22px] border border-line bg-white p-4 lg:hidden">
        <span className="text-xs text-ink-3">{s.points.title}</span>
        <span className="font-display text-[28px] leading-none font-bold text-plum tabular-nums">
          {formatNumber(points)} <span className="text-[13px] text-ink-3">/ {formatNumber(pointsForReward)}</span>
        </span>
      </li>
    </ul>
  );
}
