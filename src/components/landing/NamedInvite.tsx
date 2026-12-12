'use client';

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { LogoMark } from '@/components/ui';
import { cn } from '@/lib/cn';
import { SITE, UI } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { CloseIcon, CopyIcon, LinkIcon, ShieldIcon, StarIcon, UsersIcon } from './icons';
import { useReveal } from './useReveal';

/** حشوة الكرت. نفس القيمة بتنطرح تحت الجوال عشان يوصل لحافة الكرت */
const PAD = 'p-[clamp(1.5rem,0.75rem+2.8vw,3.5rem)]';
const PULL_DOWN = '-mb-[clamp(1.5rem,0.75rem+2.8vw,3.5rem)]';
/** عرض الجوال. الرابط العايم بيتموضع نسبةً إله */
const PHONE_W = 'w-[clamp(14.5rem,11rem+8vw,17.5rem)]';

/** سرعة الكتابة التلقائية (مللي ثانية لكل حرف) والانتظار قبل ما تبلّش */
const TYPE_MS = 55;
const TYPE_DELAY = 900;

const delay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as CSSProperties;

/** رمز ثابت لكل اسم، شكله متل آخر الرابط الخاص (للعرض بس، الحقيقي من الخادم) */
function guestToken(name: string) {
  if (!name) return '•••••';
  let h = 2166136261;
  for (const ch of name) {
    h ^= ch.codePointAt(0) ?? 0;
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).padStart(5, '0').slice(-5);
}

/**
 * سكشن "الدعوة الخاصة" (N3 المعتمد): الزائر بيكتب اسم ضيف وبيشوفه فوراً على غلاف الدعوة بالجوال،
 * ومعه شكل الرابط الخاص اللي بيطلع لهالاسم.
 * أول ما يوصل للشاشة، الاسم الأول بينكتب لحاله (مرة وحدة، وبيوقف أول ما الزائر يلمس إشي).
 * الحركات: دخول متدرّج مرة وحدة (IntersectionObserver) + بارالاكس وتكبير مربوطين بالنزول بـ CSS بس.
 * تجربة بالمتصفح بس، ما في إشي بينحفظ أو بينبعت.
 */
