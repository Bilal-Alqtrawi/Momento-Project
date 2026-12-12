'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';
import { NavIcon } from './NavIcon';

const options = [
  { value: 'updated', label: 'آخر تعديل' },
  { value: 'event', label: 'المناسبة الأقدم أولاً' },
  { value: 'latest', label: 'المناسبة الأحدث أولاً' },
] as const;

export type InvitationOrder = (typeof options)[number]['value'];

export function InvitationSort({ value, onChange }: { value: InvitationOrder; onChange: (order: InvitationOrder) => void }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const selected = options.findIndex((option) => option.value === value);
  const [active, setActive] = useState<number | null>(null);
  const open = active !== null;

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setActive(null);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  function choose(index: number) {
    onChange(options[index].value);
    setActive(null);
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    const last = options.length - 1;
    switch (event.key) {
      case 'ArrowDown': setActive(open ? Math.min(active + 1, last) : selected); break;
      case 'ArrowUp': setActive(open ? Math.max(active - 1, 0) : selected); break;
      case 'Home': setActive(0); break;
      case 'End': setActive(last); break;
      case 'Escape': setActive(null); break;
      case 'Enter':
      case ' ':
        if (open) choose(active);
        else setActive(selected);
        break;
      default: return;
    }
    event.preventDefault();
  }

  return (
    <div ref={root} className="relative min-w-0 flex-1 sm:flex-none sm:w-48">
      <button
        type="button"
        role="combobox"
        aria-label="ترتيب الدعوات"
        aria-controls={id}
        aria-expanded={open}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onKeyDown={handleKey}
        onBlur={() => setActive(null)}
        onClick={() => setActive(open ? null : selected)}
        className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-ink-2 hover:border-plum/30 focus-visible:outline-plum aria-expanded:border-plum/50 aria-expanded:text-plum aria-expanded:ring-2 aria-expanded:ring-plum/10"
      >
        <span className="shrink-0 text-plum"><NavIcon d="M4 6h16M4 12h11M4 18h6" size={17} /></span>
        <span className="truncate">{options[selected].label}</span>
        <span className={cn('ms-auto shrink-0 text-plum motion-safe:transition-transform duration-200', open && 'rotate-180')}>
          <NavIcon d="m6 9 6 6 6-6" size={18} />
        </span>
      </button>
      <ul
        id={id}
        role="listbox"
        aria-label="ترتيب الدعوات"
        hidden={!open}
        onMouseDown={(event) => event.preventDefault()}
        className="absolute inset-x-0 top-full z-20 mt-2 space-y-1 rounded-2xl border border-line bg-white p-1.5 shadow-card motion-safe:animate-fade-up motion-safe:[animation-duration:160ms]"
      >
        {options.map((option, index) => (
          <li
            key={option.value}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === selected}
            onClick={() => choose(index)}
            onPointerMove={() => setActive(index)}
            className={cn(
              'flex min-h-11 cursor-pointer items-center justify-between gap-1 rounded-xl px-3 text-sm transition-colors',
              index === selected ? 'font-semibold text-plum' : 'text-ink-2',
              index === active && 'bg-tint text-plum',
            )}
          >
            {option.label}
            {index === selected && <NavIcon d="m5 12 4 4L19 6" size={17} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
