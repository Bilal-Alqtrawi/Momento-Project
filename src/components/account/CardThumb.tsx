import { MEMORY_ENABLED } from '@/lib/features';
import { UI, t } from '@/lib/i18n';
import type { InvitationCard, Lang } from '@/lib/types';

/**
 * مصغّرة الدعوة بألوان درجتها. الألوان داتا من القالب، عشان هيك inline.
 * grid: غلاف بالأسماء ونوع المناسبة · row: مستطيل صغير 56×80 بدون نص.
 */
export function CardThumb({
  card,
  layout,
  lang = 'ar',
}: {
  card: InvitationCard;
  layout: 'grid' | 'row';
  lang?: Lang;
}) {
  const { shade } = card;

  if (layout === 'row') {
    // غلاف مصغّر: إطار بلون الدرجة ونجمة، عشان الدرجات الفاتحة ما تختفي على الأبيض
    return (
      <span aria-hidden className="relative grid h-20 w-14 flex-none place-items-center rounded-[10px] border border-line-strong shadow-card-sm" style={{ background: shade.bg }}>
        <span className="absolute inset-1 rounded-[7px] border opacity-70" style={{ borderColor: shade.accent }} />
        <svg viewBox="0 0 24 24" className="size-4" style={{ fill: shade.accent }}>
          <path d="M12 1c1 6 4 9 10 11-6 1.2-9 4.3-10 11-1.2-6.4-4.3-9.6-10-11 6-1.2 9-5 10-11z" />
        </svg>
      </span>
    );
  }

  return (
    <div aria-hidden className="relative isolate overflow-hidden rounded-[16px] border border-line" style={{ background: shade.bg, color: shade.main }}>
      {/* لمعة خفيفة فوق الغلاف بتعطيه عمق */}
      <span className="pointer-events-none absolute inset-0 -z-1 bg-radial-[at_50%_0%] from-white/22 to-transparent to-70%" />
      <span className="absolute inset-2 rounded-[11px] border opacity-40" style={{ borderColor: shade.accent }} />
      <div className="flex min-h-44 flex-col items-center justify-center gap-2 px-5 pt-12 pb-7 text-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-soft motion-safe:group-hover:scale-[1.03]">
        <svg viewBox="0 0 24 24" className="size-3.5" style={{ fill: shade.accent }}>
          <path d="M12 1c1 6 4 9 10 11-6 1.2-9 4.3-10 11-1.2-6.4-4.3-9.6-10-11 6-1.2 9-5 10-11z" />
        </svg>
        <span className="text-xs font-semibold opacity-80">{(MEMORY_ENABLED && (card.status === 'memory' || card.status === 'expired') ? UI[lang].memoryTitle : UI[lang].occasion)[card.occasion]}</span>
        <span className="max-w-full text-balance font-display text-2xl font-semibold leading-relaxed [overflow-wrap:anywhere]">
          {t(card.bride, lang)}
          {t(card.bride, lang) && t(card.groom, lang) && <span className="mx-2 font-serif text-xl italic" style={{ color: shade.accent }}>&amp;</span>}
          {t(card.groom, lang)}
        </span>
        <span className="h-px w-10 opacity-60" style={{ background: shade.accent }} />
      </div>
    </div>
  );
}
