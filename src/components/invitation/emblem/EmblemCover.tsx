'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';
import { emblemDay } from '@/lib/emblem';
import { t, UI } from '@/lib/i18n';
import type { CoverProps } from '../Cover';
import { Doors } from './Doors';
import { Emblem, emblemVars } from './Emblem';

const clamp = (v: number) => Math.min(100, Math.max(0, v));

/**
 * غلاف "نقش العمر": ختم العروسين محفور ببوابة قصر.
 * اللمسة بتسيّل الذهب بالنقش، وبعدها الختم بينشق نصّين والبوابة بتنفتح على الدعوة.
 */
export function EmblemCover({ inv, lang, guestLine, opening, onOpen, onSkip, embedded = false }: CoverProps) {
  const ui = UI[lang];
  const s = inv.shade;
  const root = useRef<HTMLDivElement>(null);
  const day = emblemDay(inv.eventAt, inv.timeZone);
  // النقش دايماً من الأسماء العربية، فما بيتغيّر لما الضيف يبدّل اللغة
  const names = { bride: inv.bride.ar, groom: inv.groom.ar, day };
  // الحروف اللاتينية أعرض من الرقعة
  const long = lang === 'en' || `${t(inv.bride, lang)}${t(inv.groom, lang)}`.length > 14;

  function glint(x: number, y: number) {
    root.current?.style.setProperty('--glint-x', `${clamp(x)}%`);
    root.current?.style.setProperty('--glint-y', `${clamp(y)}%`);
    root.current?.setAttribute('data-glint', 'live');
  }

  // ميلان الجوال بيحرّك اللمعة (iPhone بيطلب إذن، فهناك بتلحق الإصبع بس)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tilt = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) glint(50 + e.gamma * 1.8, 50 + (e.beta - 45) * 1.6);
    };
    window.addEventListener('deviceorientation', tilt);
    return () => window.removeEventListener('deviceorientation', tilt);
  }, []);

  const seal = (
    <span className="absolute inset-x-0 top-[9%] mx-auto block aspect-square w-[min(82cqw,var(--seal))]">
      <Emblem {...names} mode={opening ? 'pour' : 'carved'} className="size-full" />
    </span>
  );

  return (
    <div
      ref={root}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        glint(((e.clientX - box.left) / box.width) * 100, ((e.clientY - box.top) / box.height) * 200 - 10);
      }}
      className={cn('@container-size [--seal:43cqh] short:[--seal:34cqh]', embedded ? 'absolute inset-0' : 'fixed inset-0 z-30', opening && 'pointer-events-none')}
      style={emblemVars(s)}
    >
      <button
        type="button"
        onClick={() => {
          navigator.vibrate?.(18);
          onOpen();
        }}
        aria-label={ui.openInvite}
        className="relative block size-full overflow-hidden text-center"
      >
        <Doors {...names} opening={opening}>
          {seal}
        </Doors>
        <span className={cn('absolute inset-x-0 top-[calc(10%+min(82cqw,var(--seal)))] bottom-[14%] flex flex-col items-center justify-center gap-[1.6cqh] px-10 transition-opacity duration-700', opening && 'opacity-0 delay-700')}>
          <span className="text-sm font-semibold" style={{ color: s.accent }}>
            {ui.occasion[inv.occasion]}
          </span>
          <span className={cn('flex max-w-full flex-wrap items-baseline justify-center gap-x-4 font-script leading-tight font-bold wrap-anywhere', long ? 'text-4xl' : 'text-6xl short:text-5xl')} style={{ color: s.main }}>
            <span>{t(inv.bride, lang)}</span>
            <span className="text-3xl" style={{ color: s.accent }}>
              {lang === 'ar' ? 'و' : '&'}
            </span>
            <span>{t(inv.groom, lang)}</span>
          </span>
          {inv.opening && (
            <span className="max-w-80 font-verse text-base leading-relaxed text-balance" style={{ color: s.muted }}>
              {t(inv.opening, lang)}
            </span>
          )}
          <span className="flex flex-col gap-0.5">
            <span className="text-xs" style={{ color: s.muted }}>
              {ui.to}
            </span>
            <span className="font-display text-lg font-bold" style={{ color: s.main }}>
              {guestLine ?? ui.publicGuest}
            </span>
          </span>
        </span>
        <span className={cn('absolute inset-x-0 bottom-[6.5%] flex justify-center transition-opacity duration-300', opening && 'opacity-0')}>
          <span className="animate-bob rounded-full px-6 py-3 text-sm font-bold shadow-on-plum-sm" style={{ background: s.btnBg, color: s.btnFg }}>
            {ui.tap}
          </span>
        </span>
      </button>

      {!opening && !embedded && (
        <button type="button" onClick={onSkip} className="absolute end-6 top-6 rounded-full border border-white/30 bg-ink/45 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur md:end-10 md:top-8">
          {ui.skip}
        </button>
      )}
    </div>
  );
}
