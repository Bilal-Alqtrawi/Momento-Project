'use client';

import { useEffect, useState } from 'react';
import { pad2, remainingUntil, type Remaining } from '@/lib/format';
import type { UIStrings } from '@/lib/i18n';

/** الوقت الباقي، بيتحدّث كل نص دقيقة. null لحد ما الصفحة تفتح، عشان ما يختلف عن نسخة الخادم */
export function useRemaining(iso: string) {
  const [left, setLeft] = useState<Remaining | null>(null);

  useEffect(() => {
    const tick = () => setLeft(remainingUntil(iso));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [iso]);

  return left;
}

/** العد التنازلي */
export function Countdown({ iso, ui }: { iso: string; ui: UIStrings }) {
  const left = useRemaining(iso);
  if (left?.done) return null;

  const boxes: [string, string, boolean][] = [
    [left ? String(left.days) : '–', ui.days, false],
    [left ? pad2(left.hours) : '–', ui.hours, false],
    [left ? pad2(left.minutes) : '–', ui.minutes, true],
  ];

  return (
    <div className="flex flex-col items-center gap-3">
      <span className="text-[13px] font-semibold text-plum md:text-[15px]">{ui.until}</span>
      <div className="flex gap-2 md:gap-2.5" role="timer" aria-live="off">
        {boxes.map(([n, label, last]) => (
          <span
            key={label}
            className={`flex w-[72px] flex-col items-center rounded-2xl border bg-white py-3 text-[11px] text-ink-3 md:w-[92px] md:rounded-[20px] md:py-4 md:text-[13px] ${last ? 'border-orange/50' : 'border-plum/15'}`}
          >
            <b className="font-display text-2xl text-plum md:text-[34px]">{n}</b>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
