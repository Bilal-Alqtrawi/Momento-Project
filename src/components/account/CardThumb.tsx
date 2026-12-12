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
    <div aria-hidden className="relative flex min-h-36 flex-col items-center justify-center gap-2 rounded-xl border border-line px-5 py-6 text-center" style={{ background: shade.bg, color: shade.main }}>
      <span className="absolute inset-2 rounded-lg border opacity-40" style={{ borderColor: shade.accent }} />
      <span className="text-xs font-semibold">{UI[lang].occasion[card.occasion]}</span>
      <span className="max-w-full text-balance font-display text-2xl font-semibold leading-relaxed [overflow-wrap:anywhere]">
        {t(card.bride, lang)}
        {t(card.bride, lang) && t(card.groom, lang) && <span className="mx-2 font-serif text-xl italic" style={{ color: shade.accent }}>&amp;</span>}
        {t(card.groom, lang)}
      </span>
    </div>
  );
}
