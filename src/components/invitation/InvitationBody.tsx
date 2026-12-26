'use client';

import type { CSSProperties, ReactNode } from 'react';
import { formatEventDate, formatEventTime } from '@/lib/format';
import { t, UI } from '@/lib/i18n';
import type { Invitation, Lang } from '@/lib/types';
import { cn } from '@/lib/cn';
import { LogoMark } from '@/components/ui/LogoMark';
import { Countdown } from './Countdown';
import { findTemplate } from '@/lib/catalog';
import { EmblemInside } from './inside/EmblemInside';
import { LiveInside } from './inside/LiveInside';
import { Program, programOf } from './inside/parts';
import { TatreezInside } from './inside/TatreezInside';
import { VeilInside } from './inside/VeilInside';
import { isLive } from './live/config';

/** ظهور الأقسام وحدة ورا الثانية: تأخير 0.15–0.2 ثانية بين كل قسم */
type Anim = { className: string; style: CSSProperties };
const rise = (delay: number, animate: boolean): Anim =>
  animate ? { className: 'animate-rise', style: { animationDelay: `${delay}s` } } : { className: '', style: {} };

function Rise({ at, className, style, children }: { at: Anim; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <span className={cn(at.className, className)} style={{ ...at.style, ...style }}>
      {children}
    </span>
  );
}

function Row({ icon, title, sub }: { icon: ReactNode; title: string; sub?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-tint text-plum md:size-12">{icon}</span>
      <span className="flex flex-col">
        <b className="text-[15px] md:text-base">{title}</b>
        {sub && <span className="text-[13px] text-ink-3">{sub}</span>}
      </span>
    </div>
  );
}

const icons = {
  calendar: (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  ),
  pin: (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  ),
  info: (
    <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
  ),
};

export interface InsideProps {
  inv: Invitation;
  lang: Lang;
  animate: boolean;
  /** تأخير ظهور الأقسام (ث) لحد ما الغلاف يخلّص فتح */
  delay?: number;
  /** للمشاهد الحيّة بس: الغلاف لسا مسكّر فوق الدعوة */
  closed?: boolean;
  /** الضيف ضغط "تخطي": بدون حركة الفتح */
  skipped?: boolean;
  onAddToCalendar: () => void;
}

/** الدعوة من جوّا. القوالب المعتمدة الجديدة إلها تصميم داخلي كامل، والباقي هيدر بلون الدرجة وكروت */
export function InvitationBody(props: InsideProps) {
  const { art } = findTemplate(props.inv.templateId);
  if (art === 'emblem') return <EmblemInside {...props} />;
  if (art === 'tatreez') return <TatreezInside {...props} />;
  if (art === 'veil') return <VeilInside {...props} />;
  if (isLive(art)) return <LiveInside {...props} art={art} />;
  return <CardsInside {...props} />;
}

