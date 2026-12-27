import type { CSSProperties } from 'react';
import { ButtonLink, LogoMark } from '@/components/ui';
import { SITE } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { ArrowIcon } from './icons';
import { START_HREF } from './nav';
import { Reveal } from './Reveal';
import { TemplateArt } from './TemplateArt';

const delay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as CSSProperties;
const fan = (deg: number) => ({ '--fan': `${deg}deg` }) as CSSProperties;

/**
 * الدعوة الأخيرة قبل الفوتر: نص وزر، وجنبهم قالبين بينفتحوا متل المروحة مع النزول (CSS بس).
 * علامة الشعار باهتة بالخلفية وبتتحرك أبطأ من الصفحة.
 */
export function FinalCta({ lang }: { lang: Lang }) {
  const s = SITE[lang].finalCta;

  return (
    <section aria-labelledby="final-cta-title" className="bg-white px-5 pb-14 sm:px-8 md:pb-20">
      <Reveal
        threshold={0.3}
        className="scroll-card-in relative isolate mx-auto grid max-w-5xl items-center gap-5 overflow-hidden rounded-3xl border border-plum/10 bg-linear-to-br from-ivory via-tint-2 to-tint px-5 pt-9 pb-4 sm:rounded-4xl sm:px-8 md:grid-cols-[1fr_0.9fr] md:gap-8 md:p-9 lg:px-14"
      >
        {/* زخرفة: علامة الشعار كبيرة وباهتة */}
        <span aria-hidden className="pointer-events-none absolute -start-16 -bottom-24 -z-1 text-plum/[0.045]">
          <span className="scroll-parallax block [--parallax:3rem]">
            <LogoMark sparkle={false} className="w-[26rem]" />
          </span>
        </span>
        <span aria-hidden className="pointer-events-none absolute end-[18%] top-1/2 -z-1 size-72 -translate-y-1/2 bg-[radial-gradient(closest-side,white,transparent)]" />

        <div className="flex flex-col items-center gap-3 text-center md:items-start md:text-start">
          <h2 id="final-cta-title" style={delay(0)} className="reveal-up text-section font-bold text-balance text-plum-deep">
            {s.title}
          </h2>
          <p style={delay(90)} className="reveal-up max-w-sm text-base leading-relaxed text-pretty text-ink-2">
            {s.body}
          </p>
          <div style={delay(180)} className="reveal-up mt-2">
            <ButtonLink href={START_HREF} size="lg" className="group">
              {s.action}
              <ArrowIcon className="size-4.5 motion-safe:transition-transform motion-safe:group-hover:-translate-x-1 motion-safe:ltr:group-hover:translate-x-1" />
            </ButtonLink>
          </div>
        </div>

        {/* القالبين: بينفتحوا مع النزول، وبيتباعدوا شوي عند المرور */}
        <div aria-hidden dir="ltr" className="group/cards relative mx-auto h-52 w-full max-w-80 sm:h-60 md:h-64">
          <span className="absolute inset-x-[15%] bottom-[4%] h-6 bg-[radial-gradient(closest-side,rgb(130_3_85/0.16),transparent)]" />
          <div className="absolute end-[14%] top-[5%] w-[40%] transition-[translate] duration-500 ease-soft motion-safe:[@media(hover:hover)]:group-hover/cards:translate-x-2 motion-safe:[@media(hover:hover)]:group-hover/cards:-translate-y-1">
            <div style={fan(9)} className="scroll-fan overflow-hidden rounded-lg shadow-card ring-1 ring-plum/10">
              <TemplateArt art="envelope" />
            </div>
          </div>
          <div className="absolute start-[16%] bottom-[6%] w-[40%] transition-[translate] duration-500 ease-soft motion-safe:[@media(hover:hover)]:group-hover/cards:-translate-x-2 motion-safe:[@media(hover:hover)]:group-hover/cards:-translate-y-1">
            <div style={fan(-8)} className="scroll-fan overflow-hidden rounded-lg shadow-device ring-1 ring-plum/15">
              <TemplateArt art="velvet" />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
