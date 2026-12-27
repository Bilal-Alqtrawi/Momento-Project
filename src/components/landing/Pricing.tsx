import type { CSSProperties } from 'react';
import { ButtonLink, LogoMark } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { SITE } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { Lang } from '@/lib/types';
import { ArrowIcon, BriefcaseIcon, CheckIcon, EyeIcon, InfoIcon } from './icons';
import { ORG_SIGNUP_HREF, START_HREF } from './nav';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';

/** الكرتين بنفس المقاس والحشوة. الرفعة عند المرور بس للماوس، وبالـ translate (ما بتعيد تخطيط الصفحة) */
const CARD =
  'relative isolate flex w-full flex-col gap-5 overflow-hidden rounded-3xl p-6 md:p-7 transition-[translate,box-shadow] duration-500 ease-soft motion-safe:[@media(hover:hover)]:hover:-translate-y-1';

const delay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as CSSProperties;

/**
 * سكشن السعر (P1 المعتمد): كرت "دعوة وحدة" وكرت باقات المنظّمين.
 * الكمبيوتر والتابلت: عمودين متساويين. الجوال: الباقتين تحت بعض.
 * كل الأرقام من الإعدادات (getSettings)، ولا رقم ثابت هون. نسبة التوفير محسوبة من سعر الدعوة الوحدة.
 */
export function Pricing({ lang = 'ar', settings }: { lang?: Lang; settings: Settings }) {
  const s = SITE[lang].pricing;
  const money = (n: number) => `${formatNumber(n)} ${settings.currency}`;
  const includes = s.includes(settings.includedNames, s.memory(settings.memoryMonths));
  const packs = settings.orgPacks.map((p) => {
    const per = p.price / p.count;
    return { ...p, per, save: Math.round((1 - per / settings.invitationPrice) * 100) };
  });
  const bestPer = Math.min(...packs.map((p) => p.per));

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-title"
      className="relative isolate scroll-mt-6 overflow-hidden bg-tint px-5 py-section md:px-[5%]"
    >
      {/* توهج أبيض خفيف ورا الكروت */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 -z-1 mx-auto h-96 max-w-3xl bg-[radial-gradient(closest-side,rgb(255_255_255/0.8),transparent)]"
      />

      <div className="mx-auto flex max-w-5xl flex-col gap-7 md:gap-10">
        <SectionHeading id="pricing-title" title={s.title} lead={s.lead(settings.trialViews)} />

        <Reveal className="mx-auto grid w-full max-w-4xl gap-4 md:grid-cols-2 md:gap-6">
          {/* دعوة وحدة */}
          <div style={delay(0)} className="reveal-up flex">
            <article className={cn(CARD, 'bg-shine text-white shadow-cta inset-shadow-2xs inset-shadow-white/30')}>
              <span aria-hidden className="absolute -end-20 -top-20 -z-1 size-56 rounded-full border border-white/10" />
              <span aria-hidden className="absolute -end-8 -top-8 -z-1 size-32 rounded-full border border-white/7" />
              <span aria-hidden className="absolute -start-16 -bottom-24 -z-1 size-64 rounded-full bg-glow" />

              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-white">{s.single}</h3>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/15">
                  <LogoMark className="w-5" />
                  {s.once}
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <p className="flex items-baseline gap-1.5">
                  <span className="font-display text-[clamp(3rem,2.4rem+2vw,3.75rem)] leading-none font-bold tabular-nums">
                    {formatNumber(settings.invitationPrice)}
                  </span>
                  <span className="text-lg font-semibold text-white/75">{settings.currency}</span>
                </p>
                {/* أهم طمأنة: بتشوفها شغالة قبل ما تدفع */}
                <p className="flex items-center gap-2 self-start rounded-xl bg-white/10 px-3 py-2 text-xs font-medium text-white/90 ring-1 ring-white/12 md:text-[13px]">
                  <EyeIcon className="size-4 shrink-0 text-gold" />
                  {s.trial(settings.trialViews)}
                </p>
              </div>

              <ul
                aria-label={s.includesLabel}
                className="grid gap-x-4 gap-y-2.5 border-t border-white/15 pt-5 text-sm sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2"
              >
                {includes.map((item, i) => (
                  <li key={item} style={delay(200 + i * 60)} className="reveal-up flex items-center gap-2.5">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white/12">
                      <CheckIcon className="size-3 text-orange" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <p className="text-xs text-white/65">{s.extraNames(settings.extraNamesBlock, money(settings.extraNamesPrice))}</p>

              <div className="mt-auto flex flex-col items-center gap-2">
                <ButtonLink href={START_HREF} variant="light" className="group/cta h-12 w-full text-[15px]">
                  {s.start}
                  <ArrowIcon className="size-4 motion-safe:transition-transform motion-safe:group-hover/cta:-translate-x-1 motion-safe:ltr:group-hover/cta:translate-x-1" />
                </ButtonLink>
                <span className="text-[11px] text-white/60">{s.startNote}</span>
              </div>
            </article>
          </div>

          {/* المنظّمين */}
          <div style={delay(120)} className="reveal-up flex">
            <article className={cn(CARD, 'bg-white shadow-card ring-1 ring-line hover:shadow-phone')}>
              <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-warning-bg px-2.5 py-1 text-[11px] font-bold text-warning">
                <BriefcaseIcon className="size-3.5" />
                {s.orgBadge}
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-lg font-semibold">{s.orgTitle}</h3>
                <p className="text-[13px] leading-[1.8] text-pretty text-ink-2">{s.orgBody(settings.includedNames)}</p>
              </div>

              <ul aria-label={s.plansLabel} className="flex flex-col gap-1.5">
                {packs.map((p, i) => {
                  const best = p.per === bestPer;
                  return (
                    <li
                      key={p.count}
                      style={delay(260 + i * 80)}
                      className={cn(
                        'reveal-up flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 ring-1',
                        best ? 'bg-tint-2 ring-plum/25' : 'ring-line',
                      )}
                    >
                      <span className="flex flex-col gap-0.5">
                        <span className="flex flex-wrap items-center gap-1.5 text-sm font-bold">
                          {s.pack(p.count)}
                          {best && <span className="rounded-full bg-shine px-2 py-0.5 text-[10px] font-bold text-white">{s.best}</span>}
                        </span>
                        <span className="text-[11px] text-ink-3">{s.perInvite(money(p.per))}</span>
                      </span>
                      <span className="flex flex-col items-end gap-0.5">
                        <span className={cn('font-display text-lg leading-tight font-bold tabular-nums', best && 'text-plum')}>
                          {money(p.price)}
                        </span>
                        {p.save > 0 && <span className="text-[11px] font-semibold text-success">{s.save(p.save)}</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <ButtonLink href={ORG_SIGNUP_HREF} variant="secondary" className="mt-auto h-12 w-full text-[15px]">
                {s.orgCta}
              </ButtonLink>
            </article>
          </div>
        </Reveal>

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-ink-3">
          <InfoIcon className="size-3.5 shrink-0" />
          {s.noRefund}
        </p>
      </div>
    </section>
  );
}
