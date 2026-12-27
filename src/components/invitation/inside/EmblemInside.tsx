'use client';

import type { ReactNode } from 'react';
import { emblemDay } from '@/lib/emblem';
import { eventDateParts, formatEventTime, pad2 } from '@/lib/format';
import { t, UI } from '@/lib/i18n';
import { useRemaining } from '../Countdown';
import { Emblem, EmblemPattern, emblemVars, type EmblemPart } from '../emblem/Emblem';
import type { InsideProps } from '../InvitationBody';
import { CalendarButton, Couple, MadeWith, MapLink, Program, programOf, Reveal } from './parts';

const TICKS = 60;

/** قرص من أقراص العد: 60 علامة، والمضوّي منها بقدر الوقت الباقي */
function Dial({ value, label, share }: { value: string; label: string; share: number }) {
  return (
    <span className="relative flex aspect-square flex-col items-center justify-center">
      <svg aria-hidden viewBox="-50 -50 100 100" className="absolute inset-0 size-full">
        <circle r="40" fill="none" stroke="var(--em-gold)" strokeWidth=".5" opacity=".5" />
        {Array.from({ length: TICKS }, (_, i) => (
          <path key={i} d="M0 -48V-43.5" stroke="var(--em-gold)" strokeWidth="1.3" strokeLinecap="round" opacity={i < share * TICKS ? 1 : 0.22} transform={`rotate(${i * (360 / TICKS)})`} />
        ))}
      </svg>
      <b className="font-display text-2xl leading-tight md:text-4xl">{value}</b>
      <span className="text-xs md:text-sm">{label}</span>
    </span>
  );
}

const Title = ({ children }: { children: ReactNode }) => <h2 className="font-script text-3xl leading-snug font-bold text-balance md:text-5xl">{children}</h2>;

