import type { CSSProperties } from 'react';
import type { LiveKey, Shade } from '@/lib/types';
import type { GarlandOptions, Petals } from './garland';

const WHITE: Petals = { tip: [255, 253, 247], base: [232, 226, 205], deep: [176, 170, 128], sh: '20 25 10', eye: [214, 178, 80] };
const BLUSH: Petals = { tip: [255, 232, 226], base: [236, 180, 172], deep: [186, 104, 108], sh: '60 20 25', eye: [214, 178, 80] };
const JASMINE: Petals = { tip: [255, 255, 252], base: [240, 240, 224], deep: [200, 200, 170], sh: '30 40 20', eye: [240, 214, 110] };
const PEACH: Petals = { tip: [255, 226, 200], base: [244, 170, 138], deep: [196, 98, 84], sh: '70 25 20', eye: [230, 180, 80] };

/**
 * --u عرض الجوال: كل المقاسات فوق المشهد منه، فبتضل راكبة على رسمة الشيدر بأي شاشة.
 * نفس معادلة U بـ shaders.ts، والأب لازم يكون @container-size.
 */
export const UNIT_VAR = '[--u:min(100cqw,56cqh)]';

interface LiveConfig {
  /** قديش المشهد مفتوح وهو لسا غلاف (0–1): المشهد لازم يبين من الغلاف */
  rest: number;
  /** مدة الفتح (ms) */
  ms: number;
  /** خط الأسماء والعناوين (كلاس Tailwind) */
  font: string;
  /** مكان الأسماء */
  namesTop: string;
  /** مكان الختم على الغلاف وحجمه */
  sealTop: string;
  sealSize: string;
  garland?: (shade: Shade) => GarlandOptions;
}

const above = (units: number) => `calc(50% - var(--u) * ${units})`;

export const LIVE: Record<LiveKey, LiveConfig> = {
  velvet: {
    rest: 0.42,
    ms: 3000,
    font: 'font-script',
    namesTop: 'calc(var(--u) * 0.57)',
    sealTop: 'calc(var(--u) * 0.66)',
    sealSize: 'calc(var(--u) * 0.54)',
    garland: () => ({ p: WHITE, green: [96, 122, 82], h: 500, low: 40, head: 210 }),
  },
  candles: {
    rest: 0.66,
    ms: 4200,
    font: 'font-script',
    namesTop: above(0.77),
    sealTop: above(0.8),
    sealSize: 'calc(var(--u) * 0.46)',
  },
  court: {
    rest: 0.3,
    ms: 3000,
    font: 'font-messiri',
    namesTop: above(0.42),
    sealTop: above(0.34),
    sealSize: 'calc(var(--u) * 0.54)',
    garland: () => ({ p: JASMINE, green: [92, 128, 74], h: 360, low: 10, head: 235, small: 1, flip: true, seed: 5, n: 30, sprigs: 34, breath: 0, gather: 0.45, reach: 120 }),
  },
  marble: {
    rest: 0.85,
    ms: 3400,
    font: 'font-gulzar',
    namesTop: above(0.66),
    sealTop: above(0.36),
    sealSize: 'calc(var(--u) * 0.54)',
    garland: (shade) =>
      isDark(shade)
        ? { p: WHITE, green: [96, 122, 82], seed: 21, h: 520, low: 36, head: 200 }
        : { p: BLUSH, p2: WHITE, green: [118, 138, 104], seed: 21, h: 520, low: 36, head: 200 },
  },
  sea: {
    rest: 0.5,
    ms: 3200,
    font: 'font-script',
    namesTop: above(0.72),
    sealTop: above(0.8),
    sealSize: 'calc(var(--u) * 0.46)',
    garland: () => ({ p: PEACH, p2: WHITE, green: [112, 128, 92], seed: 33, h: 360, low: 0, head: 215, n: 26, sprigs: 22, breath: 12, gather: 0.36, size: 36, reach: 130 }),
  },
};

export const isLive = (art: string): art is LiveKey => Object.hasOwn(LIVE, art);

/** صورة ثابتة للمشهد: للكروت، ولما الجهاز ما بيدعم WebGL */
export const posterOf = (shade: Shade) => `/templates/${shade.id}.webp`;

export const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** مشهد غامق = الكتابة عليه فاتحة */
export const isDark = (shade: Shade) => rgb(shade.main).reduce((sum, v) => sum + v, 0) > 380;

/** ألوان المشهد كمتغيرات. نفس أسماء متغيرات الختم (Emblem) عشان ينرسم بنفس الذهب */
export function liveVars(shade: Shade) {
  const [, , , , gold, light, sealIn, sealOut, card] = shade.tones ?? [];
  return {
    '--lv-ink': shade.main,
    '--lv-accent': shade.accent,
    '--lv-gold': gold,
    '--lv-light': light,
    '--lv-seal-in': sealIn,
    '--lv-seal-out': sealOut,
    '--lv-card': `color-mix(in srgb, ${card} ${isDark(shade) ? 82 : 92}%, transparent)`,
    '--lv-solid': card,
    '--lv-line': `color-mix(in srgb, ${shade.accent} 32%, transparent)`,
    '--lv-box': `color-mix(in srgb, ${shade.accent} 11%, transparent)`,
    '--em-gold': gold,
    '--em-light': light,
    '--em-deep': gold,
  } as CSSProperties;
}
