'use client';

import { MEMORY_ENABLED } from '@/lib/features';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { CopyButton } from '@/components/ui';
import type { InvitationCard } from '@/lib/types';
import { NavIcon } from './NavIcon';

const item = 'flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-semibold hover:bg-tint-2 hover:text-plum';

export function QuickActions({ card, title, onDelete }: { card: InvitationCard; title: string; onDelete: () => void }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const draft = card.status === 'draft';
  const memory = card.status === 'memory';
  const active = ['live', 'trial', 'locked'].includes(card.status);
  const publicLink = '/i/' + card.slug;

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div ref={root} className="absolute end-3 top-3 z-10 @max-[15rem]/card:end-2 @max-[15rem]/card:top-2" onKeyDown={(e) => {
      if (open && e.key === 'Escape') close();
    }}>
      <button
        type="button"
        ref={trigger}
        aria-label={`إجراءات سريعة · ${title}`}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
        className="grid size-9 place-items-center rounded-full border border-line bg-white/95 text-plum shadow-xs hover:bg-tint aria-expanded:bg-tint"
      >
        <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
          <circle cx="4" cy="10" r="1.7" /><circle cx="10" cy="10" r="1.7" /><circle cx="16" cy="10" r="1.7" />
        </svg>
      </button>
      {open && (
        <div id={id} className="absolute end-0 top-full mt-1 grid w-[min(12rem,100cqw-1rem)] rounded-2xl border border-line bg-white p-1.5 shadow-card motion-safe:animate-fade-up" onClick={close}>
          <Link className={item} href={memory ? publicLink : `/preview/${card.id}?full=1`} target="_blank" rel="noopener">
            <NavIcon d="M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0" size={17} />
            {MEMORY_ENABLED && memory ? 'عرض الذكرى' : 'معاينة الدعوة'}
          </Link>
          {(active || memory) && (
            <CopyButton
              text={() => window.location.origin + publicLink}
              variant="ghost"
              className="min-h-11 justify-start! rounded-lg! px-3! text-sm font-semibold!"
              icon={<NavIcon d="M9 9h11v11H9zM5 15V5a1 1 0 0 1 1-1h9" size={17} />}
            >
              نسخ الرابط
            </CopyButton>
          )}
          {active && (
            <Link className={item} href={`/account/i/${card.id}/guests`}>
              <NavIcon d="M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21a8 8 0 0 1 16 0" size={17} />
              إدارة الضيوف
            </Link>
          )}
          {MEMORY_ENABLED && card.status === 'expired' && (
            <Link className={item} href={`/checkout/new?invitation=${card.id}&type=memoryExtension`}>
              <NavIcon d="M3 6h18v13H3zM3 10h18M7 15h3" size={17} />
              تمديد الذكرى
            </Link>
          )}
          {(draft || card.status === 'stopped') && (
            <Link className={item} href={`/create/${card.id}/review`}>
              <NavIcon d="M5 4h14v16H5zM9 9h6M9 14h4" size={17} />
              مراجعة الدعوة
            </Link>
          )}
          {draft && (
            <button type="button" aria-haspopup="dialog" className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-semibold text-error hover:bg-error-bg" onClick={onDelete}>
              <NavIcon d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" size={17} />
              حذف المسودة
            </button>
          )}
        </div>
      )}
    </div>
  );
}
