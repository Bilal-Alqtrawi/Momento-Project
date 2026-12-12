import type { CSSProperties, ReactNode } from 'react';
import { LogoMark } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { SITE } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { Lang } from '@/lib/types';
import { CheckIcon } from './icons';
import { CustomRequestForm } from './CustomRequestForm';
import { Reveal } from './Reveal';

const delay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as CSSProperties;

/**
 * سكشن التصميم الخاص (C1 المعتمد): شرح + سعر "يبدأ من" + أمثلة، وجنبهم فورم الطلب.
 * سطر "رد على واتساب خلال…" بيطلع بس لما تنحدد المدة بالإعدادات.
 * الأمثلة كروت دعوة مصغّرة بزخرفة CSS/SVG بس (ما في صور تنحمّل).
 */
export function CustomDesign({ lang = 'ar', settings }: { lang?: Lang; settings: Settings }) {
  const s = SITE[lang].custom;
  const points = settings.customReplyHours ? [...s.points, s.reply(settings.customReplyHours)] : s.points;

  return (
    <section id="custom" aria-labelledby="custom-title" className="relative isolate scroll-mt-6 px-5 py-section md:px-[5%]">
      {/* توهج موف خفيف ورا الفورم */}
      <span aria-hidden className="pointer-events-none absolute top-1/4 end-[8%] -z-1 size-[28rem] rounded-full bg-tint-2 blur-3xl" />

      <Reveal className="mx-auto grid max-w-5xl items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
        <div className="flex flex-col gap-5">
          <span
            style={delay(0)}
            className="reveal-up inline-flex items-center gap-2 self-start rounded-full bg-tint px-3 py-1.5 text-xs font-semibold text-plum md:text-[13px]"
          >
            <LogoMark className="w-5.5" />
            {SITE[lang].nav.custom}
          </span>

          <div className="flex flex-col gap-3">
            <h2 id="custom-title" style={delay(80)} className="reveal-up text-section font-bold tracking-tight text-balance">
              {s.titleLead} <span className="text-shine">{s.titleAccent}</span>
            </h2>
            <p style={delay(160)} className="reveal-up text-[15px] leading-[1.8] text-pretty text-ink-2 md:text-base">
              {s.body}
            </p>
          </div>

          <ul className="flex flex-col gap-2.5 border-t border-line pt-5 text-sm md:text-[15px]">
            {points.map((p, i) => (
              <li key={p} style={delay(240 + i * 70)} className="reveal-up flex items-center gap-2.5">
                <span aria-hidden className="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-tint text-plum">
                  <CheckIcon className="size-3" />
                </span>
                {p}
              </li>
            ))}
          </ul>

          <p
            style={delay(380)}
            className="reveal-up relative flex flex-wrap items-baseline gap-x-2 gap-y-1 overflow-hidden rounded-2xl bg-tint px-4 py-3.5 ring-1 ring-plum/8"
          >
            <span aria-hidden className="absolute inset-y-3 start-0 w-1 rounded-e-full bg-shine" />
            <span className="text-[13px] text-ink-2">{s.from}</span>
            <span className="font-display text-[1.875rem] leading-none font-bold text-plum tabular-nums">{formatNumber(settings.customDesignFrom)}</span>
            <span className="text-sm font-semibold text-plum">{settings.currency}</span>
            <span className="ms-auto text-xs text-ink-3">{s.finalNote}</span>
          </p>

          {/* TODO(backend): لما يوافق أصحابها، بتنحط صور تصاميم خاصة حقيقية مكان الأمثلة */}
          <div className="flex flex-col gap-2.5">
            <span style={delay(440)} className="reveal-up text-[13px] font-semibold">
              {s.examplesTitle}
            </span>
            <ul className="grid grid-cols-3 gap-2.5">
              {s.examples.map((ex, i) => (
                <li key={ex} style={delay(500 + i * 90)} className="reveal-pop">
                  <Example index={i} label={ex} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div style={delay(200)} className="reveal-up lg:sticky lg:top-24">
          <CustomRequestForm lang={lang} maxUploadMb={settings.maxUploadMb} />
        </div>
      </Reveal>
    </section>
  );
}

/** كرت مثال مصغّر. الترتيب نفس SITE.custom.examples: أندلسي، صورة العرسان، خط يدوي */
function Example({ index, label }: { index: number; label: string }) {
  const frames: { card: string; art: ReactNode; text: string }[] = [
    {
      card: 'bg-linear-to-b from-teal to-teal-dark text-sand',
      // قوس أندلسي ونجمة ثمانية
      art: (
        <svg aria-hidden viewBox="0 0 60 80" className="absolute inset-[10%] h-[80%] w-[80%] fill-none stroke-sand/55">
          <path d="M6 78V32C6 16 17 5 30 3c13 2 24 13 24 29v46" strokeWidth={1.2} />
          <path d="M11 78V34c0-12 8-21 19-24 11 3 19 12 19 24v44" strokeWidth={0.7} className="stroke-sand/30" />
          <path d="M30 16l2.4 3.6 4.2-1-1 4.2L39 25l-3.4 2.2 1 4.2-4.2-1L30 34l-2.4-3.6-4.2 1 1-4.2L21 25l3.4-2.2-1-4.2 4.2 1z" strokeWidth={0.9} />
        </svg>
      ),
      text: 'mt-auto pb-[16%] font-verse text-[15px] md:text-base',
    },
    {
      card: 'bg-hero text-white',
      // إطار صورة دائري
      art: (
        <span aria-hidden className="absolute inset-x-0 top-[16%] mx-auto flex aspect-square w-[52%] items-center justify-center rounded-full bg-white/10 ring-1 ring-gold/60">
          <svg viewBox="0 0 24 24" className="size-1/2 fill-none stroke-white/70" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="9" r="3" />
            <circle cx="15.5" cy="9.5" r="2.6" />
            <path d="M3.5 19a5.5 5.5 0 0 1 11 0M12.5 17.5a4.6 4.6 0 0 1 8 1.5" />
          </svg>
        </span>
      ),
      text: 'mt-auto pb-[14%] font-display text-xs font-bold md:text-[13px]',
    },
    {
      card: 'bg-ivory text-plum ring-1 ring-plum/20',
      // خط يدوي: توقيع بزخرفة
      art: (
        <svg aria-hidden viewBox="0 0 80 20" className="absolute inset-x-[14%] bottom-[24%] w-[72%] fill-none stroke-orange/70">
          <path d="M2 12c10-8 18 6 28-2s16-6 22 0 14 4 26-4" strokeWidth={1.3} strokeLinecap="round" />
        </svg>
      ),
      text: 'font-verse text-lg md:text-xl',
    },
  ];
  const f = frames[index] ?? frames[0]!;

  return (
    <div
      className={cn(
        'relative isolate flex aspect-[3/4] flex-col items-center justify-center overflow-hidden rounded-2xl p-2 text-center shadow-sm transition-[translate,box-shadow] duration-500 ease-soft motion-safe:[@media(hover:hover)]:hover:-translate-y-1.5 [@media(hover:hover)]:hover:shadow-card',
        f.card,
      )}
    >
      {f.art}
      <span className={cn('relative leading-tight', f.text)}>{label}</span>
    </div>
  );
}
