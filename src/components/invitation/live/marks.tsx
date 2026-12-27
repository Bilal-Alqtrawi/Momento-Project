import type { ReactNode } from 'react';
import type { LiveKey } from '@/lib/types';

/** نجمة مثمّنة */
export function octagram(r: number) {
  const points = Array.from({ length: 16 }, (_, i) => {
    const radius = i % 2 ? r * 0.7654 : r;
    const a = ((i * 22.5 - 90) * Math.PI) / 180;
    return `${(radius * Math.cos(a)).toFixed(2)} ${(radius * Math.sin(a)).toFixed(2)}`;
  });
  return `M${points.join('L')}Z`;
}

const r2 = (v: number) => Math.round(v * 100) / 100;

/** n نقطة على دائرة، من فوق ومع عقارب الساعة */
export const ring = (n: number, r: number) =>
  Array.from({ length: n }, (_, i) => {
    const turn = r2((i * 360) / n);
    const a = ((turn - 90) * Math.PI) / 180;
    return { x: r2(r * Math.cos(a)), y: r2(r * Math.sin(a)), turn };
  });

/** بتلة طولها r لفوق، ونص عرضها w */
export const petalPath = (r: number, w: number) => `M0 0C${r2(w)} ${r2(-r * 0.25)} ${r2(w * 1.1)} ${r2(-r * 0.95)} 0 ${r2(-r)}C${r2(-w * 1.1)} ${r2(-r * 0.95)} ${r2(-w)} ${r2(-r * 0.25)} 0 0Z`;

/** قوس مدبّب واقف على الصفر */
export const archPath = (w: number, h: number) =>
  `M${-w} 0V${r2(-h * 0.5)}C${-w} ${r2(-h * 0.82)} ${r2(-w * 0.3)} ${r2(-h * 0.9)} 0 ${r2(-h)}C${r2(w * 0.3)} ${r2(-h * 0.9)} ${w} ${r2(-h * 0.82)} ${w} ${r2(-h * 0.5)}V0Z`;

export function Gem({ x = 0, y = 0, scale }: { x?: number; y?: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 -10L7 -4V4L0 10L-7 4V-4Z" fill="var(--lv-light)" />
      <path d="M0 -10L7 -4L0 0Z" fill="#fff" />
      <path d="M-7 4L0 0L0 10Z" fill="var(--lv-gold)" />
      <path d="M7 4L0 0L0 10Z" fill="var(--lv-gold)" opacity=".6" />
    </g>
  );
}

