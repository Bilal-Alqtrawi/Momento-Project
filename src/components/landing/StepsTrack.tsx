'use client';

import { useId, type ComponentType } from 'react';
import { cn } from '@/lib/cn';
import { PenIcon, SendIcon, TemplatesIcon } from './icons';
import { useReveal } from './useReveal';

export interface Step {
  title: string;
  body: string;
}

const ICONS: ComponentType<{ className?: string }>[] = [TemplatesIcon, PenIcon, SendIcon];

/** تأخير كل مرحلة بالحركة (ملّي ثانية) */
const STEP_DELAY = 280;

/**
 * المراحل مع الخط المنحني بينها.
 * لما السكشن يوصل للشاشة: الخط بينرسم من أول مرحلة لآخرها، والمراحل بتطلع وحدة ورا الثانية،
 * النقاط بتتحرك مع ظهور الخط وبعدين بتثبت.
 */
export function StepsTrack({ steps, stepLabel }: { steps: Step[]; stepLabel: string }) {
  const { ref, state } = useReveal<HTMLOListElement>(0.3);
  const last = steps.length - 1;

  return (
    <ol ref={ref} data-reveal={state} className="group relative mx-auto flex max-w-md flex-col md:grid md:max-w-none md:grid-cols-3 md:gap-8">
      {/* الكمبيوتر والتابلت: موجة وحدة من نص أول دائرة لنص آخر دائرة */}
      <WaveConnector className="absolute start-1/6 top-0 hidden h-20 w-2/3 md:block lg:h-24" />

      {steps.map((step, i) => {
        const Icon = ICONS[i] ?? TemplatesIcon;
        const final = i === last;
        return (
          <li
            key={step.title}
            className={cn(
              'relative flex gap-4 transition duration-700 ease-soft md:flex-col md:items-center md:gap-0 md:text-center',
              'group-data-[reveal=hidden]:translate-y-6 group-data-[reveal=hidden]:opacity-0',
              i < last && 'pb-10 md:pb-0',
            )}
            style={{ transitionDelay: `${150 + i * STEP_DELAY}ms` }}
          >
            {/* الجوال: منحنى صغير نازل لحد المرحلة الجاية */}
            {i < last && <DropConnector className="absolute start-0 top-14 bottom-0 w-14 md:hidden" />}

            <Marker index={i} final={final} Icon={Icon} />

            <div className="flex flex-col gap-1.5 pt-1 md:mt-6 md:items-center md:gap-2.5 md:pt-0">
              <span className="text-xs font-semibold tracking-wide text-ink-3">
                {stepLabel} {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="text-lg leading-snug font-semibold md:text-xl lg:text-2xl">{step.title}</h3>
              <p className="text-sm leading-[1.85] text-pretty text-ink-2 md:max-w-72 md:text-[15px] lg:text-base">{step.body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** دائرة المرحلة: أيقونة بالنص ورقم صغير على الطرف. الأخيرة معبّاة موف */
function Marker({ index, final, Icon }: { index: number; final: boolean; Icon: ComponentType<{ className?: string }> }) {
  return (
    <span
      className={cn(
        'relative z-1 size-14 shrink-0 rounded-full bg-white p-1 shadow-card ring-1 ring-line transition duration-500 ease-soft md:size-20 md:p-1.5 lg:size-24',
        'group-data-[reveal=hidden]:scale-75 hover:-translate-y-1',
      )}
    >
      <span
        className={cn(
          'flex size-full items-center justify-center rounded-full',
          final ? 'bg-shine text-white inset-shadow-2xs inset-shadow-white/35' : 'bg-tint text-plum',
        )}
      >
        <Icon className="size-6 md:size-8 lg:size-9" />
      </span>
      <span
        className={cn(
          'absolute -end-1 -top-1 flex size-6 items-center justify-center rounded-full font-display text-[11px] font-bold ring-[3px] ring-white md:size-7.5 md:text-xs md:ring-4',
          final ? 'bg-orange text-ink' : 'bg-plum text-white',
        )}
      >
        {index + 1}
      </span>
    </span>
  );
}

/**
 * خط موجة منقّط بتدرّج موف ← برتقالي.
 * القناع (mask) هو اللي بيرسم الخط وقت الظهور، والنقاط نفسها بتضل ماشية.
 * بالعربي بيتقلب أفقياً عشان يبدأ من اليمين (المرحلة الأولى).
 */
function WaveConnector({ className }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const d = 'M0 40 C 140 -8, 360 -8, 500 40 S 860 88, 1000 40';
  return (
    <svg aria-hidden viewBox="0 0 1000 80" preserveAspectRatio="none" className={cn('overflow-visible rtl:-scale-x-100', className)}>
      <defs>
        <linearGradient id={`g${id}`} x1="0" x2="1000" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" className="[stop-color:var(--color-plum-light)]" />
          <stop offset="0.55" className="[stop-color:var(--color-plum)]" />
          <stop offset="1" className="[stop-color:var(--color-orange)]" />
        </linearGradient>
        <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="-20" y="-40" width="1040" height="160">
          <path
            d={d}
            pathLength={1}
            fill="none"
            stroke="white"
            strokeWidth={10}
            vectorEffect="non-scaling-stroke"
            strokeDasharray="1 1"
            className="transition-[stroke-dashoffset] delay-150 duration-1400 ease-soft [stroke-dashoffset:0] group-data-[reveal=hidden]:[stroke-dashoffset:1]"
          />
        </mask>
      </defs>
      {/* ظل ناعم تحت الخط */}
      <path d={d} fill="none" stroke={`url(#g${id})`} strokeOpacity={0.12} strokeWidth={8} vectorEffect="non-scaling-stroke" mask={`url(#m${id})`} />
      <path
        d={d}
        fill="none"
        stroke={`url(#g${id})`}
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray="1 7"
        vectorEffect="non-scaling-stroke"
        mask={`url(#m${id})`}
        className="motion-safe:group-data-[reveal=shown]:animate-dash-flow [animation-iteration-count:2]"
      />
    </svg>
  );
}

/** نسخة الجوال: منحنى S صغير نازل بين دائرتين */
function DropConnector({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 56 100" preserveAspectRatio="none" className={cn('overflow-visible', className)}>
      <path
        d="M28 4 C 48 32, 8 68, 28 96"
        fill="none"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray="1 7"
        vectorEffect="non-scaling-stroke"
        className="stroke-plum/45 motion-safe:group-data-[reveal=shown]:animate-dash-flow [animation-iteration-count:2]"
      />
    </svg>
  );
}
