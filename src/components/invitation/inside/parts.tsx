'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { t, UI } from '@/lib/i18n';
import { formatClock } from '@/lib/format';
import type { Invitation, Lang, ProgramItem } from '@/lib/types';
import { LogoMark } from '@/components/ui/LogoMark';

/** قسم بيطلع لما الضيف يوصله بالتمرير. delay (ث) لأول قسم، لحد ما الغلاف يخلّص فتح */
export function Reveal({ id, animate, delay = 0, className, children }: { id?: string; animate: boolean; delay?: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!animate || !ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [animate]);

  return (
    <section ref={ref} id={id} data-reveal={!animate ? 'still' : seen ? 'in' : 'wait'} className={cn('relative', className)} style={delay ? { animationDelay: `${delay}s` } : undefined}>
      {children}
    </section>
  );
}

/** الاسمين بالخط، تحت بعض على الجوال وجنب بعض على الشاشة العريضة */
export function Couple({ inv, lang }: { inv: Invitation; lang: Lang }) {
  const names = [t(inv.bride, lang), t(inv.groom, lang)];
  // الحروف اللاتينية أعرض، والاسم ما لازم ينقسم على سطرين
  const longest = Math.max(...names.map((name) => name.length)) + (lang === 'en' ? 3 : 0);
  const size = longest > 10 ? 'text-4xl md:text-7xl' : longest > 7 ? 'text-5xl md:text-8xl' : 'text-7xl md:text-8xl';
  return (
    <h1 className="mt-2 flex max-w-full flex-col items-center font-script leading-tight font-bold wrap-anywhere md:mt-8 md:flex-row md:gap-6" style={{ color: inv.shade.main }}>
      <span className={size}>{names[0]}</span>
      <span className="text-4xl md:text-5xl" style={{ color: inv.shade.accent }}>
        {lang === 'ar' ? 'و' : '&'}
      </span>
      <span className={size}>{names[1]}</span>
    </h1>
  );
}

/** الفقرات المكتملة بس: المعاينة بتمرّر فقرات لسا بتنكتب */
export const programOf = (inv: Invitation) => (inv.program ?? []).filter((item) => item.time && item.label.ar.trim());

/** برنامج الحفل: الوقت، علامة القالب على الخط، والفقرة. rows: أسطر مفصولة بدل الخط بالنص */
export function Program({ items, lang, accent, mark, rows = false }: { items: ProgramItem[]; lang: Lang; accent: string; mark: ReactNode; rows?: boolean }) {
  if (rows)
    return (
      <ol className="w-full max-w-sm">
        {items.map((item, i) => (
          <li key={i} className="flex min-h-15 items-center gap-3.5 border-t border-(--lv-line) py-2 first:border-t-0">
            <span className="shrink-0">{mark}</span>
            <span className="grow text-start leading-snug text-balance">{t(item.label, lang)}</span>
            <time dateTime={item.time} className="shrink-0 font-display font-semibold">
              {formatClock(item.time)}
            </time>
          </li>
        ))}
      </ol>
    );
  return (
    <ol className="relative w-full max-w-md">
      <span aria-hidden className="absolute inset-y-6 start-1/2 w-px opacity-50" style={{ background: accent }} />
      {items.map((item, i) => (
        <li key={i} className="relative grid min-h-15 grid-cols-[1fr_2.25rem_1fr] items-center gap-2 py-2">
          <time dateTime={item.time} className="text-end font-display font-semibold">
            {formatClock(item.time)}
          </time>
          <span className="flex justify-center">{mark}</span>
          <span className="text-start leading-snug text-balance">{t(item.label, lang)}</span>
        </li>
      ))}
    </ol>
  );
}

const ACTION = 'inline-flex min-h-12 items-center justify-center rounded-full px-7 text-[15px] font-bold';

export function MapLink({ inv, lang }: { inv: Invitation; lang: Lang }) {
  if (!inv.showMapButton || !inv.mapUrl) return null;
  return (
    <a href={inv.mapUrl} target="_blank" rel="noopener noreferrer" className={ACTION} style={{ background: inv.shade.btnBg, color: inv.shade.btnFg }}>
      {UI[lang].map}
    </a>
  );
}

export function CalendarButton({ inv, lang, onClick }: { inv: Invitation; lang: Lang; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cn(ACTION, 'border')} style={{ borderColor: inv.shade.accent, color: inv.shade.main }}>
      {UI[lang].addToCalendar}
    </button>
  );
}

/** رابط الإحالة: إذا ضيف عمل دعوة ودفع، صاحب الدعوة بياخد نقطة */
export function MadeWith({ inv, lang }: { inv: Invitation; lang: Lang }) {
  return (
    <a href={`/?ref=${encodeURIComponent(inv.ownerReferral)}`} className="group inline-flex flex-col items-center gap-1.5 rounded-lg px-3 py-2" style={{ color: inv.shade.main }}>
      <span className="text-[13px] font-medium underline-offset-4 group-hover:underline" style={{ color: inv.shade.muted }}>
        {UI[lang].madeWith}
      </span>
      <span dir="ltr" className="inline-flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
        <LogoMark className="w-9" />
        Momento
      </span>
    </a>
  );
}