function CardsInside({ inv, lang, animate, delay = 0, onAddToCalendar }: InsideProps) {
  const ui = UI[lang];
  const s = inv.shade;
  const date = formatEventDate(inv.eventAt, inv.timeZone, lang);
  const time = formatEventTime(inv.eventAt, inv.timeZone, lang);
  const showCountdown = inv.showCountdown && inv.status !== 'memory';
  const program = programOf(inv);
  let d = 0.35 + delay;
  const next = () => rise((d += 0.15), animate);

  return (
    <div className="min-h-dvh bg-ivory pb-14">
      {/* الهيدر بلون درجة القالب */}
      <header
        className="relative flex flex-col items-center gap-2.5 px-8 pt-[72px] pb-14 text-center md:px-[6%] md:pt-[90px] md:pb-20"
        style={{ background: s.bg, color: s.main }}
      >
        <span aria-hidden className="pointer-events-none absolute inset-[14px] bottom-0 rounded-t-[30px] border border-b-0 opacity-60" style={{ borderColor: s.accent }} />
        {inv.intro && (
          <Rise at={next()} className="relative text-[13px] md:text-[15px]" style={{ color: s.muted }}>
            {t(inv.intro, lang)}
          </Rise>
        )}
        {inv.families && (
          <Rise at={next()} className="relative text-sm md:text-[17px]" style={{ color: s.accent }}>
            {t(inv.families, lang)}
          </Rise>
        )}
        <h1
          className={cn(animate && 'animate-rise', 'relative mt-2.5 flex max-w-full flex-col items-center font-display leading-tight font-bold wrap-anywhere md:flex-row md:gap-7')}
          style={{ animationDelay: `${(d += 0.2)}s`, color: s.main }}
        >
          <span className="text-[46px] md:text-[84px]">{t(inv.bride, lang)}</span>
          <span className="text-[22px] md:text-[40px]" style={{ color: s.accent }}>
            &amp;
          </span>
          <span className="text-[46px] md:text-[84px]">{t(inv.groom, lang)}</span>
        </h1>
        <span className={cn(animate && 'animate-rise', 'relative mt-2 text-sm md:text-lg')} style={{ animationDelay: `${(d += 0.15)}s`, color: s.muted }}>
          {ui.occasionLine[inv.occasion]}
        </span>
      </header>

      <div className="mx-auto flex max-w-5xl flex-col gap-5 px-5 md:-mt-10 md:grid md:grid-cols-2 md:gap-5 md:px-[4%]">
        {showCountdown && (
          <section
            className={cn(animate && 'animate-rise', 'flex flex-col items-center gap-4 pt-7 md:rounded-[28px] md:bg-white md:p-8 md:shadow-card')}
            style={{ animationDelay: `${(d += 0.2)}s` }}
          >
            <Countdown iso={inv.eventAt} ui={ui} />
            <button
              type="button"
              onClick={onAddToCalendar}
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-4 py-2.5 text-sm font-semibold text-ink"
            >
              {icons.calendar}
              {ui.addToCalendar}
            </button>
          </section>
        )}

        <section
          className={cn(animate && 'animate-rise', 'flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-[0_14px_30px_rgba(78,2,51,0.08)] md:rounded-[28px] md:p-8', !showCountdown && 'md:col-span-2')}
          style={{ animationDelay: `${(d += 0.2)}s` }}
        >
          <Row icon={icons.calendar} title={date} sub={time} />
          <Row icon={icons.pin} title={t(inv.venue, lang)} sub={t(inv.address, lang) || undefined} />
          {inv.showMapButton && inv.mapUrl && (
            <a
              href={inv.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-shine py-3.5 text-center text-sm font-bold text-white shadow-cta"
            >
              {ui.map}
            </a>
          )}
          {!showCountdown && (
            <button type="button" onClick={onAddToCalendar} className="rounded-full border border-line-strong py-3 text-sm font-semibold text-ink">
              {ui.addToCalendar}
            </button>
          )}
          {inv.note && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-[#FFF6EA] px-3.5 py-3 text-warning">
              {icons.info}
              <span className="flex flex-col gap-0.5">
                <b className="text-xs">{ui.note}</b>
                <span className="text-[13px] leading-relaxed text-[#4A3010]">{t(inv.note, lang)}</span>
              </span>
            </div>
          )}
        </section>

        {program.length > 0 && (
          <section
            className={cn(animate && 'animate-rise', 'flex flex-col items-center gap-2 rounded-3xl bg-white p-5 shadow-card md:col-span-2 md:rounded-[28px] md:p-8')}
            style={{ animationDelay: `${(d += 0.2)}s` }}
          >
            <h2 className="font-display text-lg font-bold text-plum-dark">{ui.program}</h2>
            <Program items={program} lang={lang} accent="var(--color-plum)" mark={<span aria-hidden className="block size-2.5 rounded-full bg-plum" />} />
          </section>
        )}

        <section
          className={cn(animate && 'animate-rise', 'flex flex-col items-center gap-3 px-6 pt-8 text-center md:col-span-2 md:pt-12')}
          style={{ animationDelay: `${(d += 0.2)}s` }}
        >
          {inv.closing && <p className="font-display text-[22px] font-semibold text-plum-dark md:text-[30px]">{t(inv.closing, lang)}</p>}
          {/* رابط الإحالة: إذا ضيف عمل دعوة ودفع، صاحب الدعوة بياخد نقطة */}
          <a
            href={`/?ref=${encodeURIComponent(inv.ownerReferral)}`}
            className="group mt-3 inline-flex flex-col items-center gap-1.5 rounded-lg px-3 py-2 text-plum hover:text-plum-light"
          >
            <span className="text-[13px] font-medium text-plum-dark/75 underline-offset-4 group-hover:underline">{ui.madeWith}</span>
            <span dir="ltr" className="inline-flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
              <LogoMark className="w-9" />
              Momento
            </span>
          </a>
        </section>
      </div>
    </div>
  );
}
