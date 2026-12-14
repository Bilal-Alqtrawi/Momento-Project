'use client';

import { memo, useState, type ReactNode } from 'react';
import { Button, CopyButton, Sheet } from '@/components/ui';
import { cn } from '@/lib/cn';
import { ACCOUNT } from '@/lib/i18n';
import type { Guest } from '@/lib/types';
import { Icon, ICONS } from './icons';

const s = ACCOUNT.ar.guests;

/** "الأستاذ أحمد وعائلته" */
export function fullName(guest: Guest): string {
  return guest.title ? `${guest.title} ${guest.name}` : guest.name;
}

/** الرابط الكامل بينعرف بالمتصفح بس */
const fullLink = (path: string) => (typeof window === 'undefined' ? path : `${window.location.origin}${path}`);

export const GuestRow = memo(function GuestRow({
  guest,
  path,
  displayLink,
  selected,
  onSelect,
  onRemove,
}: {
  guest: Guest;
  path: string;
  displayLink: string;
  selected: boolean;
  onSelect: (slug: string) => void;
  onRemove: (guest: Guest) => void;
}) {
  const [more, setMore] = useState(false);
  const name = fullName(guest);
  const seats = s.seats(guest.partySize);
  // cn ما بيدمج أصناف Button، فلازم !
  const iconButton = 'size-9 shrink-0 rounded-[10px]! p-0!';

  function whatsapp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(s.whatsappText(name, fullLink(path)))}`, '_blank', 'noopener,noreferrer');
  }

  // النص بيتحدّد وقت الضغط، عشان يكون فيه عنوان الموقع
  const copy = (className: string, idle: ReactNode, done: ReactNode) => (
    <CopyButton text={() => fullLink(path)} copiedLabel={done} variant="neutral" size="sm" className={className} title={s.copyShort}>
      {idle}
    </CopyButton>
  );

  return (
    <li className={cn('flex items-center gap-2.5 border-b border-line py-3 lg:gap-3 lg:rounded-xl lg:px-2', selected && 'lg:bg-tint-2')}>
      <button
        type="button"
        onClick={() => onSelect(guest.slug)}
        aria-pressed={selected}
        className="flex min-w-0 flex-1 items-center gap-2.5 text-start lg:gap-3"
      >
        <span
          aria-hidden
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-full bg-surface font-bold text-plum',
            selected && 'lg:bg-plum lg:text-white',
          )}
        >
          {guest.name.charAt(0)}
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-sm font-bold lg:text-[15px] lg:font-semibold">{name}</span>
          <span dir="ltr" className="truncate text-end text-xs text-ink-3 max-lg:hidden">
            {displayLink}
          </span>
          <span className="text-[11px] text-ink-3 lg:hidden">{seats}</span>
        </span>
      </button>
      <span className="whitespace-nowrap rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-ink-2 max-lg:hidden">{seats}</span>

      <button
        type="button"
        onClick={whatsapp}
        aria-label={s.whatsapp(name)}
        className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-orange text-ink transition hover:brightness-105"
      >
        <Icon d={ICONS.whatsapp} />
      </button>
      {copy(
        cn(iconButton, 'max-lg:hidden'),
        <>
          <Icon d={ICONS.copy} />
          <span className="sr-only">{s.copy(name)}</span>
        </>,
        <>
          <Icon d={ICONS.check} className="text-success" />
          <span className="sr-only">{ACCOUNT.ar.copied}</span>
        </>,
      )}
      <Button
        variant="neutral"
        size="sm"
        className={cn(iconButton, 'max-lg:hidden')}
        aria-label={s.remove(name)}
        aria-haspopup="dialog"
        onClick={() => onRemove(guest)}
      >
        <Icon d={ICONS.trash} className="text-error" />
      </Button>
      <Button
        variant="neutral"
        size="sm"
        className={cn(iconButton, 'lg:hidden')}
        aria-label={s.more(name)}
        aria-haspopup="dialog"
        onClick={() => setMore(true)}
      >
        <span aria-hidden>⋯</span>
      </Button>

      <Sheet open={more} onClose={() => setMore(false)} title={name}>
        <h2 className="text-lg font-bold">{name}</h2>
        <p dir="ltr" className="break-all text-end text-xs text-ink-3">
          {displayLink}
        </p>
        {copy('mt-2', s.copyShort, ACCOUNT.ar.copied)}
        <Button
          variant="danger"
          onClick={() => {
            setMore(false);
            onRemove(guest);
          }}
        >
          {s.removeShort}
        </Button>
      </Sheet>
    </li>
  );
});
