'use client';

import { useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';

export interface TabItem<T extends string> {
  value: T;
  label: string;
  count?: number;
}

/** تبويبات بعدّاد. line للكمبيوتر (خط تحت)، pill للجوال (حبوب بتسكرول أفقي) */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  label,
  variant = 'line',
  panelId,
  className,
}: {
  items: TabItem<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  variant?: 'line' | 'pill' | 'board';
  panelId?: string;
  className?: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const selected = items.findIndex((item) => item.value === value);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const vertical = e.key === 'ArrowUp' || e.key === 'ArrowDown';
    if (!vertical && !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const buttons = listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]');
    if (vertical && (variant !== 'board' || buttons?.[0]?.offsetTop === buttons?.[3]?.offsetTop)) return;
    e.preventDefault();
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const i = Array.from(buttons ?? []).findIndex((button) => button === e.target);
    if (i < 0) return;
    let next = i;
    if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    else if (vertical) next = (i + 3) % items.length;
    else {
      /* بالـ RTL السهم الأيسر = التبويب التالي */
      const forward = (e.key === 'ArrowRight') !== rtl;
      next = (i + (forward ? 1 : -1) + items.length) % items.length;
    }
    onChange(items[next].value);
    buttons?.[next]?.focus();
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn(
        variant === 'board' && 'relative isolate grid grid-cols-3 gap-1 rounded-2xl border border-line bg-white p-1 sm:grid-cols-6',
        variant === 'line' && 'flex gap-7 border-b border-line',
        variant === 'pill' && 'flex gap-1.5 overflow-x-auto -m-1 p-1 scrollbar-none',
        className,
      )}
    >
      {variant === 'board' && selected >= 0 && (
        <span
          aria-hidden
          className="board-indicator pointer-events-none absolute inset-0 col-start-1 col-end-2 row-start-1 row-end-2 rounded-xl bg-tint"
          style={{ '--index': selected, '--column': selected % 3, '--row': Math.floor(selected / 3) } as CSSProperties}
        />
      )}
      {items.map((it) => {
        const on = it.value === value;
        return (
          <button
            key={it.value}
            type="button"
            role="tab"
            id={panelId && `${panelId}-${it.value}`}
            aria-controls={panelId}
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(it.value)}
            className={cn(
              'inline-flex shrink-0 items-center whitespace-nowrap transition',
              variant === 'board' && cn(
                'relative min-h-11 justify-center gap-1 rounded-xl text-xs font-semibold focus-visible:outline-offset-[-3px] sm:gap-2 sm:text-sm',
                on ? 'text-plum' : 'text-ink-2 hover:bg-tint-2/60 hover:text-plum',
              ),
              variant === 'line' && cn('-mb-px gap-2 border-b-[3px] px-1 pb-3 pt-2 text-[15px] font-semibold', on ? 'border-plum text-plum' : 'border-transparent text-ink-2 hover:text-ink'),
              variant === 'pill' && cn('gap-1 rounded-full px-3 py-1.75 text-xs', on ? 'bg-plum font-semibold text-white' : 'bg-surface text-ink hover:text-plum'),
            )}
          >
            {it.label}
            {it.count !== undefined &&
              (variant !== 'pill' ? (
                <span className={cn('min-w-5 rounded-md px-1.5 text-center text-xs leading-5 font-semibold tabular-nums transition-colors', on ? 'bg-plum text-white' : 'bg-surface text-ink-2')}>{it.count}</span>
              ) : (
                /* بالجوال العدد نص عادي جنب الاسم */
                <span>{it.count}</span>
              ))}
          </button>
        );
      })}
    </div>
  );
}