export function NamedInvite({ lang = 'ar', includedNames }: { lang?: Lang; includedNames: number }) {
  const s = SITE[lang].named;
  const demo = s.samples[0];
  const [name, setName] = useState<string>(demo);
  const [typing, setTyping] = useState(false);
  /** بيزيد لما الاسم يتبدّل دفعة وحدة، عشان لمعة الاسم ونبضة الختم يعيدوا */
  const [flash, setFlash] = useState(0);
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const touched = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const { ref, state } = useReveal<HTMLDivElement>(0.25);
  const typingRef = useRef(false);

  // الكتابة التلقائية: بس لما السكشن يدخل الشاشة بحركة (مش لما الصفحة تفتح عليه أو مع تقليل الحركة).
  // وهو لسا تحت الشاشة بنفضّي الاسم، فلما يبيّن بتبلّش الكتابة من الصفر بدون ما يرمش الاسم الكامل.
  useEffect(() => {
    if (touched.current) return;
    if (state === 'hidden') {
      typingRef.current = true;
      setTyping(true);
      setName('');
      return;
    }
    if (state !== 'shown' || !typingRef.current) return;
    let i = 0;
    const tick = () => {
      i += 1;
      setName(demo.slice(0, i));
      if (i < demo.length) {
        timer.current = window.setTimeout(tick, TYPE_MS);
      } else {
        typingRef.current = false;
        setTyping(false);
        setFlash((f) => f + 1);
      }
    };
    timer.current = window.setTimeout(tick, TYPE_DELAY);
    return () => window.clearTimeout(timer.current);
  }, [state, demo]);

  /** أول تفاعل من الزائر بيوقف العرض التلقائي وبيكمّل الاسم */
  const takeOver = useCallback(() => {
    if (touched.current) return;
    touched.current = true;
    window.clearTimeout(timer.current);
    if (typingRef.current) setName(demo);
    typingRef.current = false;
    setTyping(false);
  }, [demo]);

  const pick = (value: string) => {
    takeOver();
    setName(value);
    setFlash((f) => f + 1);
  };

  const shown = name.trim();
  const value = name;

  return (
    <section id="named" aria-labelledby="named-title" className="scroll-mt-6 px-4 py-section md:px-[5%]">
      <div
        ref={ref}
        data-reveal={state}
        className={cn(
          'group scroll-card-in relative isolate mx-auto grid max-w-290 items-center gap-10 overflow-hidden rounded-[28px] bg-shine inset-shadow-2xs inset-shadow-white/25 md:rounded-[36px] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12',
          PAD,
        )}
      >
        {/* زخرفة: دواير بتلف ببطء مع النزول، وتوهج تحت */}
        <svg
          aria-hidden
          viewBox="0 0 600 600"
          className="scroll-spin pointer-events-none absolute -end-48 -top-48 -z-1 size-150 fill-none"
        >
          <circle cx="300" cy="300" r="250" className="stroke-white/10" strokeWidth={1.5} />
          <circle cx="300" cy="300" r="190" className="stroke-white/7" strokeWidth={1.5} strokeDasharray="2 10" />
          <circle cx="550" cy="300" r="5" className="fill-gold/50" />
        </svg>
        <span aria-hidden className="pointer-events-none absolute -start-32 -bottom-40 -z-1 size-110 rounded-full bg-glow opacity-60" />

        {/* النص والحقل */}
        <div className="flex flex-col gap-4 md:gap-5">
          <span
            style={delay(0)}
            className="reveal-up inline-flex items-center gap-2 self-start rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15 md:text-[13px]"
          >
            <LogoMark className="w-5.5" />
            {s.badge}
          </span>

          <div className="flex flex-col gap-3">
            <h2
              id="named-title"
              style={delay(80)}
              className="reveal-up text-[clamp(1.625rem,1rem+1.7vw,2.5rem)] leading-[1.3] font-bold text-balance text-white"
            >
              <Marked text={s.title} mark={s.titleMark} />
            </h2>
            <p
              style={delay(160)}
              className="reveal-up max-w-lg text-sm leading-[1.85] text-pretty text-white/80 md:text-[clamp(0.9375rem,0.85rem+0.3vw,1.0625rem)]"
            >
              {s.body}
            </p>
          </div>

          <div style={delay(240)} className="reveal-up mt-1 flex max-w-lg flex-col gap-2">
            <label htmlFor={inputId} className="text-[13px] font-semibold text-white/90">
              {s.label}
            </label>
            <div className="relative">
              <input
                id={inputId}
                ref={inputRef}
                type="text"
                value={value}
                maxLength={50}
                autoComplete="off"
                enterKeyHint="done"
                placeholder={s.placeholder}
                onFocus={takeOver}
                onChange={(e) => {
                  takeOver();
                  setName(e.target.value);
                }}
                className="h-13 w-full rounded-2xl bg-white ps-4.5 pe-14 text-base font-medium text-ink shadow-on-plum transition-shadow duration-300 outline-none placeholder:text-ink-3 focus-visible:ring-3 focus-visible:ring-orange md:h-14"
              />
              {value && (
                <button
                  type="button"
                  aria-label={s.clear}
                  onClick={() => {
                    takeOver();
                    setName('');
                    inputRef.current?.focus();
                  }}
                  className="absolute end-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-ink-3 transition hover:bg-surface hover:text-ink"
                >
                  <CloseIcon className="size-4" />
                </button>
              )}
            </div>
          </div>

          <div role="group" aria-label={s.samplesLabel} style={delay(320)} className="reveal-up flex max-w-lg flex-wrap gap-2">
            {s.samples.map((sample) => {
              const on = !typing && sample === shown;
              return (
                <button
                  key={sample}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(sample)}
                  className={cn(
                    'min-h-11 rounded-full border px-3.5 text-xs font-medium transition duration-300 ease-soft active:scale-[0.97] md:text-[13px]',
                    on
                      ? 'border-white bg-white text-plum shadow-on-plum-sm'
                      : 'border-white/35 text-white/90 hover:border-white hover:bg-white/10 hover:text-white',
                  )}
                >
                  {sample}
                </button>
              );
            })}
          </div>

          <ul className="mt-2 grid gap-3 border-t border-white/12 pt-5 sm:grid-cols-3 sm:gap-4 md:mt-3 md:pt-6">
            <Fact icon={<LinkIcon className="size-4" />} title={s.facts.link.title} body={s.facts.link.body} at={420} />
            <Fact icon={<ShieldIcon className="size-4" />} title={s.facts.privacy.title} body={s.facts.privacy.body} at={500} />
            <Fact icon={<UsersIcon className="size-4" />} title={s.facts.names.title(includedNames)} body={s.facts.names.body} at={580} />
          </ul>
        </div>

        {/* الجوال: مقصوص من تحت عند حافة الكرت، وجنبه الرابط الخاص عايم */}
        <div aria-hidden className={cn('relative mx-auto self-end', PHONE_W)}>
          <span className="absolute -inset-x-12 top-1/4 aspect-square rounded-full bg-glow" />
          <div className={cn('relative h-[clamp(22rem,17rem+12vw,29rem)] overflow-hidden', PULL_DOWN)}>
            <div className="scroll-parallax [--parallax:2.5rem]">
              <div style={delay(150)} className="reveal-up">
                <PhoneCover lang={lang} name={shown} typing={typing} flash={flash} />
              </div>
            </div>
          </div>
          <div className="scroll-parallax absolute -start-6 bottom-0 z-1 [--parallax:-1rem] md:-start-20 lg:-start-24">
            <LinkCard label={s.link} base={s.linkBase} copy={s.copy} token={guestToken(shown)} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** العنوان مع الكلمة المهمة بلون ذهبي وخط تحتها بينرسم لما يبيّن */
function Marked({ text, mark }: { text: string; mark: string }) {
  const at = text.indexOf(mark);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className="relative inline-block">
        <span className="text-shine-gold">{mark}</span>
        <svg aria-hidden viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-[0.18em] h-[0.3em] w-full overflow-visible">
          <path
            d="M3 8.5C50 3 140 2.5 197 7"
            pathLength={1}
            strokeDasharray="1"
            className="fill-none stroke-orange transition-[stroke-dashoffset] delay-700 duration-900 ease-soft group-data-[reveal=hidden]:[stroke-dashoffset:1]"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </svg>
      </span>
      {text.slice(at + mark.length)}
    </>
  );
}

