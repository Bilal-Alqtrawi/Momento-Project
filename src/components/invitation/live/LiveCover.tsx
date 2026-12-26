'use client';

import { cn } from '@/lib/cn';
import { emblemDay } from '@/lib/emblem';
import { t, UI } from '@/lib/i18n';
import type { LiveKey } from '@/lib/types';
import type { CoverProps } from '../Cover';
import { Emblem } from '../emblem/Emblem';
import { LIVE, liveVars, UNIT_VAR } from './config';
import { Decor } from './Decor';
import { LiveScene } from './LiveScene';

/**
 * غلاف المشاهد الحيّة: ختم العروسين (نقش العمر) فوق المشهد، والمشهد باين من الأول بدون تغبيش.
 * بتجربة الضيف المشهد نفسه بـ LiveInside تحت الغلاف، عشان يكمّل فتح بدون قطعة. بالمعاينة (embedded) الغلاف بيرسم مشهده.
 */
export function LiveCover({ inv, lang, guestLine, opening, onOpen, onSkip, embedded = false, art }: CoverProps & { art: LiveKey }) {
  const ui = UI[lang];
  const s = inv.shade;
  const live = LIVE[art];
  const names = [t(inv.bride, lang), t(inv.groom, lang)];
  const longest = Math.max(...names.map((name) => name.length)) * (lang === 'en' ? 1.25 : 1);
  // الأسماء الطويلة: قرص الوسط بيوسع على حساب النقش، عشان الخط يضل مقروء
  const roomy = longest > 9;
  const nameSize = roomy ? Math.min(0.05, 0.57 / longest) : Math.min(0.056, 0.336 / longest);

  return (
    <div
      className={cn('@container-size', embedded ? 'absolute inset-0' : 'fixed inset-x-0 top-0 z-30 h-lvh', opening && 'pointer-events-none opacity-0 transition-opacity delay-200 duration-500')}
      style={liveVars(s)}
    >
      {embedded && <LiveScene art={art} shade={s} open={false} />}
      <button
        type="button"
        onClick={() => {
          navigator.vibrate?.(18);
          onOpen();
        }}
        aria-label={ui.openInvite}
        className={cn('relative block size-full overflow-hidden text-center outline-offset-[-6px]', UNIT_VAR)}
      >
        {embedded && <Decor art={art} shade={s} />}
        <span className="absolute inset-x-0 flex flex-col items-center gap-3" style={{ top: live.sealTop }}>
          <span className={cn('live-seal relative block aspect-square rounded-full', opening && 'live-press')} style={{ width: live.sealSize }}>
            <Emblem bride={inv.bride.ar} groom={inv.groom.ar} day={emblemDay(inv.eventAt, inv.timeZone)} className="emblem-turn absolute! inset-[3%]" />
            <span
              className={cn('absolute flex flex-col items-center justify-center rounded-full bg-(--lv-seal-out) leading-tight font-bold text-(--lv-light) ring-1 ring-(--lv-gold)', roomy ? 'inset-[17%]' : 'inset-[27%]', live.font)}
              style={{ fontSize: `calc(var(--u) * ${nameSize.toFixed(4)})` }}
            >
              <span className="whitespace-nowrap">{names[0]}</span>
              <span className="text-[.6em] leading-none text-(--lv-gold)">{lang === 'ar' ? 'و' : '&'}</span>
              <span className="whitespace-nowrap">{names[1]}</span>
            </span>
          </span>
          <span className="flex max-w-[calc(var(--u)*0.8)] flex-col rounded-2xl border border-(--lv-line) bg-(--lv-card) px-6 py-2">
            <span className="text-xs" style={{ color: s.muted }}>
              {ui.to}
            </span>
            <span className="font-display text-base leading-snug font-bold text-balance" style={{ color: s.main }}>
              {guestLine ?? ui.publicGuest}
            </span>
          </span>
        </span>
        {/* lvh - dvh: شريط المتصفح على الجوال ما يغطي الزر */}
        <span className={cn('absolute inset-x-0 flex justify-center', embedded ? 'bottom-9' : 'bottom-[calc(100lvh-100dvh+2.25rem)]')}>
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
