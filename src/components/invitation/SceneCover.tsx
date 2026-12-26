import { cn } from '@/lib/cn';
import { t, UI } from '@/lib/i18n';
import type { SceneKey } from '@/lib/types';
import type { CoverProps } from './Cover';
import { Scene } from './scenes/Scene';

/**
 * غلاف قوالب المشاهد: نفس المشهد اللي بالمعرض، والأسماء واسم الضيف بالنص.
 * الضغطة بتفتح المشهد: الجزء الفوقاني بيطلع والتحتاني بينزل.
 */
export function SceneCover({ inv, lang, guestLine, opening, onOpen, onSkip, embedded = false, art }: CoverProps & { art: SceneKey }) {
  const ui = UI[lang];
  const s = inv.shade;
  const names = [t(inv.bride, lang), t(inv.groom, lang)];
  // الحروف اللاتينية أعرض من الرقعة
  const long = Math.max(...names.map((name) => name.length)) > (lang === 'en' ? 6 : 10);

  return (
    <div
      className={cn('flex items-center justify-center transition-opacity duration-500', '@container', embedded ? 'absolute inset-0' : 'fixed inset-0 z-30', opening && 'pointer-events-none opacity-0 delay-[350ms]')}
      style={{ background: s.bg }}
    >
      <span aria-hidden className="absolute inset-0 hidden bg-ink/25 @min-[30rem]:block" />
      <button
        type="button"
        onClick={onOpen}
        aria-label={ui.openInvite}
        className="relative block size-full overflow-hidden text-center @min-[30rem]:h-[min(50rem,94%)] @min-[30rem]:w-110 @min-[30rem]:rounded-[34px] @min-[30rem]:shadow-device-lg"
      >
        <Scene art={art} shade={s} parting={opening} />
        <span className={cn('absolute inset-x-0 top-[15%] bottom-[23%] short:top-34 short:bottom-44 short:gap-2 @min-[30rem]:short:top-40 @min-[30rem]:short:bottom-52 flex flex-col items-center justify-center gap-3 px-12 transition-opacity duration-300', opening && 'opacity-0')}>
          {inv.opening && (
            <span className="max-w-72 font-verse text-base leading-relaxed text-balance" style={{ color: s.muted }}>
              {t(inv.opening, lang)}
            </span>
          )}
          <span className="text-sm font-semibold" style={{ color: s.accent }}>
            {ui.occasion[inv.occasion]}
          </span>
          <span className={cn('flex max-w-full flex-col items-center short:flex-row short:gap-3 font-script leading-tight font-bold wrap-anywhere', long ? 'text-4xl short:text-3xl' : 'text-6xl short:text-5xl')} style={{ color: s.main }}>
            {names[0]}
            <span className="text-2xl leading-snug" style={{ color: s.accent }}>
              {lang === 'ar' ? 'و' : '&'}
            </span>
            {names[1]}
          </span>
          <span className="mt-1 flex flex-col gap-0.5">
            <span className="text-xs" style={{ color: s.muted }}>
              {ui.to}
            </span>
            <span className="font-display text-lg font-bold" style={{ color: s.main }}>
              {guestLine ?? ui.publicGuest}
            </span>
          </span>
        </span>
        <span className={cn('absolute inset-x-0 bottom-9 flex justify-center transition-opacity duration-200', opening && 'opacity-0')}>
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
