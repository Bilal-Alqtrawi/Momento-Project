import type { L10n } from './types';

export const labels = {
  bride: 'العروس',
  groom: 'العريس',
  families: 'سطر العائلات',
  opening: 'الافتتاحية',
  closing: 'الختام',
  venue: 'القاعة',
  address: 'العنوان',
  date: 'الموعد',
  guest: 'اسم الضيف',
  seal: 'الختم',
  text: 'نص',
  heading: 'عنوان',
  arch: 'قوس',
  star: 'نجمة',
  divider: 'فاصل',
  countdown: 'عد تنازلي',
  map: 'الموقع',
  button: 'زر',
  image: 'صورة',
};
export type Kind = keyof typeof labels;
export type Face = 'cover' | 'inside';
export const fonts = ['var(--font-display)', 'var(--font-sans)', 'var(--font-verse)', 'Tahoma', 'Georgia'];
export type Layer = {
  id: string;
  face: Face;
  kind: Kind;
  x: number;
  y: number;
  w: number;
  size: number;
  spacing: number;
  opacity: number;
  align: 'left' | 'right' | 'center';
  bold: boolean;
  locked: boolean;
  hidden: boolean;
  color?: string;
  text: L10n;
  src?: string;
  url?: string;
};
export type Design = {
  layers: Layer[];
  blank: boolean;
  frame: boolean;
  head: number;
  body: number;
  background?: string;
  ink?: string;
  opening: 'split' | 'fade' | 'instant';
};
export function layer(kind: Kind, face: Face, id: string, y = 300, size = 18): Layer {
  const w = kind === 'divider' ? 80 : kind === 'image' ? 160 : 320;
  return {
    id,
    kind,
    face,
    x: (360 - w) / 2,
    y,
    w,
    size,
    spacing: 0,
    opacity: 100,
    align: 'center',
    bold: ['bride', 'groom', 'heading'].includes(kind),
    locked: false,
    hidden: false,
    text: { ar: labels[kind] },
  };
}
/** قوالب بدون إطار: الأبيض النقي، وقوالب المشاهد (المشهد هو الإطار) */
export const FRAMELESS = ['pure-white', 'life-emblem', 'tatreez', 'velvet-curtain', 'candle-path', 'levantine-gate', 'marble-gold', 'sea-sunset', 'lace-veil', 'crystal-curtain', 'silk-pearls', 'mashrabiya', 'sealed-envelope', 'sky-lanterns', 'rose-water', 'peacock', 'golden-dome', 'stone-arcade', 'jouri-rose'];

export function initialDesign(blank: boolean, slug = 'royal'): Design {
  const layers: Layer[] = [];
  function put(kind: Kind, y: number, size: number, face: Face = 'inside') {
    const row = layer(kind, face, face + kind, y, size);
    layers.push(row);
    return row;
  }
  if (!blank) {
    put('opening', 180, 18, 'cover');
    put('guest', 300, 22, 'cover');
    put('seal', 438, 54, 'cover');
    put(slug === 'night' ? 'star' : 'arch', 65, 34);
    put('opening', 129, 14);
    put('families', 157, 14);
    put('bride', 205, 44);
    put('text', 267, 22).text = { ar: '&' };
    put('groom', 301, 44);
    put('divider', 378, 12);
    put('date', 405, 14);
    put('venue', 436, 16);
    put('countdown', 482, 18);
    put('map', 565, 15);
    put('closing', 625, 13);
  }
  return {
    layers,
    blank,
    frame: !blank && !FRAMELESS.includes(slug),
    head: ['roses', 'aqd-qiran', 'pure-white'].includes(slug) ? 2 : 0,
    body: 1,
    opening: 'split',
  };
}