export function Pearl({ x = 0, y = 0, r }: { x?: number; y?: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r2(r / 10)})`}>
      <circle r="10" fill="#c3b0ad" />
      <circle cx="-.6" cy="-.7" r="9" fill="#e4d5cd" />
      <circle cx="-1.5" cy="-1.8" r="6.8" fill="#f6ece5" />
      <circle cx="-3" cy="-3.600" r="2.4" fill="#fff" />
    </g>
  );
}

export const LANTERN = (
  <>
    <path d="M0 -30V-22" stroke="var(--lv-gold)" strokeWidth="1.5" />
    <path d="M-9 -18Q0 -26 9 -18L15 -4L10 18H-10L-15 -4Z" fill="var(--lv-gold)" />
    <path d="M-7 -14Q0 -20 7 -14L11 -3L7.5 14H-7.5L-11 -3Z" fill="var(--lv-light)" />
    <path d="M0 -17V14M-11 -3H11" stroke="var(--lv-gold)" strokeWidth="1.2" />
    <path d="M-6 18H6L0 25Z" fill="var(--lv-gold)" />
  </>
);

/** ريشة طاووس بعينها */
export const FEATHER = (
  <>
    <path d="M0 -46C26 -40 32 -6 0 34C-32 -6 -26 -40 0 -46Z" fill="var(--lv-a)" />
    <ellipse cy="-14" rx="18.5" ry="22" fill="var(--lv-gold)" />
    <ellipse cy="-13" rx="14" ry="17" fill="var(--lv-a)" />
    <ellipse cy="-11" rx="10.5" ry="13" fill="var(--lv-b)" />
    <path d="M0 -15C6 -22 11 -8 0 1C-11 -8 -6 -22 0 -15Z" fill="var(--lv-c)" />
  </>
);

const FLAME = (
  <>
    <circle cy="-6" r="13" fill="var(--lv-gold)" opacity=".28" />
    <path d="M0 -17Q7 -6 0 0Q-7 -6 0 -17" fill="var(--lv-light)" />
    <rect x="-3" y="1" width="6" height="12" rx="1" fill="#f6e8cf" />
  </>
);

const MARKS: Record<LiveKey, ReactNode> = {
  velvet: (
    <>
      <path d="M0 -12L8 -3L0 13L-8 -3Z" fill="var(--lv-light)" />
      <path d="M-8 -3H8L0 13Z" fill="var(--lv-gold)" />
    </>
  ),
  candles: FLAME,
  court: (
    <>
      <path d={octagram(12)} fill="var(--lv-ink)" />
      <path d={octagram(6)} fill="var(--lv-light)" />
    </>
  ),
  marble: (
    <>
      <circle r="9" fill="#fff" stroke="var(--lv-gold)" />
      <circle r="5" fill="var(--lv-gold)" />
    </>
  ),
  sea: (
    <>
      <circle r="13" fill="#ffb27a" opacity=".35" />
      <circle r="7.5" fill="#ffd9a0" />
    </>
  ),
  crystal: <Gem scale={1.25} />,
  silk: <Pearl r={9} />,
  mashrabiya: (
    <>
      <path d={octagram(13)} fill="var(--lv-ink)" />
      <path d={octagram(8.5)} fill="none" stroke="var(--lv-light)" strokeWidth="1.2" />
      <circle r="3" fill="var(--lv-light)" />
    </>
  ),
  envelope: (
    <>
      <path d="M0 -12C5 -13 6 -9 10 -7C13 -3 11 2 12 6C8 10 5 11 0 12C-5 11 -9 11 -11 6C-13 1 -11 -4 -9 -8C-6 -10 -4 -12 0 -12Z" fill="var(--lv-seal-in)" />
      <circle r="7.5" fill="none" stroke="var(--lv-light)" />
      <path d="M0 4C-6 0 -4 -5 0 -2C4 -5 6 0 0 4Z" fill="var(--lv-light)" />
    </>
  ),
  lanterns: <g transform="scale(.56) translate(0 3)">{LANTERN}</g>,
  rosewater: (
    <g transform="rotate(28)">
      <path d={petalPath(24, 12)} transform="translate(0 12)" fill="var(--lv-b)" />
      <path d="M0 10V-6" stroke="var(--lv-a)" opacity=".5" />
    </g>
  ),
  peacock: <g transform="scale(.36) translate(0 8)">{FEATHER}</g>,
  dome: (
    <>
      {ring(8, 0).map(({ turn }) => (
        <path key={turn} d={petalPath(13, 4)} transform={`rotate(${turn})`} fill="var(--lv-gold)" />
      ))}
      <circle r="4" fill="var(--lv-ink)" />
    </>
  ),
  arches: (
    <g transform="translate(0 13)">
      <path d={archPath(9, 25)} fill="var(--lv-ink)" />
      <path d={archPath(5, 17)} fill="var(--lv-light)" />
    </g>
  ),
  jouri: (
    <>
      {ring(5, 0).map(({ turn }) => (
        <path key={turn} d={petalPath(13, 8)} transform={`rotate(${turn})`} fill="var(--lv-a)" stroke="var(--lv-solid)" strokeWidth=".8" />
      ))}
      {ring(5, 0).map(({ turn }) => (
        <path key={turn} d={petalPath(8, 5)} transform={`rotate(${turn + 36})`} fill="var(--lv-b)" />
      ))}
      <circle r="2" fill="var(--lv-a)" />
    </>
  ),
};

/** علامة صغيرة من روح المشهد: كريستالة، شمعة، نجمة… */
export function Mark({ art, className }: { art: LiveKey; className?: string }) {
  return (
    <svg aria-hidden viewBox="-15 -20 30 38" className={className}>
      {MARKS[art]}
    </svg>
  );
}
