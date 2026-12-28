import type { CSSProperties, FocusEvent, MouseEvent, ReactNode } from 'react';
import { isLive } from '@/components/invitation/live/config';
import { templateShades } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { t } from '@/lib/i18n';
import type { Lang, Shade, TemplateSummary } from '@/lib/types';
import { TemplateArt } from './TemplateArt';
import { warmPreview } from './TemplatePreview';

/** لون أسفل الكرت: نفس لون القالب، عشان الغلاف يكمّل فيه بدون حد فاصل */
export function baseOf(art: TemplateSummary['art'], shade: Shade) {
  if (isLive(art)) return shade.tones?.[8] ?? shade.btnFg;
  return shade.bg.startsWith('#') ? shade.bg : shade.btnFg;
}

/** زر أسفل الكرت: معكوس لون القالب. الألوان من متغيرات TemplateCover */
export const COVER_ACTION = 'inline-flex min-h-11 items-center gap-1.5 rounded-full bg-(--card-ink) px-5 text-sm font-bold whitespace-nowrap text-(--card-base) transition-opacity';

interface TemplateCoverProps {
  tpl: TemplateSummary;
  lang: Lang;
  previewLabel: string;
  onPreview: (e: MouseEvent<HTMLButtonElement>) => void;
  onFocus?: (e: FocusEvent<HTMLButtonElement>) => void;
  /** شارات فوق الغلاف */
  chips?: ReactNode;
  /** أسفل الكرت بجنب الاسم (COVER_ACTION) */
  action: ReactNode;
  className?: string;
}

/** كرت القالب: الكرت كله غلاف الدعوة، وأسفله بيذوب بلون القالب وعليه الاسم. الضغط على أي مكان بيفتح المعاينة */
export function TemplateCover({ tpl, lang, previewLabel, onPreview, onFocus, chips, action, className }: TemplateCoverProps) {
  const shade = templateShades(tpl.slug)[0];
  const vars = { '--card-base': baseOf(tpl.art, shade), '--card-ink': shade.main, '--card-muted': shade.muted } as CSSProperties;
  return (
    <article
      style={vars}
      className={cn(
        'group @container/card relative isolate flex h-full flex-col overflow-hidden rounded-2xl bg-(--card-base) shadow-card-sm ring-1 ring-ink/8 motion-safe:transition-[translate] motion-safe:duration-300 motion-safe:ease-soft',
        className,
      )}
    >
      {/* النص بيغطي آخر 2px من الصورة: بدونها بيبيّن خط من حافتها وهي بتكبر */}
      <div className="relative -mb-0.5 overflow-hidden">
        <TemplateArt art={tpl.art} className="motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-soft motion-safe:group-hover:scale-[1.04]" />
        {/* تدرّج فوق الصورة بدل mask: نفس الشكل وأخف بكتير على الأجهزة الضعيفة */}
        <span aria-hidden className={cn('absolute inset-x-0 -bottom-px bg-linear-to-t from-(--card-base) from-[3px] to-transparent', isLive(tpl.art) ? 'h-[16%]' : 'h-[3%]')} />
      </div>

      <button type="button" aria-haspopup="dialog" aria-label={previewLabel} onClick={onPreview} onFocus={onFocus} onPointerEnter={() => warmPreview(tpl.slug)} className="absolute inset-0 z-1 rounded-[inherit] outline-offset-[-4px]" />
      {chips}

      <div className="relative flex flex-1 items-center bg-(--card-base) justify-between gap-3 px-4 pt-2 pb-4 sm:px-5 sm:pb-5 @max-[15rem]/card:flex-col @max-[15rem]/card:items-stretch @max-[15rem]/card:px-2.5 @max-[15rem]/card:pb-2.5">
        <div className="min-w-0 @max-[15rem]/card:flex-1">
          <h3 className="font-display text-lg leading-snug @max-[15rem]/card:text-[15px] font-bold text-(--card-ink)">{t(tpl.name, lang)}</h3>
          <p className="mt-0.5 text-[13px] leading-snug text-(--card-muted) @max-[15rem]/card:text-xs">{t(tpl.tagline, lang)}</p>
        </div>
        {action}
      </div>
    </article>
  );
}
