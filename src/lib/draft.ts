/** شكل بيانات المحرر السهل وفحوصات النشر. مشترك بين الخادم والمتصفح */
import type { Invitation } from './types';

export type DraftInput = Pick<
  Invitation,
  | 'design' | 'templateId' | 'occasion' | 'lang' | 'coverMode' | 'opening' | 'cover' | 'bride' | 'groom' | 'families' | 'intro'
  | 'closing' | 'note' | 'program' | 'eventAt' | 'venue' | 'address' | 'mapUrl' | 'showCountdown' | 'showMapButton' | 'music'
> & { shadeId: string };

export const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

/** أكثر عدد فقرات ببرنامج الحفل */
export const PROGRAM_MAX = 8;

export type EditorStep = 'cover' | 'names' | 'date' | 'text' | 'music';

/** الأشياء اللي بتوقف النشر (product-rules: النشر والدفع) */
export function publishIssues(d: Pick<Invitation, 'bride' | 'groom' | 'eventAt' | 'venue' | 'coverMode' | 'cover' | 'design'>): { step: EditorStep; message: string }[] {
  const issues: { step: EditorStep; message: string }[] = [];
  if (d.design && !d.design.layers.some(l => l.face === 'inside' && !l.hidden && l.opacity > 0)) {
    issues.push({ step: 'cover', message: 'أضيفوا عناصر لداخل الدعوة قبل النشر' });
  }
  if (d.coverMode === 'photo' && !d.cover) issues.push({ step: 'cover', message: 'لم تُرفع صورة الغلاف' });
  if (!d.bride.ar.trim() || !d.groom.ar.trim()) issues.push({ step: 'names', message: 'اسم العروس واسم العريس مطلوبان' });
  if (!d.eventAt) issues.push({ step: 'date', message: 'تاريخ المناسبة ووقتها مطلوبان' });
  else if (new Date(d.eventAt).getTime() <= Date.now()) issues.push({ step: 'date', message: 'تاريخ المناسبة في الماضي' });
  if (!d.venue.ar.trim()) issues.push({ step: 'date', message: 'اسم القاعة مطلوب' });
  return issues;
}

/** "2027-05-14" + "20:00" بتوقيت المنطقة → ISO مع فرق التوقيت الصحيح */
export function zonedIso(date: string, time: string, timeZone: string): string {
  if (!date) return '';
  const local = `${date}T${time || '20:00'}:00`;
  const guess = new Date(`${local}Z`);
  if (Number.isNaN(guess.getTime())) return '';
  const offset = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' })
    .formatToParts(guess)
    .find((p) => p.type === 'timeZoneName')!
    .value.replace('GMT', '');
  return `${local}${offset || '+00:00'}`;
}

/** عكس zonedIso: للحقول date و time */
export function splitZoned(iso: string, timeZone: string): { date: string; time: string } {
  if (!iso) return { date: '', time: '20:00' };
  const parts = new Intl.DateTimeFormat('en-GB', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}` };
}

/** قيم مؤقتة للمعاينة لحد ما تتعبّى الحقول، عشان الدعوة ما تطلع فاضية أو تنكسر */
export function withPlaceholders<T extends Pick<Invitation, 'bride' | 'groom' | 'venue' | 'eventAt'>>(inv: T): T {
  return {
    ...inv,
    bride: inv.bride.ar.trim() ? inv.bride : { ar: 'العروس', en: 'Bride' },
    groom: inv.groom.ar.trim() ? inv.groom : { ar: 'العريس', en: 'Groom' },
    venue: inv.venue.ar.trim() ? inv.venue : { ar: 'اسم القاعة', en: 'Venue' },
    eventAt: inv.eventAt && !Number.isNaN(Date.parse(inv.eventAt)) ? inv.eventAt : new Date(Date.now() + 60 * 86_400_000).toISOString(),
  };
}
