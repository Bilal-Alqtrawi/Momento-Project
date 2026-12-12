'use client';

import { Children, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * سلايدر كروت للجوال: سحب أفقي مع snap، ونقاط تحت بتبيّن الكرت الحالي وبتنقل عليه.
 * من md وطالع بيصير شبكة عادية (عمودين) وبتختفي النقاط.
 */
export function CardRail({
  children,
  label,
  slideLabels,
  className,
  grid = 'md:grid-cols-2',
}: {
  children: ReactNode;
  label: string;
  slideLabels: string[];
  className?: string;
  /** أعمدة الشبكة من md وطالع */
  grid?: string;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const items = Children.toArray(children);

  const onScroll = () => {
    const el = rail.current;
    if (!el) return;
    const mid = el.getBoundingClientRect().left + el.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const r = child.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    setActive(best);
  };

  const go = (i: number) => {
    rail.current?.children[i]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div
        ref={rail}
        onScroll={onScroll}
        role="group"
        aria-label={label}
        className={cn(
          '-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3.5 overflow-x-auto px-5 pt-1 pb-3 [scrollbar-width:none] md:mx-0 md:grid md:gap-5 md:overflow-visible md:p-0',
          grid,
        )}
      >
        {items.map((item, i) => (
          <div key={i} className="flex w-[84%] max-w-sm shrink-0 snap-center md:w-auto md:max-w-none">
            {item}
          </div>
        ))}
      </div>

      <div className="flex justify-center gap-2 md:hidden">
        {items.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={slideLabels[i]}
            aria-current={i === active ? 'true' : undefined}
            onClick={() => go(i)}
            className={cn('h-2 rounded-full transition-all duration-300 ease-soft', i === active ? 'w-6 bg-plum' : 'w-2 bg-plum/25 hover:bg-plum/40')}
          />
        ))}
      </div>
    </div>
  );
}
