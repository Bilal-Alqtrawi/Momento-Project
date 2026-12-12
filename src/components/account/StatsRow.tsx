import { TAB_OF, type BoardTab } from './cardState';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { ACCOUNT } from '@/lib/i18n';
import type { InvitationCard } from '@/lib/types';

/** كمبيوتر: 5 أرقام. جوال: المشاهدات والنقاط بس */
export function StatsRow({ cards, points, pointsForReward }: { cards: InvitationCard[]; points: number; pointsForReward: number }) {
  const s = ACCOUNT.ar;
  const count = (tab: BoardTab) => cards.filter((card) => TAB_OF[card.status] === tab).length;
  const totalViews = cards.reduce((sum, c) => sum + c.viewsTotal, 0);

  const counts = [
    { label: s.stats.all, value: cards.length, color: 'text-ink' },
    { label: s.stats.published, value: count('published'), color: 'text-plum' },
    { label: s.stats.trial, value: count('trial'), color: 'text-warning' },
    { label: s.stats.drafts, value: count('drafts'), color: 'text-ink-3' },
  ];

  const box = 'flex flex-col gap-0.5 rounded-[18px] p-3.5 lg:gap-1 lg:rounded-[20px] lg:px-5 lg:py-4.5';
  const label = 'text-xs lg:text-[13px]';
  const value = 'font-display text-[26px] font-bold lg:text-[30px]';

  return (
    <dl className="grid grid-cols-2 gap-2.5 lg:grid-cols-5 lg:gap-3.5">
      {counts.map((it) => (
        <div key={it.label} className={cn(box, 'bg-white max-lg:hidden')}>
          <dt className={cn(label, 'text-ink-3')}>{it.label}</dt>
          <dd className={cn(value, it.color)}>{formatNumber(it.value)}</dd>
        </div>
      ))}
      <div className={cn(box, 'bg-shine text-white')}>
        <dt className={cn(label, 'text-white/80')}>{s.stats.totalViews}</dt>
        <dd className={value}>{formatNumber(totalViews)}</dd>
      </div>
      <div className={cn(box, 'bg-white lg:hidden')}>
        <dt className={cn(label, 'text-ink-3')}>{s.points.title}</dt>
        <dd className={cn(value, 'text-plum')}>
          {formatNumber(points)} <span className="text-[13px] text-ink-3">/ {formatNumber(pointsForReward)}</span>
        </dd>
      </div>
    </dl>
  );
}