function Fact({ icon, title, body, at }: { icon: ReactNode; title: string; body: string; at: number }) {
  return (
    <li style={delay(at)} className="reveal-up flex items-start gap-3 sm:flex-col sm:gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold ring-1 ring-white/15">{icon}</span>
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-white">{title}</span>
        <span className="text-xs leading-relaxed text-white/70 md:text-[13px]">{body}</span>
      </span>
    </li>
  );
}

/** الرابط الخاص للاسم (زخرفة: الرمز محسوب من الاسم بالمتصفح، الحقيقي بيجي من لوحة التحكم) */
function LinkCard({ label, base, copy, token }: { label: string; base: string; copy: string; token: string }) {
  return (
    <div style={delay(700)} className="reveal-pop flex w-max flex-col gap-2 rounded-2xl bg-white p-2.5 shadow-on-plum ring-1 ring-black/5">
      <span className="flex items-center gap-2 px-1">
        <span className="flex size-6 items-center justify-center rounded-full bg-tint text-plum">
          <LinkIcon className="size-3.5" />
        </span>
        <span className="text-[11px] font-semibold text-ink-3">{label}</span>
      </span>
      <span className="flex items-center gap-2 rounded-xl bg-tint-2 py-1 ps-2.5 pe-1 ring-1 ring-line">
        <span dir="ltr" lang="en" className="overflow-hidden text-[10px] font-medium whitespace-nowrap text-ink-2 md:text-[11px]">
          {base}
          <span key={token} className="inline-block animate-token-in font-bold text-plum">
            {token}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-shine px-2 py-1 text-[10px] font-semibold text-white">
          <CopyIcon className="size-3" />
          {copy}
        </span>
      </span>
    </div>
  );
}

