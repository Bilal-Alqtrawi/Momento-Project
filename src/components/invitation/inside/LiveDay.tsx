import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { LiveKey } from '@/lib/types';
import { archPath, FEATHER, Gem, LANTERN, octagram, Pearl, petalPath, ring } from '../live/marks';

/** مشاهد الدفعة الثانية: كل واحد إله قطعة خاصة لليوم */
export type DayKey = Exclude<LiveKey, 'velvet' | 'candles' | 'court' | 'marble' | 'sea'>;

const r1 = (v: number) => Math.round(v * 10) / 10;

/** نقاط على حبل متدلّي عرضه 2w: قطع مكافئ بعمق sag */
const hang = (n: number, w: number, sag: number) =>
  Array.from({ length: n }, (_, i) => {
    const u = (i + 0.5) / n;
    return { x: r1(-w + 2 * w * u), y: r1(4 * u * (1 - u) * sag) };
  });

/** أكبر حجم لقطعة بحيث n منها يلتفوا على دائرة r بدون ما يركبوا على بعض */
const fit = (n: number, r: number, max: number) => Math.min(max, (Math.PI * r * 0.94) / Math.max(n, 1));

const DAYS: Record<DayKey, (n: number, num: (y: number, size: number, fill?: string, font?: string) => ReactNode) => { box: string; width: string; art: ReactNode }> = {
  /* عِقد بعدد يوم المناسبة، والرقم بالحبّة الكبيرة */
  crystal: (n, num) => ({
    box: '-120 -14 240 212',
    width: 'w-62',
    art: (
      <>
        <path d="M-108 0Q0 128 108 0" fill="none" stroke="var(--lv-gold)" />
        {hang(n, 108, 64).map(({ x, y }) => (
          <Gem key={x} x={x} y={y} scale={n > 18 ? 0.6 : 0.85} />
        ))}
        <path d="M0 72L52 116L0 194L-52 116Z" fill="var(--lv-box)" stroke="var(--lv-gold)" strokeWidth="2" />
        <path d="M0 72L22 116L0 194L-22 116ZM-52 116H52" fill="none" stroke="var(--lv-light)" strokeWidth=".8" opacity=".55" />
        {num(145, 42, 'var(--lv-light)')}
      </>
    ),
  }),
  silk: (n, num) => ({
    box: '-104 -104 208 208',
    width: 'w-53',
    art: (
      <>
        <circle r="74" fill="var(--lv-box)" />
        {ring(n, 88).map(({ x, y, turn }) => (
          <Pearl key={turn} x={x} y={y} r={fit(n, 88, 13)} />
        ))}
        {num(24, 68)}
      </>
    ),
  }),
  mashrabiya: (_, num) => ({
    box: '-104 -104 208 208',
    width: 'w-56',
    art: (
      <>
        <path d={octagram(100)} fill="var(--lv-ink)" />
        <path d={octagram(92)} fill="none" stroke="var(--lv-gold)" strokeWidth="2" />
        {ring(8, 78).map(({ x, y, turn }) => (
          <g key={turn} fill="none" stroke="var(--lv-gold)" strokeWidth="1.6">
            <path d={octagram(11)} transform={`translate(${x} ${y}) rotate(${turn})`} />
            <path d="M0 -70V-44" transform={`rotate(${turn + 22.5})`} />
          </g>
        ))}
        <path d={octagram(56)} fill="var(--lv-seal-out)" stroke="var(--lv-gold)" strokeWidth="2.5" />
        {num(18, 48, 'var(--lv-light)', 'font-messiri')}
      </>
    ),
  }),
  /* طابع بريد وختمه */
  envelope: (_, num) => ({
    box: '-104 -84 208 176',
    width: 'w-62',
    art: (
      <>
        <path d="M-62 -78H62V78H-62Z" fill="#fff" stroke="var(--lv-solid)" strokeWidth="7" strokeDasharray="0 11.2" strokeLinecap="round" className="live-stamp" />
        <rect x="-51" y="-67" width="102" height="134" fill="var(--lv-solid)" stroke="var(--lv-gold)" />
        {ring(12, 0).map(({ turn }) => (
          <path key={turn} d={petalPath(42, 11)} transform={`translate(0 -14) rotate(${turn})`} fill="none" stroke="var(--lv-gold)" opacity=".6" />
        ))}
        <circle cy="-14" r="27" fill="var(--lv-solid)" />
        {num(-2, 34)}
        <path d="M0 58C-13 49 -8 39 0 45C8 39 13 49 0 58Z" fill="var(--lv-accent)" />
        <g fill="none" stroke="var(--lv-accent)" strokeWidth="2" opacity=".7" transform="translate(56 56) rotate(-12)">
          <circle r="32" />
          <circle r="23" />
          <path d="M34 -14q7 -6 14 0M34 -3q7 -6 14 0M34 8q7 -6 14 0" />
        </g>
      </>
    ),
  }),
  lanterns: (n, num) => ({
    box: '-120 -96 240 204',
    width: 'w-66',
    art: (
      <>
        <path d="M-118 -78Q0 -40 118 -78" fill="none" stroke="var(--lv-gold)" />
        {hang(n, 118, 19).map(({ x, y }) => (
          <g key={x} transform={`translate(${x} ${y - 69}) scale(${n > 18 ? 0.17 : 0.24})`}>
            {LANTERN}
          </g>
        ))}
        <circle cy="26" r="82" fill="var(--lv-accent)" opacity=".1" />
        <circle cy="26" r="62" fill="var(--lv-accent)" opacity=".14" />
        <g transform="translate(0 30) scale(2.8)">{LANTERN}</g>
        <path d="M-19.6 -9.2Q0 -26 19.6 -9.2L30.8 21.600L21 69.200H-21L-30.800 21.600Z" fill="var(--lv-light)" />
        {num(43, 40, 'var(--lv-seal-out)')}
      </>
    ),
  }),
  rosewater: (n, num) => ({
    box: '-110 -110 220 220',
    width: 'w-56',
    art: (
      <>
        <g fill="none" stroke="var(--lv-gold)">
          <circle r="106" opacity=".25" />
          <circle r="92" opacity=".45" />
          <circle r="74" opacity=".7" />
        </g>
        {ring(n, 92).map(({ x, y, turn }) => {
          const size = fit(n, 92, 13);
          return <path key={turn} d={petalPath(size * 2.1, size * 0.92)} transform={`translate(${x} ${y}) rotate(${turn + 62}) translate(0 ${r1(size)})`} fill="var(--lv-b)" stroke="var(--lv-a)" strokeWidth=".6" />;
        })}
        {num(24, 68)}
      </>
    ),
  }),
  peacock: (_, num) => ({
    box: '-80 -108 160 190',
    width: 'w-50',
    art: (
      <>
        <g stroke="var(--lv-a)" strokeWidth="1.4" fill="none">
          {Array.from({ length: 23 }, (_, i) => {
            const u = (i - 11) / 11;
            return <path key={i} d={`M0 66Q${r1(u * 66)} 26 ${r1(u * 74)} ${r1(-66 + 62 * u * u)}`} />;
          })}
        </g>
        <g transform="translate(0 6) scale(2.1)">
          {FEATHER}
          <ellipse cy="-11" rx="10.5" ry="13" fill="var(--lv-c)" />
        </g>
        {num(-5, 32, '#fff')}
      </>
    ),
  }),
  dome: (_, num) => ({
    box: '-108 -108 216 216',
    width: 'w-57',
    art: (
      <>
        {ring(16, 0).map(({ turn }) => (
          <path key={turn} d={petalPath(104, 17)} transform={`rotate(${turn})`} fill="var(--lv-box)" stroke="var(--lv-gold)" strokeWidth="1.5" />
        ))}
        {ring(16, 0).map(({ turn }) => (
          <path key={turn} d={petalPath(80, 12)} transform={`rotate(${turn + 11.25})`} fill="var(--lv-seal-in)" stroke="var(--lv-gold)" strokeWidth="1.2" />
        ))}
        <circle r="46" fill="var(--lv-solid)" stroke="var(--lv-gold)" strokeWidth="2.5" />
        {num(17, 48)}
      </>
    ),
  }),
  arches: (_, num) => ({
    box: '-100 -206 200 210',
    width: 'w-54',
    art: (
      <>
        {[96, 80, 64, 48].map((w, i) => (
          <path key={w} d={archPath(w, w * 2.1)} fill={i % 2 ? 'var(--lv-solid)' : 'var(--lv-ink)'} stroke="var(--lv-gold)" strokeWidth="1.5" />
        ))}
        {num(-22, 52, undefined, 'font-messiri')}
      </>
    ),
  }),
  jouri: (_, num) => ({
    box: '-108 -108 216 216',
    width: 'w-57',
    art: (
      <>
        {ring(14, 0).map(({ turn }) => (
          <path key={turn} d={petalPath(104, 25)} transform={`rotate(${turn})`} fill="var(--lv-a)" stroke="var(--lv-b)" strokeWidth="1.6" />
        ))}
        {ring(14, 0).map(({ turn }) => (
          <path key={turn} d={petalPath(76, 19)} transform={`rotate(${r1(turn + 12.86)})`} fill="var(--lv-c)" stroke="var(--lv-b)" strokeWidth="1.2" />
        ))}
        <circle r="43" fill="var(--lv-seal-out)" stroke="var(--lv-b)" strokeWidth="1.5" />
        {num(17, 46, 'var(--lv-light)')}
      </>
    ),
  }),
};

export const hasDayPiece = (art: LiveKey): art is DayKey => Object.hasOwn(DAYS, art);

export function DayPiece({ art, day }: { art: DayKey; day: string }) {
  const { box, width, art: piece } = DAYS[art](Number(day) || 0, (y, size, fill = 'var(--lv-ink)', font = 'font-display') => (
    <text y={y} textAnchor="middle" fontSize={size} fill={fill} className={cn('font-bold', font)}>
      {day}
    </text>
  ));
  return (
    <svg role="img" aria-label={day} viewBox={box} className={cn('max-w-full', width)}>
      {piece}
    </svg>
  );
}
