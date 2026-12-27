/** بيانات العرض للقوالب: أسماء الكروت، والدعوة التجريبية بنافذة المعاينة. آمن للاستيراد من المتصفح */
import { findTemplate, READY_TEXTS, templateShades } from './catalog';
import type { Invitation, TemplateSummary } from './types';

export type SampleNames = { bride: string; groom: string };

const NAMES: Partial<Record<TemplateSummary['art'], [string, string]>> = {
  emblem: ['سارة', 'محمد'],
  tatreez: ['زينة', 'آدم'],
  veil: ['تالا', 'سليم'],
  velvet: ['سارة', 'محمد'],
  candles: ['ليان', 'يزن'],
  court: ['جود', 'كرم'],
  marble: ['رند', 'عمر'],
  sea: ['ميس', 'آدم'],
  crystal: ['لين', 'زيد'],
  silk: ['سلمى', 'رامي'],
  mashrabiya: ['نور', 'علي'],
  envelope: ['هبة', 'سامي'],
  lanterns: ['قمر', 'نديم'],
  rosewater: ['ياسمين', 'عمر'],
  peacock: ['دانة', 'كريم'],
  dome: ['مريم', 'يوسف'],
  arches: ['بيسان', 'جاد'],
  jouri: ['جوري', 'آدم'],
};

export const sampleNames = (art: TemplateSummary['art']): [string, string] => NAMES[art] ?? ['سارة', 'محمد'];

/** يوم الختم على الكروت. موعد الدعوة التجريبية بنفس اليوم */
export const SAMPLE_DAY = 14;

/** أول يوم 14 بعد شهرين، الساعة 8 مساءً */
export function sampleEventAt(now = new Date()) {
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 2, SAMPLE_DAY));
  return `${date.toISOString().slice(0, 10)}T20:00:00+02:00`;
}

export function sampleInvitation({ slug, shadeId, names, eventAt }: { slug: string; shadeId?: string; names?: SampleNames; eventAt: string }): Invitation {
  const template = findTemplate(slug);
  const shades = templateShades(template.slug);
  const [bride, groom] = sampleNames(template.art);
  return {
    id: 'sample',
    slug: 'sample',
    status: 'draft',
    occasion: 'wedding',
    lang: 'ar',
    templateId: template.slug,
    shade: shades.find((s) => s.id === shadeId) ?? shades[0],
    coverMode: 'opening',
    opening: READY_TEXTS.opening[0],
    bride: { ar: names?.bride.trim() || bride },
    groom: { ar: names?.groom.trim() || groom },
    families: { ar: 'آل الخطيب وآل النجار' },
    intro: READY_TEXTS.intro[0],
    closing: READY_TEXTS.closing[0],
    program: [
      { time: '20:00', label: { ar: 'استقبال الضيوف' } },
      { time: '20:30', label: { ar: 'زفّة العروسين' } },
      { time: '21:30', label: { ar: 'العشاء' } },
      { time: '22:30', label: { ar: 'قطع الكعكة' } },
    ],
    eventAt,
    timeZone: 'Asia/Jerusalem',
    venue: { ar: 'قاعة الياسمين' },
    address: { ar: 'رام الله، شارع الإرسال' },
    mapUrl: 'https://maps.google.com/?q=Ramallah',
    showCountdown: true,
    showMapButton: true,
    music: null,
    viewsTotal: 0,
    trialLimit: 0,
    memoryUntil: eventAt,
    ownerReferral: '',
  };
}
