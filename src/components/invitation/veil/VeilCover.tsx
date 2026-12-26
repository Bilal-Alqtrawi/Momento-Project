'use client';

import { cn } from '@/lib/cn';
import { t, UI } from '@/lib/i18n';
import type { CoverProps } from '../Cover';
import { petalsOf, Veil, VEIL_UNIT, veilVars } from './Veil';

/** غلاف الطرحة: الاسمين باينين من ورا التول، والضغطة بترفع الطرحة عنهم */
export function VeilCover({ inv, lang, guestLine, opening, onOpen, onSkip, embedded = false }: CoverProps) {
  const ui = UI[lang];
  const s = inv.shade;
  const names = [t(inv.bride, lang), t(inv.groom, lang)];
  const longest = Math.max(...names.map((name) => name.length)) * (lang === 'en' ? 1.25 : 1);

  return (
    <div className={cn('@container', embedded ? 'absolute inset-0' : 'fixed inset-0 z-30', opening && 'veil-leave pointer-events-none')} style={veilVars(s)}>
      <button type="button" onClick={onOpen} aria-label={ui.openInvite} className={cn('veil-satin relative block size-full overflow-hidden text-center outline-offset-[-6px]', VEIL_UNIT)} style={{ color: s.main }}>
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-9 pt-[calc(var(--v)*36)] pb-[calc(var(--v)*32)]">
          <span className="font-semibold" style={{ color: s.accent }}>
            {ui.occasion[inv.occasion]}
          </span>
          <span className="flex max-w-full flex-col items-center font-gulzar leading-[1.7] wrap-anywhere" style={{ fontSize: `calc(var(--v) * ${(13.8 * Math.min(1, 6.2 / longest)).toFixed(2)})` }}>
            <span>{names[0]}</span>
            <span className="text-[.5em] leading-snug" style={{ color: s.accent }}>
              {lang === 'ar' ? 'و' : '&'}
            </span>
            <span>{names[1]}</span>
          </span>
          <span className="text-sm">
            {ui.to}
          </span>
          <span className="font-display text-lg leading-snug font-bold text-balance">{guestLine ?? ui.publicGuest}</span>
        </span>
        <Veil petals={petalsOf(inv.bride.ar, inv.groom.ar)} lifting={opening} />
        <span className={cn('absolute inset-x-0 bottom-5 flex justify-center transition-opacity duration-300', opening && 'opacity-0')}>
          <span className="animate-bob rounded-full px-6 py-3 text-sm font-bold shadow-on-plum-sm" style={{ background: s.btnBg, color: s.btnFg }}>
            {ui.tapVeil}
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
