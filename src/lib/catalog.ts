/**
 * القوالب ودرجاتها والنصوص الجاهزة. آمن للاستيراد من المتصفح.
 * TODO(backend): GET /api/templates و GET /api/ready-texts (بتنضاف وبتتعدّل من لوحة الإدارة).
 */
import type { L10n, Shade, TemplateSummary } from './types';

const light = (id: string, name: string, bg: string, main: string, accent: string): Shade => ({
  id,
  name,
  bg,
  main,
  accent,
  muted: '#6B636B',
  btnBg: main,
  btnFg: bg,
});

export const SHADES: Record<string, Shade> = {
  royal: {
    id: 'royal',
    name: 'موف ملكي',
    bg: 'linear-gradient(160deg,#9A0D6D 0%,#7A0350 45%,#4E0233 100%)',
    main: '#FFFFFF',
    accent: '#F6B04F',
    muted: 'rgba(255,255,255,0.78)',
    btnBg: '#FFFFFF',
    btnFg: '#820355',
  },
  night: {
    id: 'night',
    name: 'ليل وذهب',
    bg: '#141014',
    main: '#FFFFFF',
    accent: '#F4900C',
    muted: '#BDB4BB',
    btnBg: '#F4900C',
    btnFg: '#141014',
  },
  emerald: {
    id: 'emerald',
    name: 'زمردي',
    bg: 'linear-gradient(160deg,#0F4C47 0%,#0A2E2B 100%)',
    main: '#FFFFFF',
    accent: '#F6D9A0',
    muted: 'rgba(255,255,255,0.76)',
    btnBg: '#F6D9A0',
    btnFg: '#0A2E2B',
  },
  ivory: light('ivory', 'عاجي', '#FFFBF6', '#4E0233', '#C27A1A'),
  white: light('white', 'أبيض', '#FFFFFF', '#141014', '#820355'),
  rose: light('rose', 'وردي', '#F9E4EF', '#820355', '#C26E00'),
};

export const TEMPLATES: TemplateSummary[] = [
  {
    slug: 'royal',
    name: { ar: 'ملكي', en: 'Royal' },
    style: 'lux',
    occasions: ['wedding', 'engagement'],
    tagline: { ar: 'إطار مزدوج', en: 'Double frame' },
    art: 'royal',
  },
  {
    slug: 'pure-white',
    name: { ar: 'أبيض نقي', en: 'Pure White' },
    style: 'min',
    occasions: ['wedding', 'engagement'],
    tagline: { ar: 'قوس رفيع', en: 'Fine arch' },
    art: 'pure',
  },
  {
    slug: 'night',
    name: { ar: 'ليل', en: 'Night' },
    style: 'lux',
    occasions: ['wedding'],
    tagline: { ar: 'نجوم', en: 'Stars' },
    art: 'night',
  },
  {
    slug: 'roses',
    name: { ar: 'ورد', en: 'Roses' },
    style: 'soft',
    occasions: ['wedding', 'engagement'],
    tagline: { ar: 'رسم زهور', en: 'Floral lines' },
    art: 'rose',
  },
  {
    slug: 'aqd-qiran',
    name: { ar: 'عقد قران', en: 'Aqd Qiran' },
    style: 'min',
    occasions: ['katb'],
    tagline: { ar: 'قوس إسلامي', en: 'Islamic arch' },
    art: 'katb',
  },
  {
    slug: 'wax-seal',
    name: { ar: 'ختم الشمع', en: 'Wax Seal' },
    style: 'soft',
    occasions: ['wedding', 'engagement', 'katb'],
    tagline: { ar: 'ظرف يُفتح', en: 'Opening envelope' },
    art: 'wax',
  },
];

/** ثلاث درجات لكل قالب، الأولى هي الافتراضية */
const TEMPLATE_SHADES: Record<string, string[]> = {
  royal: ['royal', 'night', 'ivory'],
  'pure-white': ['white', 'ivory', 'rose'],
  night: ['night', 'emerald', 'royal'],
  roses: ['rose', 'ivory', 'royal'],
  'aqd-qiran': ['ivory', 'emerald', 'white'],
  'wax-seal': ['royal', 'emerald', 'rose'],
};

export const findTemplate = (slug: string) => TEMPLATES.find((tpl) => tpl.slug === slug) ?? TEMPLATES[0];
export const templateShades = (slug: string): Shade[] => (TEMPLATE_SHADES[slug] ?? TEMPLATE_SHADES.royal).map((id) => SHADES[id]);

export const READY_TEXTS: Record<'opening' | 'intro' | 'closing' | 'note', L10n[]> = {
  opening: [
    { ar: 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا', en: 'Two hearts, one story' },
    { ar: 'بسم الله الرحمن الرحيم', en: 'In the name of God' },
    { ar: 'وبدأت حكايتنا', en: 'And so our story begins' },
  ],
  intro: [
    { ar: 'بسم الله الرحمن الرحيم', en: 'In the name of God' },
    { ar: 'بكل الحب والفرح', en: 'With love and joy' },
  ],
  closing: [
    { ar: 'بحضوركم تكتمل فرحتنا', en: 'Your presence completes our joy' },
    { ar: 'دامت دياركم عامرة بالأفراح', en: 'May your homes be filled with joy' },
    { ar: 'ننتظركم بكل شوق', en: 'We look forward to seeing you' },
  ],
  note: [
    { ar: 'نعتذر عن عدم اصطحاب الأطفال', en: 'Kindly no children' },
    { ar: 'يرجى الالتزام بالموعد', en: 'Please arrive on time' },
  ],
};
