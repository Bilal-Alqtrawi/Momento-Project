import type { ReactNode } from 'react';
import type { LiveKey } from '@/lib/types';

/** نجمة مثمّنة */
export function octagram(r: number) {
  const points = Array.from({ length: 16 }, (_, i) => {
    const radius = i % 2 ? r * 0.7654 : r;
    const a = ((i * 22.5 - 90) * Math.PI) / 180;
    return `${(radius * Math.cos(a)).toFixed(2)} ${(radius * Math.sin(a)).toFixed(2)}`;
  });
  return `M${points.join('L')}Z`;
}

const FLAME = (
  <>
    <circle cy="-6" r="13" fill="var(--lv-gold)" opacity=".28" />
    <path d="M0 -17Q7 -6 0 0Q-7 -6 0 -17" fill="var(--lv-light)" />
    <rect x="-3" y="1" width="6" height="12" rx="1" fill="#f6e8cf" />
  </>
);

const MARKS: Record<LiveKey, ReactNode> = {
  velvet: (
    <>
      <path d="M0 -12L8 -3L0 13L-8 -3Z" fill="var(--lv-light)" />
      <path d="M-8 -3H8L0 13Z" fill="var(--lv-gold)" />
    </>
  ),
  candles: FLAME,
  court: (
    <>
      <path d={octagram(12)} fill="var(--lv-ink)" />
      <path d={octagram(6)} fill="var(--lv-light)" />
    </>
  ),
  marble: (
    <>
      <circle r="9" fill="#fff" stroke="var(--lv-gold)" />
      <circle r="5" fill="var(--lv-gold)" />
    </>
  ),
  sea: (
    <>
      <circle r="13" fill="#ffb27a" opacity=".35" />
      <circle r="7.5" fill="#ffd9a0" />
    </>
  ),
};

/** علامة صغيرة من روح المشهد: كريستالة، شمعة، نجمة… */
export function Mark({ art, className }: { art: LiveKey; className?: string }) {
  return (
    <svg aria-hidden viewBox="-15 -20 30 38" className={className}>
      {MARKS[art]}
    </svg>
  );
}
