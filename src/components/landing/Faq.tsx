import type { CSSProperties } from 'react';
import { formatNumber } from '@/lib/format';
import { SITE } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { Lang } from '@/lib/types';
import { WhatsAppIcon } from './icons';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';

const delay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as CSSProperties;

/**
 * الأسئلة الشائعة: <details> أصلية (بتشتغل بدون JS، وبتتسكّر لحالها لما تفتح غيرها عن طريق name).
 * الفتح بيتحرك بـ ::details-content (globals.css)، والأسئلة بتدخل ورا بعض مرة وحدة.
 * كرت "ما لقيتوا جوابكم؟" بيطلع بس لما يكون رقم واتساب الدعم محدد بالإعدادات.
 */
export function Faq({ lang = 'ar', settings }: { lang?: Lang; settings: Settings }) {
  const s = SITE[lang].faq;
  const items = s.items({
    views: settings.trialViews,
    names: settings.includedNames,
    points: settings.pointsForReward,
    cash: `${formatNumber(settings.rewardCash)} ${settings.currency}`,
    memory: SITE[lang].pricing.memory(settings.memoryMonths),
  });
  const wa = settings.supportWhatsApp ? `https://wa.me/${settings.supportWhatsApp}` : null;

  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-6 px-5 py-section sm:px-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-7 md:gap-10">
        <SectionHeading id="faq-title" title={s.title} lead={s.lead} />

        <Reveal threshold={0.1} className="flex flex-col gap-4">
          <div className="divide-y divide-line rounded-3xl border border-line bg-white shadow-card">
            {items.map(({ q, a }, index) => (
              <details
                key={q}
                name="landing-faq"
                open={index === 0}
                style={delay(Math.min(index, 8) * 60)}
                className="faq-item reveal-up group first:rounded-t-3xl last:rounded-b-3xl open:bg-tint-2"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 text-sm leading-relaxed font-semibold text-ink group-first:rounded-t-3xl group-last:rounded-b-3xl hover:text-plum focus-visible:outline-offset-[-3px] group-open:text-plum motion-safe:transition-colors sm:gap-6 sm:px-6 sm:text-base [&::-webkit-details-marker]:hidden">
                  <span className="flex items-baseline gap-3">
                    <span aria-hidden className="w-5 shrink-0 font-display text-xs font-bold text-ink-3 tabular-nums group-open:text-orange">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {q}
                  </span>
                  {/* زائد بيصير ناقص: الخط العامودي بيلفّ وبيختفي */}
                  <span
                    aria-hidden
                    className="relative grid size-9 shrink-0 place-items-center rounded-full border border-plum/10 bg-white text-plum transition-[background-color,color,border-color,rotate] duration-300 ease-soft group-open:rotate-180 group-open:border-transparent group-open:bg-plum group-open:text-white sm:size-10"
                  >
                    <span className="absolute h-0.5 w-3.5 rounded-full bg-current" />
                    <span className="absolute h-3.5 w-0.5 rounded-full bg-current transition-[scale] duration-300 ease-soft group-open:scale-y-0" />
                  </span>
                </summary>
                <p className="max-w-prose ps-12 pe-4 pb-5 text-sm leading-relaxed text-ink-2 sm:ps-14 sm:pe-10 sm:pb-6 sm:text-base">{a}</p>
              </details>
            ))}
          </div>

          {wa && (
            <div
              style={delay(Math.min(items.length, 8) * 60)}
              className="reveal-up flex flex-col items-center justify-between gap-3 rounded-3xl bg-tint px-5 py-4 text-center sm:flex-row sm:text-start"
            >
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-bold">{s.more.title}</span>
                <span className="text-[13px] text-ink-2">{s.more.body}</span>
              </span>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-plum shadow-sm ring-1 ring-line transition hover:bg-plum hover:text-white"
              >
                <WhatsAppIcon className="size-4.5" />
                {s.more.action}
              </a>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
