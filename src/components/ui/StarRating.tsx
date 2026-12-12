'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';
import { UI } from '@/lib/i18n';

const MAX = 5;
const WORDS = ['', 'غير راضٍ', 'مقبول', 'جيد', 'جيد جداً', 'ممتاز'];

/**
 * تقييم من 5 نجوم. مجموعة راديو: Tab بيدخل مرة وحدة، والأسهم بتغيّر القيمة.
 * المرور بالماوس بيعاين التقييم، والضغطة بتثبّته مع حركة خفيفة.
 */
export function StarRating({
  value,
  onChange,
  label,
  itemLabel = (n) => UI.ar.outOf(n, MAX),
  showWord = true,
  className,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
  itemLabel?: (n: number) => string;
  showWord?: boolean;
  className?: string;
}) {
  const groupRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(0);
  const [popped, setPopped] = useState(0);
  const shown = hover || value;

  function pick(n: number) {
    onChange(n);
    setPopped(n);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    let next: number;
    if (e.key === 'Home') next = 1;
    else if (e.key === 'End') next = MAX;
    else if (e.key === 'ArrowUp') next = value + 1;
    else if (e.key === 'ArrowDown') next = value - 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') next = value + ((e.key === 'ArrowRight') !== rtl ? 1 : -1);
    else return;
    e.preventDefault();
    next = Math.min(MAX, Math.max(1, next));
    pick(next);
    groupRef.current?.querySelectorAll<HTMLElement>('[role="radio"]')[next - 1]?.focus();
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      <div ref={groupRef} role="radiogroup" aria-label={label} onKeyDown={onKeyDown} onMouseLeave={() => setHover(0)} className="flex">
        {Array.from({ length: MAX }, (_, i) => i + 1).map((n) => {
          const on = n <= shown;
          // بدون قيمة النجمة الأولى بتاخد التركيز
          const focusable = value === 0 ? n === 1 : n === value;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={n === value}
              aria-label={itemLabel(n)}
              tabIndex={focusable ? 0 : -1}
              onMouseEnter={() => setHover(n)}
              onClick={() => pick(n)}
              className="group grid size-10 cursor-pointer place-items-center rounded-lg"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                onAnimationEnd={() => setPopped(0)}
                className={cn(
                  'size-8 stroke-orange transition-[fill,transform,opacity] duration-200 ease-soft group-hover:scale-115 group-active:scale-90',
                  on ? 'fill-orange' : 'fill-transparent',
                  hover > 0 && n > value && n <= hover && 'opacity-70',
                  popped > 0 && n <= popped && 'animate-star-pop',
                )}
                style={popped > 0 && n <= popped ? { animationDelay: `${(n - 1) * 45}ms` } : undefined}
                strokeWidth="1.6"
                strokeLinejoin="round"
              >
                <path d="m12 2.8 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.9l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9z" />
              </svg>
            </button>
          );
        })}
      </div>
      {showWord && (
        <span aria-hidden className={cn('min-w-16 text-sm font-semibold transition-colors duration-200', hover && hover !== value ? 'text-ink-3' : 'text-orange-deep')}>
          {WORDS[shown]}
        </span>
      )}
    </div>
  );
}
