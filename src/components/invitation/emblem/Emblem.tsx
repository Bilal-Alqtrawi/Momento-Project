import { memo, useId, useMemo, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import { emblemShape, type EmblemShape } from '@/lib/emblem';
import type { Shade } from '@/lib/types';

/** ألوان النقش من الدرجة. tones: 1 البوابة، 2 لمعتها، 3 ظلها، 4 ذهب فاتح، 5 ذهب غامق */
export function emblemVars(shade: Shade) {
  const [door, sheen, shadow, light, deep] = shade.tones ?? [];
  return { '--em-door': door, '--em-sheen': sheen, '--em-shadow': shadow, '--em-light': light, '--em-gold': shade.accent, '--em-deep': deep } as CSSProperties;
}

/** طبقات الختم: دوائر العروس، نجمة العريس، وحلقة الحبّات */
export type EmblemPart = 'circles' | 'star' | 'ring';

function Lines({ shape, stroke, fill, draw, only }: { shape: EmblemShape; stroke: string; fill: string; draw?: boolean; only?: EmblemPart }) {
  const has = (part: EmblemPart) => !only || only === part;
  const line = (delay: number) => (draw ? { pathLength: 1, className: 'emblem-draw', style: { animationDelay: `${delay}s` } } : {});
  return (
    <g fill="none" stroke={stroke} strokeWidth="1.15" strokeLinejoin="round">
      {has('circles') && shape.circles.map((c, i) => (
        <circle key={i} {...c} {...line(i * 0.045)} />
      ))}
      {has('star') && shape.star.map((d, i) => (
        <path key={d} d={d} strokeWidth="1.5" {...line(0.3 + i * 0.1)} />
      ))}
      <circle r="80" strokeWidth="1.8" {...line(0.5)} />
      {has('ring') && (
        <>
          <circle r="107" strokeWidth="1" {...line(0.7)} />
          <path d={shape.scallops} className={draw ? 'emblem-fade' : undefined} style={draw ? { animationDelay: '0.9s' } : undefined} />
          <g fill={fill} stroke="none" className={draw ? 'emblem-fade' : undefined} style={draw ? { animationDelay: '1.1s' } : undefined}>
            {!only && <path d={shape.heart} />}
            {shape.beads.map((bead, i) => (
              <circle key={i} {...bead} r="2.3" />
            ))}
          </g>
        </>
      )}
    </g>
  );
}

/**
 * الختم. mode:
 * gold ذهب كامل · carved محفور بالبوابة ولمعة ماشية عليه · pour الذهب بيسيل بالنقش خط خط
 */
export const Emblem = memo(function Emblem({
  bride,
  groom,
  day,
  mode = 'gold',
  only,
  still = false,
  className,
}: {
  bride: string;
  groom: string;
  day: number;
  mode?: 'gold' | 'carved' | 'pour';
  /** طبقة وحدة من الختم */
  only?: EmblemPart;
  /** بدون لمعة متحركة: للكروت والمعاينات الثابتة (نص عدد العناصر) */
  still?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/[^\w-]/g, '');
  const shape = useMemo(() => emblemShape(bride, groom, day), [bride, groom, day]);
  const gold = `url(#${uid}gold)`;
  const box = 'absolute inset-0 size-full overflow-visible';

  return (
    <span aria-hidden className={cn('relative block aspect-square', className)}>
      <svg viewBox="-112 -112 224 224" className={box}>
        <defs>
          <linearGradient id={`${uid}gold`} gradientUnits="userSpaceOnUse" x1="-90" y1="-100" x2="90" y2="100">
            <stop stopColor="var(--em-light)" />
            <stop offset=".28" stopColor="var(--em-gold)" />
            <stop offset=".48" stopColor="var(--em-deep)" />
            <stop offset=".62" stopColor="var(--em-light)" />
            <stop offset=".8" stopColor="var(--em-gold)" />
            <stop offset="1" stopColor="var(--em-deep)" />
          </linearGradient>
        </defs>
        {mode !== 'gold' && (
          <>
            {/* الحفر: ظل فوق ولمعة تحت */}
            <g transform="translate(0 -.9)">
              <Lines shape={shape} stroke="var(--em-shadow)" fill="var(--em-shadow)" only={only} />
            </g>
            <g opacity=".5">
              <Lines shape={shape} stroke="var(--em-gold)" fill="var(--em-gold)" only={only} />
            </g>
          </>
        )}
        {mode !== 'carved' && <Lines shape={shape} stroke={gold} fill={gold} draw={mode === 'pour'} only={only} />}
      </svg>
      {/* لمعة الذهب: بتلحق الإصبع أو ميلان الجوال (--glint-x/y)، وبتمشي لحالها إذا ما في حركة */}
      {!still && (
        <span className="emblem-glint absolute inset-0">
          <span className="absolute inset-0">
            <svg viewBox="-112 -112 224 224" className={box}>
              <Lines shape={shape} stroke="var(--em-light)" fill="var(--em-light)" only={only} />
            </svg>
          </span>
        </span>
      )}
    </span>
  );
});

/** ورق جدران من نفس نقش العروسين، خفيف جداً */
export const EmblemPattern = memo(function EmblemPattern({ bride, groom, day }: { bride: string; groom: string; day: number }) {
  const uid = useId().replace(/[^\w-]/g, '');
  const shape = useMemo(() => emblemShape(bride, groom, day), [bride, groom, day]);
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full opacity-[0.13]">
      <defs>
        {/* متناظر حول النص عشان نصّين البوابة يكمّلوا بعض */}
        <pattern id={uid} x="50%" width="120" height="120" patternUnits="userSpaceOnUse">
          {[[0, 0], [120, 0], [0, 120], [120, 120], [60, 60]].map(([x, y]) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(.37)`} fill="none" stroke="var(--em-gold)" strokeWidth="2">
              {shape.star.map((d) => (
                <path key={d} d={d} />
              ))}
              <circle r="80" />
              <path d={shape.scallops} />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${uid})`} />
    </svg>
  );
});
