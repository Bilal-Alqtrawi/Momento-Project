import Link from 'next/link';
import { ButtonLink } from '@/components/ui';
import { SITE } from '@/lib/i18n';
import type { AccountType, Lang } from '@/lib/types';
import { HeroPhoneMobile, HeroPhonesDesktop } from './HeroPhones';
import { PlayIcon } from './icons';
import { START_HREF } from './nav';
import { SiteHeader } from './SiteHeader';

/**
 * أول سكشن بصفحة الهبوط (H1 المعتمد): الهيدر + العنوان + الأزرار + الجوالات.
 * الأحجام والمسافات مرنة (رموز hero-* و text-display بـ globals.css) عشان العنوان
 * والأزرار وأول الجوالات يبيّنوا بأول شاشة على أي لابتوب.
 * الجوالات بتطلع لبرّا الخلفية الموف، والمسافة اللي بتاخدها محسوبة بالـ spacer تحت.
 */
export function Hero({ lang = 'ar', trialViews, demoHref, account }: { lang?: Lang; trialViews: number; demoHref: string; account?: AccountType }) {
  const s = SITE[lang].hero;

  return (
    <>
      <div className="relative z-2 bg-hero">
        <SiteHeader lang={lang} account={account} />

        <section id="top" tabIndex={-1} aria-labelledby="hero-title" className="relative px-5 pt-8 md:px-[5%] md:pt-hero-top">
          <HeroBackdrop />

          <div className="relative mx-auto flex max-w-240 flex-col items-center gap-4 text-center md:gap-hero-gap">
            <span className="inline-flex rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-white motion-safe:animate-hero-pop md:px-4 md:text-sm">
              {s.eyebrow}
            </span>

            <h1
              id="hero-title"
              className="text-display-sm font-extrabold text-balance text-white [--hero-title-hidden:inset(-0.25em_100%_-0.25em_-0.25em)] md:text-display rtl:[--hero-title-hidden:inset(-0.25em_-0.25em_-0.25em_100%)]"
            >
              <span className="hero-type-segment">
                <span>{s.titleLead}</span>
              </span>{' '}
              <span className="hero-type-segment [--hero-type-delay:var(--hero-type-duration)]">
                <span className="py-2.5 text-shine-gold">{s.titleAccent}</span>
              </span>
            </h1>

            <ul
              aria-label={s.occasionsLabel}
              className="flex items-center gap-3 text-sm font-semibold text-white/95 md:text-base"
            >
              {s.occasions.map((o, i) => (
                <li
                  key={o}
                  className="flex items-center gap-3 motion-safe:animate-hero-pop"
                  style={{ animationDelay: `${1100 + i * 160}ms` }}
                >
                  {i > 0 && <span aria-hidden className="size-1 rounded-full bg-orange" />}
                  {o}
                </li>
              ))}
            </ul>

            <p className="max-w-150 text-[15px] leading-[1.8] text-pretty text-white/80 motion-safe:animate-rise motion-safe:[animation-delay:180ms] md:text-lead">
              <span className="md:hidden">{s.leadShort}</span>
              <span className="hidden md:inline">{s.lead}</span>
            </p>

            <div className="mt-2 flex w-full flex-col items-center gap-3 motion-safe:animate-rise motion-safe:[animation-delay:240ms] md:mt-1 md:w-auto md:flex-row md:flex-wrap md:justify-center">
              <ButtonLink href={START_HREF} variant="light" size="lg" className="h-13 w-full md:h-14 md:w-auto md:px-9">
                {s.start}
              </ButtonLink>
              <Link
                href={demoHref}
                className="group inline-flex h-12 items-center justify-center gap-2.5 rounded-full ps-2 pe-4 text-[15px] font-semibold text-white transition hover:bg-white/8 md:h-14 md:text-base"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-white/12 ring-1 ring-white/20 transition group-hover:bg-white/20 md:size-9">
                  <PlayIcon className="size-3.5 translate-x-px" />
                </span>
                {s.tryReal}
              </Link>
            </div>

            <p className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-white/65 motion-safe:animate-rise motion-safe:[animation-delay:300ms] md:text-sm">
              <span className="md:hidden">{s.noteShort(trialViews)}</span>
              {s.note.map((part, i) => (
                <span key={part} className="hidden items-center gap-2.5 md:inline-flex">
                  {i > 0 && <span aria-hidden className="size-1 rounded-full bg-white/35" />}
                  {part}
                </span>
              ))}
            </p>

            <HeroPhoneMobile className="lg:hidden" href={demoHref} label={s.tryReal} />
          </div>

          <HeroPhonesDesktop className="hidden lg:flex" />
        </section>
      </div>

      {/* مكان الجزء من الجوالات اللي طالع تحت الخلفية الموف */}
      <div aria-hidden className="h-15 lg:h-42.5" />
    </>
  );
}

function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-100 overflow-hidden md:h-175">
      <div className="absolute inset-0 bg-hero-light motion-safe:animate-hero-backdrop">
        <svg viewBox="0 0 1440 700" preserveAspectRatio="none" className="hidden size-full fill-none md:block">
          <path d="M-40 620 C 260 120, 560 80, 720 330 C 880 80, 1180 120, 1480 620" className="stroke-white/10" strokeWidth={1.5} />
          <path d="M-40 680 C 300 200, 560 160, 720 400 C 880 160, 1140 200, 1480 680" className="stroke-white/6" strokeWidth={1.5} />
        </svg>
      </div>
    </div>
  );
}