/** نقش العمر من جوّا: قاعة القصر ورا البوابة. الختم بيتفكّك لقصته، وحبّاته بتحمل تاريخ اليوم */
export function EmblemInside({ inv, lang, animate, delay = 0, onAddToCalendar }: InsideProps) {
  const ui = UI[lang];
  const s = inv.shade;
  const seal = { bride: inv.bride.ar, groom: inv.groom.ar, day: emblemDay(inv.eventAt, inv.timeZone) };
  const date = eventDateParts(inv.eventAt, inv.timeZone, lang);
  const left = useRemaining(inv.eventAt);
  const program = programOf(inv);
  const countdown = inv.showCountdown && inv.status !== 'memory' && !left?.done;
  const story: [EmblemPart, string][] = [
    ['circles', ui.emblemCircles(t(inv.bride, lang))],
    ['star', ui.emblemStar(t(inv.groom, lang))],
    ['ring', ui.emblemRing],
  ];

  return (
    <div className="relative min-h-dvh overflow-hidden" style={{ ...emblemVars(s), background: s.bg, color: s.main }}>
      <EmblemPattern {...seal} />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-20 px-5 pt-20 pb-14 text-center md:gap-28 md:pt-24">
        <Reveal animate={animate} delay={delay + 0.2} className="flex flex-col items-center gap-3">
          <Emblem {...seal} className="mb-6 w-68 md:w-84" />
          {inv.intro && <p style={{ color: s.muted }}>{t(inv.intro, lang)}</p>}
          {inv.families && (
            <p className="font-semibold" style={{ color: s.accent }}>
              {t(inv.families, lang)}
            </p>
          )}
          <Couple inv={inv} lang={lang} />
          <p className="mt-2 md:text-lg" style={{ color: s.muted }}>
            {ui.occasionLine[inv.occasion]}
          </p>
        </Reveal>

        {date && (
          <Reveal animate={animate} className="flex w-full flex-col items-center gap-5">
            <div className="grid w-full max-w-2xl grid-cols-[1fr_auto_1fr] items-center gap-3 md:gap-6">
              <span className="border-y py-3 text-[15px] font-semibold md:text-xl" style={{ borderColor: s.accent }}>
                {date.weekday}
              </span>
              {/* الحلقة نفسها اللي بالختم: حبّة لكل يوم لحد يوم المناسبة */}
              <span className="relative flex size-42 items-center justify-center md:size-60">
                <Emblem {...seal} mode="pour" only="ring" className="emblem-turn absolute! inset-0" />
                <b className="relative font-display text-6xl md:text-8xl">{date.day}</b>
              </span>
              <span className="border-y py-3 text-[15px] font-semibold text-balance md:text-xl" style={{ borderColor: s.accent }}>
                {formatEventTime(inv.eventAt, inv.timeZone, lang)}
              </span>
            </div>
            <span className="font-script text-4xl font-bold md:text-5xl">
              {date.month} {date.year}
            </span>
            <CalendarButton inv={inv} lang={lang} onClick={onAddToCalendar} />
          </Reveal>
        )}

        <Reveal animate={animate} className="flex w-full flex-col items-center gap-9">
          <Title>{ui.emblemStory}</Title>
          <ol className="grid w-full max-w-3xl grid-cols-3 gap-3 md:gap-10">
            {story.map(([part, label]) => (
              <li key={part} className="flex flex-col items-center gap-3">
                <Emblem {...seal} mode="pour" only={part} className="w-full max-w-52" />
                <span className="text-sm leading-relaxed text-balance md:text-lg">{label}</span>
              </li>
            ))}
          </ol>
        </Reveal>

        {countdown && (
          <Reveal animate={animate} className="flex w-full flex-col items-center gap-7">
            <Title>{ui.until}</Title>
            <div role="timer" aria-live="off" className="grid w-full max-w-xl grid-cols-3 gap-3 md:gap-8">
              <Dial value={left ? String(left.days) : '–'} label={ui.days} share={left ? Math.min(1, left.days / 365) : 0} />
              <Dial value={left ? pad2(left.hours) : '–'} label={ui.hours} share={left ? left.hours / 24 : 0} />
              <Dial value={left ? pad2(left.minutes) : '–'} label={ui.minutes} share={left ? left.minutes / 60 : 0} />
            </div>
          </Reveal>
        )}

        {program.length > 0 && (
          <Reveal animate={animate} className="flex w-full flex-col items-center gap-5">
            <Title>{ui.program}</Title>
            <Program items={program} lang={lang} accent={s.accent} mark={<span aria-hidden className="block size-3.5 rounded-full border-2 border-(--em-light) bg-(--em-gold)" />} />
          </Reveal>
        )}

        <Reveal animate={animate} className="w-full max-w-md">
          {/* محراب بنفس قوس البوابة */}
          <div className="emblem-door relative flex flex-col items-center gap-3 overflow-hidden rounded-t-[14rem] rounded-b-3xl px-9 pt-16 pb-14 shadow-card">
            <span aria-hidden className="absolute inset-2.5 rounded-t-[13.5rem] rounded-b-2xl border border-(--em-gold) opacity-70" />
            <span aria-hidden className="absolute inset-4.5 rounded-t-[13rem] rounded-b-xl border border-(--em-gold) opacity-30" />
            <Emblem {...seal} still className="mb-3 w-28" />
            <Title>{t(inv.venue, lang)}</Title>
            {t(inv.address, lang) && <p style={{ color: s.muted }}>{t(inv.address, lang)}</p>}
            <span className="relative mt-4">
              <MapLink inv={inv} lang={lang} />
            </span>
          </div>
        </Reveal>

        {inv.note && (
          <Reveal animate={animate} className="flex max-w-md flex-col gap-1.5 border-y border-(--em-gold) px-6 py-5">
            <b className="text-sm" style={{ color: s.accent }}>
              {ui.note}
            </b>
            <p className="text-lg text-balance">{t(inv.note, lang)}</p>
          </Reveal>
        )}

        <Reveal animate={animate} className="flex flex-col items-center gap-10">
          {inv.closing && <Title>{t(inv.closing, lang)}</Title>}
          <MadeWith inv={inv} lang={lang} />
        </Reveal>
      </div>
    </div>
  );
}
