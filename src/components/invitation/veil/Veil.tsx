import { memo, useMemo, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import type { Shade } from '@/lib/types';

const range = <T,>(n: number, at: (i: number) => T) => Array.from({ length: n }, (_, i) => at(i));
const r2 = (v: number) => Math.round(v * 100) / 100;
const at = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${r2(r * Math.cos(a))} ${r2(r * Math.sin(a))}`;
};
/** بتلة بين نصف قطرين */
const petal = (r0: number, r1: number, width: number, deg: number) => {
  const wide = r0 + (r1 - r0) * 0.62;
  return `M${at(r0, deg)}Q${at(wide, deg - width)} ${at(r1, deg)}Q${at(wide, deg + width)} ${at(r0, deg)}Z`;
};
const dot = (r: number, deg: number, size: number) => {
  const [cx, cy] = at(r, deg).split(' ');
  return { cx, cy, r: size };
};
const scallop = (r: number, peak: number, i: number, step: number) => `M${at(r, i * step)}Q${at(peak, (i + 0.5) * step)} ${at(r, (i + 1) * step)}`;

/** عدد بتلات الوردة من حروف الاسمين */
export const petalsOf = (bride: string, groom: string) => Math.min(16, Math.max(7, `${bride}${groom}`.replace(/\s/g, '').length));

/** وردة الدانتيل. hollow: نصها فاضي عشان يوم المناسبة */
export const Doily = memo(function Doily({ petals: n, hollow = false, className }: { petals: number; hollow?: boolean; className?: string }) {
  const w = 360 / n;
  const edge = 180 / n;
  const lace = 'var(--vl-lace)';
  const mesh = useMemo(() => range(n * 8, (i) => `M${at(85, (i * 45) / n)}L${at(93, ((i + 1) * 45) / n)}M${at(93, (i * 45) / n)}L${at(85, ((i + 1) * 45) / n)}`).join(''), [n]);
  return (
    <svg aria-hidden viewBox="-124 -124 248 248" className={className}>
      <g fill="none" stroke={lace} strokeLinecap="round" strokeWidth="1.1">
        {hollow ? <circle r="37" fill="var(--vl-cloth)" strokeWidth="2" /> : range(n, (i) => <path key={i} d={petal(3, 34, w * 0.62, i * w)} fill={lace} fillOpacity=".55" />)}
        <circle r="39" strokeWidth="2" />
        <path d={range(n * 4, (i) => scallop(39, 47, i, 90 / n)).join('')} />
        {range(n, (i) => (
          <g key={i}>
            <path d={petal(45, 83, w * 0.52, i * w)} fill={lace} fillOpacity=".34" strokeWidth="1.7" />
            <path d={petal(51, 75, w * 0.28, i * w)} />
            {range(4, (k) => (
              <circle key={k} {...dot(57 + k * 5, i * w, 1)} fill={lace} />
            ))}
            <path d={petal(56, 80, w * 0.2, i * w + w / 2)} fill={lace} fillOpacity=".5" />
          </g>
        ))}
        <circle r="85" strokeWidth="1.6" />
        <circle r="93" />
        <path d={mesh} strokeWidth=".7" />
        {range(n * 2, (i) => (
          <g key={i}>
            <path d={scallop(93, 121, i, edge)} fill={lace} fillOpacity=".3" strokeWidth="1.6" />
            <circle {...dot(98.5, (i + 0.5) * edge, 3)} strokeWidth="1" />
            {[-0.3, 0, 0.3].map((k) => (
              <circle key={k} {...dot(109 - Math.abs(k) * 9, (i + 0.5 + k) * edge, 1.3)} fill={lace} stroke="none" />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
});

const uri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** حافة الدانتيل: بلاطة وحدة بتتكرر على العرض */
const hem = (c: string) =>
  uri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 65 64" preserveAspectRatio="none"><g fill="none" stroke="${c}" stroke-width="1.2" stroke-linecap="round"><path d="M0 0H65V14Q61 52 32.5 55Q4 52 0 14Z" fill="${c}" fill-opacity=".38" stroke="none"/><path d="M0 1.5H65M0 8H65" stroke-width="2"/>${range(10, (i) => `<path d="M${i * 6.5} 8l6.5 -6.5M${i * 6.5} 1.5l6.5 6.5" stroke-width=".7"/>`).join('')}<path d="M0 12Q4 51 32.5 54Q61 51 65 12" stroke-width="2"/><path d="M4 10Q9 44 32.5 47Q56 44 61 10" stroke-width=".9"/><g transform="translate(32.5 27)">${range(8, (i) => `<path d="${petal(3, 14, 20, i * 45)}" fill="${c}" fill-opacity=".8" stroke-width=".8"/>`).join('')}<circle r="2.4" fill="${c}"/></g>${[[12, 16], [53, 16], [14, 28], [51, 28], [21, 39], [44, 39]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5"/>`).join('')}${range(9, (i) => {
      const a = ((i + 0.5) / 9) * Math.PI;
      return `<circle cx="${r2(32.5 - 31 * Math.cos(a))}" cy="${r2(17 + 41 * Math.sin(a))}" r="2" stroke-width="1"/>`;
    }).join('')}</g></svg>`,
  );
const TULLE = uri('<svg xmlns="http://www.w3.org/2000/svg" width="7" height="12"><path d="M3.5 0L7 2V6L3.5 8L0 6V2ZM3.5 8V12" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width=".6"/></svg>');

/**
 * ألوان القماش. --v وحدة القياس: 1% من عرض الجوال، وبتوقف عن الكبر على الشاشة العريضة.
 * الأب لازم يكون @container.
 */
export function veilVars(shade: Shade) {
  const [cloth, lace] = shade.tones ?? [];
  return { '--vl-bg': shade.bg, '--vl-cloth': cloth, '--vl-lace': lace, '--vl-hem': hem(lace ?? '#FFFFFF'), '--vl-tulle': TULLE } as CSSProperties;
}
export const VEIL_UNIT = '[--v:min(1cqw,0.3rem)]';

/** حافة دانتيل نازلة من تحت القطعة */
export const Hem = () => <span aria-hidden className="veil-hem absolute inset-x-0 top-full -mt-0.5 block h-[calc(var(--v)*16.4)]" />;

/** الطرحة نفسها: تول، ووردة الاسمين فوق، ودانتيل على الحافة */
export function Veil({ petals, lifting = false, still = false }: { petals: number; lifting?: boolean; still?: boolean }) {
  return (
    <span aria-hidden className={cn('absolute -inset-x-3.5 -top-2.5 bottom-[calc(var(--v)*21)] block', lifting ? 'veil-lift' : !still && 'veil-breeze')}>
      <span className="veil-tulle absolute inset-0 overflow-hidden">
        <span className="absolute inset-x-0 top-[calc(var(--v)*-33)] flex justify-center">
          <Doily petals={petals} className="w-[calc(var(--v)*72)]" />
        </span>
      </span>
      <Hem />
    </span>
  );
}
