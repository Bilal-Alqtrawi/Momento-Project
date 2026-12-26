'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { eventDateParts, formatEventTime, pad2 } from '@/lib/format';
import { t, UI } from '@/lib/i18n';
import { useRemaining } from '../Countdown';
import type { InsideProps } from '../InvitationBody';
import { Doily, Hem, petalsOf, VEIL_UNIT, veilVars } from '../veil/Veil';
import { CalendarButton, MadeWith, MapLink, Program, programOf, Reveal } from './parts';

/** قطعة قماش فاتحة وحافتها دانتيل، والأقسام اللي بينهم على الساتان */
const Cloth = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={cn('relative z-10 flex flex-col items-center bg-(--vl-cloth) px-7 pt-12 pb-6 drop-shadow-lg md:pt-16 md:pb-10', className)}>
    {children}
    <Hem />
  </div>
);
const SATIN = 'flex flex-col items-center gap-2.5 px-7 pt-[calc(var(--v)*16.4+2.5rem)] pb-12 md:pb-16';
const TITLE = 'font-gulzar text-3xl leading-[2] text-balance md:text-4xl md:leading-[2]';

/** الطرحة من جوّا: طبقات قماش ودانتيل، ووردة الاسمين حوالين يوم المناسبة */
export function VeilInside({ inv, lang, animate, delay = 0, onAddToCalendar }: InsideProps) {
  const ui = UI[lang];
  const s = inv.shade;
  const date = eventDateParts(inv.eventAt, inv.timeZone, lang);
  const left = useRemaining(inv.eventAt);
  const countdown = inv.showCountdown && inv.status !== 'memory' && !left?.done;
  const program = programOf(inv);
  const names = [t(inv.bride, lang), t(inv.groom, lang)];
  const longest = Math.max(...names.map((name) => name.length)) * (lang === 'en' ? 1.25 : 1);
  const dayPetals = petalsOf(inv.bride.ar, inv.groom.ar);

  return (
    <div className="@container text-center" style={{ ...veilVars(s), color: s.main }}>
      <div className={cn('veil-satin min-h-dvh overflow-hidden', VEIL_UNIT)}>
        <Cloth className="pt-20 md:pt-24">
          <Reveal animate={animate} delay={delay} className="flex flex-col items-center gap-1.5">
            {inv.intro && <p style={{ color: s.muted }}>{t(inv.intro, lang)}</p>}
            {inv.families && (
              <p className="font-semibold text-balance" style={{ color: s.accent }}>
                {t(inv.families, lang)}
              </p>
            )}
            <h1 className="flex max-w-full flex-col items-center font-gulzar leading-[1.75] wrap-anywhere md:flex-row md:gap-8" style={{ fontSize: `calc(var(--v) * ${(15 * Math.min(1, 6.2 / longest)).toFixed(2)})` }}>
              <span>{names[0]}</span>
              <span className="text-[.5em] leading-snug" style={{ color: s.accent }}>
                {lang === 'ar' ? 'و' : '&'}
              </span>
              <span>{names[1]}</span>
            </h1>
            <p style={{ color: s.muted }}>{ui.occasionLine[inv.occasion]}</p>
          </Reveal>
        </Cloth>

        {date && (
          <Reveal animate={animate} className={SATIN}>
            <h2 className={TITLE}>{date.weekday}</h2>
            <div className="relative grid aspect-square w-[calc(var(--v)*74)] place-items-center">
              <Doily petals={dayPetals} hollow className="emblem-turn absolute inset-0" />
              <span className="relative font-display text-[calc(var(--v)*14.5)] leading-none font-semibold">{date.day}</span>
            </div>
            <p className={TITLE}>
              {date.month} {date.year}
            </p>
            <p className="font-semibold" style={{ color: s.accent }}>
              {formatEventTime(inv.eventAt, inv.timeZone, lang)}
            </p>
            <span className="mt-2">
              <CalendarButton inv={inv} lang={lang} onClick={onAddToCalendar} />
            </span>
          </Reveal>
        )}

        {(countdown || program.length > 0) && (
          <Cloth>
            {countdown && (
              <Reveal animate={animate} className="flex w-full max-w-md flex-col items-center gap-2">
                <h2 className={TITLE}>{ui.until}</h2>
                <div role="timer" aria-live="off" className="grid w-full grid-cols-3 gap-2">
                  {[
                    [left ? String(left.days) : '–', ui.days],
                    [left ? pad2(left.hours) : '–', ui.hours],
                    [left ? pad2(left.minutes) : '–', ui.minutes],
                  ].map(([value, label]) => (
                    <span key={label} className="relative flex aspect-square flex-col items-center justify-center text-xs">
                      <svg aria-hidden viewBox="-60 -60 120 120" className="absolute inset-0">
                        <circle r="42" fill="none" stroke="var(--vl-bg)" strokeWidth="1.6" />
                        <path d={RING} fill="var(--vl-bg)" fillOpacity=".35" stroke="var(--vl-bg)" strokeWidth="1.4" />
                      </svg>
                      <b className="relative font-display text-xl leading-tight tabular-nums md:text-2xl">{value}</b>
                      <span className="relative">{label}</span>
                    </span>
                  ))}
                </div>
              </Reveal>
            )}
            {program.length > 0 && (
              <Reveal animate={animate} className="mt-6 flex w-full max-w-md flex-col items-center">
                <h2 className={TITLE}>{ui.program}</h2>
                <Program items={program} lang={lang} accent={s.accent} mark={<span aria-hidden className="block size-3 rounded-full border-2 border-(--vl-bg) bg-(--vl-cloth)" />} />
              </Reveal>
            )}
          </Cloth>
        )}

        <Reveal animate={animate} className={cn(SATIN, !countdown && !program.length && 'pt-6')}>
          <h2 className={TITLE}>{t(inv.venue, lang)}</h2>
          {t(inv.address, lang) && (
            <p className="text-balance" style={{ color: s.muted }}>
              {t(inv.address, lang)}
            </p>
          )}
          <MapLink inv={inv} lang={lang} />
          {inv.note && (
            <div className="mt-6 max-w-sm rounded-2xl bg-(--vl-cloth) px-6 py-4">
              <b className="text-sm" style={{ color: s.accent }}>
                {ui.note}
              </b>
              <p className="text-balance">{t(inv.note, lang)}</p>
            </div>
          )}
        </Reveal>

        <Cloth>
          <Reveal animate={animate} className="flex flex-col items-center gap-4">
            {inv.closing && <p className={TITLE}>{t(inv.closing, lang)}</p>}
            <MadeWith inv={inv} lang={lang} />
          </Reveal>
        </Cloth>
        <div className="h-32" />
      </div>
    </div>
  );
}

/** إطار مربعات العد التنازلي */
const RING = Array.from({ length: 16 }, (_, i) => {
  const at = (r: number, step: number) => {
    const a = (step * 22.5 * Math.PI) / 180;
    return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
  };
  return `M${at(47, i)}Q${at(60, i + 0.5)} ${at(47, i + 1)}`;
}).join('');
