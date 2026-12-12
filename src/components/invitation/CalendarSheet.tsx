'use client';

import { Sheet } from '@/components/ui';
import { downloadIcs, googleCalendarUrl, type CalendarEvent } from '@/lib/calendar';
import type { UIStrings } from '@/lib/i18n';

const CalIcon = () => (
  <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
);

export function CalendarSheet({
  open,
  onClose,
  ui,
  event,
  summary,
  uid,
  dir,
}: {
  open: boolean;
  onClose: () => void;
  ui: UIStrings;
  event: CalendarEvent;
  summary: string;
  uid: string;
  dir: 'rtl' | 'ltr';
}) {
  return (
    <Sheet open={open} onClose={onClose} title={ui.calendarTitle} dir={dir}>
      <b className="text-center font-display text-[17px]">{ui.calendarTitle}</b>
      <span className="text-center text-xs text-ink-3">{summary}</span>
      <a
        href={googleCalendarUrl(event)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClose}
        className="mt-1.5 flex items-center gap-3 rounded-2xl border border-line px-4 py-3.5 text-sm font-semibold text-ink"
      >
        <span className="flex size-8 items-center justify-center rounded-[9px] bg-tint text-plum">
          <CalIcon />
        </span>
        {ui.googleCal}
      </a>
      <button
        type="button"
        onClick={() => {
          downloadIcs(event, uid);
          onClose();
        }}
        className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3.5 text-start text-sm font-semibold text-ink"
      >
        <span className="flex size-8 items-center justify-center rounded-[9px] bg-surface text-ink">
          <CalIcon />
        </span>
        {ui.appleCal}
      </button>
      <button type="button" onClick={onClose} className="p-2.5 text-sm font-semibold text-ink-3">
        {ui.cancel}
      </button>
    </Sheet>
  );
}
