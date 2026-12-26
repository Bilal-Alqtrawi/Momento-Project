import type { Lang } from './types';

/**
 * التاريخ بأسماء الأشهر الشامية (أيار، حزيران…) وبأرقام لاتينية متل التصميم.
 * ar-SY بيعطي أسماء الأشهر الشامية.
 */
const valid = (iso: string) => Boolean(iso) && !Number.isNaN(Date.parse(iso));

export function formatEventDate(iso: string, timeZone: string, lang: Lang): string {
  if (!valid(iso)) return '';
  const d = new Date(iso);
  const out = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SY-u-nu-latn' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone,
  }).format(d);
  // "الجمعة، 14 أيار 2027" → "الجمعة 14 أيار 2027"
  return lang === 'ar' ? out.replace('، ', ' ') : out;
}

/** "الساعة 8 مساءً" أو "8:30 PM" */
export function formatEventTime(iso: string, timeZone: string, lang: Lang): string {
  if (!valid(iso)) return '';
  const parts = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone }).formatToParts(new Date(iso));
  const h24 = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const min = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const h12 = ((h24 + 11) % 12) + 1;
  const hm = min === '00' ? `${h12}` : `${h12}:${min}`;
  if (lang === 'en') return `${h12}:${min} ${h24 >= 12 ? 'PM' : 'AM'}`;
  const period = h24 >= 12 ? (h24 >= 17 ? 'مساءً' : 'ظهراً') : 'صباحاً';
  return `الساعة ${hm} ${period}`;
}

/** التاريخ لحاله بأسماء الأشهر الشامية: 5 كانون الأول 2026 */
export function formatDay(iso: string, timeZone: string): string {
  if (!valid(iso)) return '';
  return new Intl.DateTimeFormat('ar-SY-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone }).format(new Date(iso));
}

/** تاريخ قصير 14.05.2027 */
export function formatShortDate(iso: string, timeZone: string): string {
  if (!valid(iso)) return '';
  const parts = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('day')}.${get('month')}.${get('year')}`;
}

/** اسم اليوم لحاله: "الجمعة" */
export function formatWeekday(iso: string, timeZone: string, lang: Lang): string {
  if (!valid(iso)) return '';
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SY' : 'en-GB', { weekday: 'long', timeZone }).format(new Date(iso));
}

/** أجزاء التاريخ لحالها، للتصاميم اللي بتكبّر رقم اليوم. null إذا التاريخ مش محدد */
export function eventDateParts(iso: string, timeZone: string, lang: Lang) {
  if (!valid(iso)) return null;
  const parts = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SY-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return { weekday: formatWeekday(iso, timeZone, lang), day: get('day'), month: get('month'), year: get('year') };
}

/** شهر المناسبة: عدد أيامه، وأول يوم بالأسبوع (0 الأحد). null إذا التاريخ مش محدد */
export function monthGrid(iso: string, timeZone: string) {
  if (!valid(iso)) return null;
  const [year, month, day] = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone }).format(new Date(iso)).split('-').map(Number);
  return { day, days: new Date(Date.UTC(year, month, 0)).getUTCDate(), first: new Date(Date.UTC(year, month - 1, 1)).getUTCDay() };
}

/** "20:30" ← "8:30" */
export function formatClock(time: string): string {
  const [h, m] = time.split(':');
  return `${((Number(h) + 11) % 12) + 1}:${m}`;
}

export interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  done: boolean;
}

export function remainingUntil(iso: string, now: number = Date.now()): Remaining {
  const diff = valid(iso) ? new Date(iso).getTime() - now : 0;
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, done: true };
  const minutesTotal = Math.floor(diff / 60000);
  return {
    days: Math.floor(minutesTotal / 1440),
    hours: Math.floor((minutesTotal % 1440) / 60),
    minutes: minutesTotal % 60,
    done: false,
  };
}

export const pad2 = (n: number) => String(n).padStart(2, '0');

/** رقم بفواصل الآلاف وأرقام لاتينية متل التصميم: 1,750 */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(n);
}
