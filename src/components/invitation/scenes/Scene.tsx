import { memo, useId, type CSSProperties, type ReactNode } from 'react';
import { findTemplate } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import type { SceneKey, Shade } from '@/lib/types';
import { TatreezBackdrop, TatreezBottom, TatreezTop } from './Tatreez';

type Part = (props: { id: string }) => ReactNode;

/**
 * كل مشهد من قطعتين: وحدة لازقة فوق ووحدة تحت، والنص بينهم، فبيزبط على أي مقاس.
 */
const SCENES: Record<SceneKey, { top: Part; bottom: Part; backdrop?: Part }> = {
  tatreez: { top: TatreezTop, bottom: TatreezBottom, backdrop: TatreezBackdrop },
};

export const isScene = (art: string): art is SceneKey => Object.hasOwn(SCENES, art);

/** مشهد قالب الدعوة، أو null للقوالب اللي بدون مشهد */
export function sceneOf(templateId: string): SceneKey | null {
  const { art } = findTemplate(templateId);
  return isScene(art) ? art : null;
}

export function sceneVars(shade: Shade) {
  const vars: Record<string, string> = {
    '--art-main': shade.main,
    '--art-accent': shade.accent,
    '--art-bg-flat': shade.bg.match(/#[0-9a-f]{6}/i)?.[0] ?? shade.accent,
  };
  shade.tones?.forEach((tone, i) => (vars[`--sc-${i + 1}`] = tone));
  return vars as CSSProperties;
}

const LAYER = 'absolute inset-x-0 h-auto w-full overflow-visible';

/** بلاطات العرض: الرسمة بتتكرر بدون قطع لأن عرضها عدد صحيح من الوحدات */
const TILES = [-2, -1, 0, 1, 2];

/**
 * خلفية المشهد كاملة (زخرفة). الأب لازم يكون relative.
 * motion: always بتتحرك دايماً · hover بس لما المؤشر يمر على الكرت (group)
 * parting: القطعة الفوقانية بتطلع والتحتانية بتنزل (فتح الغلاف)
 * wide: للهيدر العريض، المشهد بيتكرر
 * only: قطعة وحدة بدون خلفية، للصفحة اللي خلفيتها جاهزة
 */
export const Scene = memo(function Scene({
  art,
  shade,
  motion = 'always',
  parting = false,
  wide = false,
  only,
  className,
}: {
  art: SceneKey;
  shade: Shade;
  motion?: 'always' | 'hover';
  parting?: boolean;
  wide?: boolean;
  only?: 'top' | 'bottom';
  className?: string;
}) {
  // أقواس useId مش مسموحة جوّا url(#…)
  const uid = useId().replace(/[^\w-]/g, '');
  const { top: Top, bottom: Bottom, backdrop: Backdrop } = SCENES[art];

  return (
    <div
      aria-hidden
      data-scene={motion}
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
      style={{ ...sceneVars(shade), background: only ? undefined : shade.bg }}
    >
      {!only && Backdrop && <Backdrop id={`${uid}b`} />}
      <div className="absolute inset-0 flex justify-center">
        {(wide ? TILES : [0]).map((tile) => {
          const id = `${uid}t${tile + 2}`;
          return (
            <div key={tile} className={cn('relative h-full shrink-0', wide ? 'w-full md:w-120' : 'w-full', tile !== 0 && 'max-md:hidden')}>
              {only !== 'top' && (
                <svg viewBox="0 0 400 260" className={cn(LAYER, 'bottom-0', parting && 'animate-split-down')}>
                  <Bottom id={id} />
                </svg>
              )}
              {only !== 'bottom' && (
                <svg viewBox="0 0 400 240" className={cn(LAYER, 'top-0', parting && 'animate-split-up')}>
                  <Top id={id} />
                </svg>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});
