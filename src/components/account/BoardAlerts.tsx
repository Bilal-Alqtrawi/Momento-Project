'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Sheet } from '@/components/ui';
import { ACCOUNT } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { InvitationCard } from '@/lib/types';
import { calendarDaysSince, cardActions, cardMeta, cardTitle, cardView } from './cardState';
import { NavIcon } from './NavIcon';

const bell = 'M18 9a6 6 0 0 0-12 0c0 4-2 6-2 8h16c0-2-2-4-2-8M10 20a2.5 2.5 0 0 0 4 0';
const reminderDays = 7;

function reminder(card: InvitationCard, settings: Settings, now: number) {
  const view = cardView(card, settings, now);
  const messages: string[] = [];
  if (view === 'stopped') messages.push('توقّف الرابط بعد نفاد المشاهدات التجريبية');
  if (view === 'trial' && card.viewsTotal >= settings.trialReminderAt) {
    messages.push(cardMeta(card, view, settings, now));
  }
  if (view === 'expiring') messages.push(cardMeta(card, view, settings, now));
  if (card.eventAt && ['live', 'trial', 'stopped', 'draft', 'locked'].includes(view)) {
    const days = -calendarDaysSince(card.eventAt, card.timeZone, now);
    if (days === 0) messages.push('المناسبة اليوم');
    else if (days > 0 && days <= reminderDays) {
      messages.push(days === 1 ? 'المناسبة غداً' : 'المناسبة بعد ' + ACCOUNT.ar.card.daysCount(days));
    }
  }
  if (!messages.length) return [];
  const [action] = cardActions(card, view, settings);
  if (!action.href) return [];
  return [{ id: card.id, title: cardTitle(card), message: messages.join(' · '), href: action.href, label: action.label }];
}

export function BoardAlerts({ cards, settings, now }: { cards: InvitationCard[]; settings: Settings; now: number }) {
  const [open, setOpen] = useState(false);
  const alerts = useMemo(() => cards.flatMap((card) => reminder(card, settings, now)), [cards, settings, now]);
  const title = 'تنبيهات الدعوات';
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${title} (${alerts.length})`}
        title={title}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-plum hover:border-plum/30"
        onClick={() => setOpen(true)}
      >
        <NavIcon d={bell} />
        <span className="max-md:sr-only">التنبيهات</span>
        {alerts.length > 0 && <span className="min-w-5 rounded-full bg-plum px-1 text-xs leading-5 text-white">{alerts.length}</span>}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={title}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          <button type="button" className="size-10 rounded-full text-xl hover:bg-surface" aria-label="إغلاق" onClick={() => setOpen(false)}>×</button>
        </div>
        {alerts.length === 0 && <p className="py-5 text-center text-sm text-ink-3">لا توجد تنبيهات حالياً</p>}
        <ul className="divide-y divide-line">
          {alerts.map(({ id, title, message, href, label }) => (
            <li key={id}>
              <Link href={href} onClick={() => setOpen(false)} className="block rounded-xl p-3 hover:bg-tint-2">
                <b>{title}</b>
                <p className="my-1 text-sm text-ink-2">{message}</p>
                <span className="text-sm font-semibold text-plum">{label} ←</span>
              </Link>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  );
}
