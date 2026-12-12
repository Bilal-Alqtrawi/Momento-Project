/** روابط "أضف للتقويم" — Google برابط، وiPhone بملف .ics */

export interface CalendarEvent {
  title: string;
  description?: string;
  location?: string;
  /** ISO */
  start: string;
  /** المدة بالدقائق (افتراضياً 4 ساعات) */
  durationMinutes?: number;
  url?: string;
}

const toUtcStamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function endOf(ev: CalendarEvent): Date {
  return new Date(new Date(ev.start).getTime() + (ev.durationMinutes ?? 240) * 60000);
}

export function googleCalendarUrl(ev: CalendarEvent): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.title,
    dates: `${toUtcStamp(new Date(ev.start))}/${toUtcStamp(endOf(ev))}`,
    details: [ev.description, ev.url].filter(Boolean).join('\n'),
    location: ev.location ?? '',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

export function icsContent(ev: CalendarEvent, uid: string): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Momento//Invitation//AR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}@momento.app`,
    `DTSTAMP:${toUtcStamp(new Date())}`,
    `DTSTART:${toUtcStamp(new Date(ev.start))}`,
    `DTEND:${toUtcStamp(endOf(ev))}`,
    `SUMMARY:${esc(ev.title)}`,
    ev.location ? `LOCATION:${esc(ev.location)}` : '',
    ev.description || ev.url ? `DESCRIPTION:${esc([ev.description, ev.url].filter(Boolean).join('\n'))}` : '',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n');
}

/** بينزّل ملف .ics بالمتصفح */
export function downloadIcs(ev: CalendarEvent, uid: string, filename = 'momento-invitation.ics') {
  const blob = new Blob([icsContent(ev, uid)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