/** غلاف الدعوة متل ما بيشوفه الضيف (Cover بصفحة الضيف)، مصغّر جوّا جوال. الأحجام بـ cqw */
function PhoneCover({ lang, name, typing, flash }: { lang: Lang; name: string; typing: boolean; flash: number }) {
  const s = SITE[lang].named;
  const ui = UI[lang];
  return (
    <div className={cn('relative h-fit rounded-t-[2.6rem] bg-ink px-2.5 pt-2.5 shadow-device-plum ring-1 ring-white/10', PHONE_W)}>
      <div className="@container relative aspect-[9/17] overflow-hidden rounded-t-[2.1rem] bg-hero text-center">
        {/* شريط الحالة */}
        <span className="absolute inset-x-0 top-[3.5cqw] mx-auto h-[7cqw] w-[30%] rounded-full bg-ink" />
        <span className="absolute start-[7cqw] top-[4.2cqw] font-display text-[3.8cqw] font-semibold text-white/85">9:41</span>
        <span className="absolute end-[6cqw] top-[12cqw] rounded-full border border-white/30 bg-white/15 px-[3cqw] py-[1cqw] text-[3.4cqw] font-semibold text-white">
          {ui.skip}
        </span>

        {/* الإطار الذهبي */}
        <span className="absolute inset-x-[4.5cqw] top-[22cqw] bottom-0 rounded-t-[9cqw] border border-b-0 border-gold/60" />

        {/* النص الفوقاني */}
        <div className="absolute inset-x-0 top-0 flex h-1/2 flex-col items-center justify-end gap-[1.6cqw] px-[11cqw] pb-[19cqw]">
          <span className="mb-[3cqw] font-verse text-[5cqw] leading-[1.8] text-gold">{s.phone.verse}</span>
          <span className="text-[4cqw] text-white/75">{ui.to}</span>
          <span className="relative max-w-full overflow-hidden">
            <span
              key={flash}
              className={cn(
                'line-clamp-2 animate-name-in font-display text-[7.4cqw] leading-snug font-bold break-words',
                name ? 'text-white' : 'text-white/45',
              )}
            >
              {name || (!typing && s.fallback)}
              {typing && <span className="ms-[0.6cqw] inline-block h-[0.95em] w-[0.7cqw] animate-caret bg-orange align-middle" />}
            </span>
            {flash > 0 && (
              <span
                key={`sheen-${flash}`}
                className="pointer-events-none absolute inset-y-0 start-0 w-2/3 animate-name-sheen bg-linear-to-r from-transparent via-gold-light/35 to-transparent"
              />
            )}
          </span>
        </div>

        {/* الختم: بينبض كل ما يتبدّل الاسم */}
        <span className="absolute inset-x-0 top-1/2 mx-auto size-[26cqw] -translate-y-1/2">
          <span
            key={flash}
            className="absolute inset-0 rounded-full border-2 border-gold opacity-0 motion-safe:animate-seal-pulse motion-safe:[animation-iteration-count:2]"
          />
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-seal shadow-lg ring-[0.8cqw] ring-gold">
            <StarIcon className="size-[42%] fill-gold" />
          </span>
        </span>

        {/* النص التحتاني */}
        <div className="absolute inset-x-0 top-1/2 flex flex-col items-center gap-[1.4cqw] px-[11cqw] pt-[19cqw]">
          <span className="text-[4cqw] text-gold">{ui.occasion.wedding}</span>
          <span className="font-display text-[6.2cqw] font-semibold text-white">{s.phone.couple}</span>
          <span className="mt-[7cqw] flex flex-col items-center gap-[1.5cqw] text-[3.8cqw] font-semibold text-white/75">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-[6cqw]">
              <path d="M9 11V5a2 2 0 0 1 4 0v6M13 10a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v4a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.4L4.5 15a1.7 1.7 0 0 1 2.9-1.8L9 15" />
            </svg>
            {ui.tap}
          </span>
        </div>
      </div>
    </div>
  );
}
