'use client';

import { useId, useMemo, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { eventDateParts, formatEventTime, pad2 } from '@/lib/format';
import { t, UI } from '@/lib/i18n';
import { useRemaining } from '../Countdown';
import type { InsideProps } from '../InvitationBody';
import { Scene, sceneVars } from '../scenes/Scene';
import { CELL, cypress, diamond, DIGIT_ROWS, digits, digitsWidth, star, threads, UNIT, zigzag, type Motif } from '../scenes/stitches';
import { Stitches, TatreezBackdrop } from '../scenes/Tatreez';
import { CalendarButton, Couple, MadeWith, MapLink, Program, programOf, Reveal } from './parts';

/** زخرفة مطرّزة بعدد غرز محدد */
function Stitched({ cols, rows, at, className }: { cols: number; rows: number; at: Motif; className?: string }) {
  const paths = useMemo(() => threads(cols, rows, at), [cols, rows, at]);
  return (
    <svg aria-hidden viewBox={`0 0 ${cols * CELL} ${rows * CELL}`} className={cn('h-auto', className)}>
      <Stitches paths={paths} />
    </svg>
  );
}

/* القبّة (صدر الثوب): إطار مطرّز، ويوم المناسبة بالنص بغرز مزدوجة، وسروتين على الجوانب */
const CHEST = { cols: 69, rows: 53 };
const chestFrame: Motif = (x, y) => {
  const right = CHEST.cols - 1 - x;
  const low = CHEST.rows - 1 - y;
  const corner = star(Math.min(x, right) - 9, Math.min(y, low) - 9);
  if (y < 3) return zigzag(x, y);
  if (low < 3) return zigzag(x, low);
  if (x < 3) return zigzag(y, x);
  if (right < 3) return zigzag(y, right);
  return corner;
};
const chestTrees: Motif = (x, y) => {
  const side = Math.min(x, CHEST.cols - 1 - x) - 9;
  const edge = Math.min(y, CHEST.rows - 1 - y) - 9;
  const middle = Math.abs(x - (CHEST.cols - 1) / 2);
  return cypress(side, y - 20) || diamond(middle, edge) || diamond(middle - 8, edge);
};

function DayPanel({ day }: { day: string }) {
  const at = useMemo<Motif>(() => {
    const number = digits(day);
    const x0 = Math.round((CHEST.cols - digitsWidth(day) * 2) / 2);
    const y0 = Math.round((CHEST.rows - DIGIT_ROWS * 2) / 2);
    return (x, y) => number(Math.floor((x - x0) / 2), Math.floor((y - y0) / 2)) || chestFrame(x, y) || chestTrees(x, y);
  }, [day]);
  return <Stitched {...CHEST} at={at} className="w-full max-w-md" />;
}

function StitchedNumber({ value, label }: { value: string; label: string }) {
  const at = useMemo(() => digits(value), [value]);
  const cols = digitsWidth(value);
  return (
    <span className="flex flex-col items-center gap-3">
      <span role="img" aria-label={value} className="flex">
        <Stitched cols={cols} rows={DIGIT_ROWS} at={at} className={cols > 12 ? 'w-20 md:w-36' : 'w-13 md:w-23'} />
      </span>
      <span className="text-sm">{label}</span>
    </span>
  );
}

/** فاصل: صف نجمات صغير بين الأقسام */
const DIVIDER = { cols: 61, rows: 5 };
const divider: Motif = (x, y) => diamond(((x + 3) % 12) - 9, y - 2) || (y === 2 && (x + 3) % 12 === 3 ? 2 : 0);
const Divider = () => <Stitched {...DIVIDER} at={divider} className="w-60" />;

/** معيّن صغير على خط البرنامج */
const bead: Motif = (x, y) => diamond(x - 3, y - 3);

/** باب البيت: قوس مطرّز فوق عنوان المكان */
const DOOR = { cols: 25, rows: 25 };
const door: Motif = (x, y) => {
  const dx = Math.abs(x - 12);
  const edge = (half: number, top: number) => {
    const reach = Math.min(half, Math.floor((y - top) * 1.2));
    return y >= top && (dx === reach || (y - top < half / 1.2 && dx <= reach && dx > Math.floor((y - top - 1) * 1.2)));
  };
  if (edge(12, 0)) return 2;
  if (edge(9, 4)) return 1;
  if (y < 13) return diamond(x - 12, y - 11);
  return cypress(x - 12, y - 10);
};

/** عروق الثوب: شريط مطرّز نازل على الجهتين، الوحدة 20 غرزة */
const VEIN_COLS = 11;
const vein: Motif = (x, y) => {
  if (x === 0 || x === VEIN_COLS - 1) return y % 2 ? 0 : 1;
  const dx = Math.abs(x - 5);
  const dy = Math.abs(y - UNIT / 2);
  if (dx + dy === 4) return 1;
  if (dx + dy === 2) return 2;
  if (dx + dy === 0) return 3;
  return diamond(dx, y > UNIT / 2 ? y - UNIT : y);
};
const VEIN = threads(VEIN_COLS, UNIT, vein);

function Vein({ side }: { side: 'start' | 'end' }) {
  const id = useId().replace(/[^\w-]/g, '');
  return (
    <svg aria-hidden className={cn('pointer-events-none absolute inset-y-0 h-full w-11', side === 'start' ? 'start-2 md:start-0' : 'end-2 md:end-0')}>
      <defs>
        <pattern id={id} y={2 * CELL} width={VEIN_COLS * CELL} height={UNIT * CELL} patternUnits="userSpaceOnUse">
          <Stitches paths={VEIN} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

const Line = ({ color, className, children }: { color: string; className?: string; children: ReactNode }) => (
  <p className={cn('text-balance', className)} style={{ color }}>
    {children}
  </p>
);

/** تطريز فلاحي من جوّا: الدعوة كلها قطعة قماش وحدة، والتاريخ والعد التنازلي مغروزين غرزة غرزة */
export function TatreezInside({ inv, lang, animate, delay = 0, onAddToCalendar }: InsideProps) {
  const ui = UI[lang];
  const s = inv.shade;
  const id = useId().replace(/[^\w-]/g, '');
  const date = eventDateParts(inv.eventAt, inv.timeZone, lang);
  const left = useRemaining(inv.eventAt);
  const program = programOf(inv);
  const countdown = inv.showCountdown && inv.status !== 'memory' && !left?.done;

  return (
    <div className="relative min-h-dvh overflow-hidden" style={{ ...sceneVars(s), background: s.bg, color: s.main }}>
      <div aria-hidden className="absolute inset-0">
        <TatreezBackdrop id={id} />
      </div>
      <Scene art="tatreez" shade={s} wide only="top" />

      <div className="relative mx-auto max-w-3xl pt-35 md:pt-42">
        <div className="relative flex flex-col items-center gap-16 px-15 pt-10 pb-16 text-center md:gap-20 md:px-20 md:pt-14">
          <Vein side="start" />
          <Vein side="end" />

          <Reveal animate={animate} delay={delay + 0.2} className="flex flex-col items-center gap-3">
            {inv.intro && <Line color={s.muted}>{t(inv.intro, lang)}</Line>}
            {inv.families && (
              <Line color={s.accent} className="font-semibold">
                {t(inv.families, lang)}
              </Line>
            )}
            <Couple inv={inv} lang={lang} />
            <Line color={s.muted} className="mt-2 md:text-lg">
              {ui.occasionLine[inv.occasion]}
            </Line>
          </Reveal>

          {date && (
            <Reveal animate={animate} className="flex w-full flex-col items-center gap-3">
              <span className="font-script text-4xl font-bold md:text-5xl">{date.weekday}</span>
              <span role="img" aria-label={date.day} className="flex w-full justify-center">
                <DayPanel day={date.day} />
              </span>
              <span className="font-display text-xl font-bold md:text-2xl">
                {date.month} {date.year}
              </span>
              <Line color={s.accent} className="font-semibold">
                {formatEventTime(inv.eventAt, inv.timeZone, lang)}
              </Line>
              <span className="mt-3">
                <CalendarButton inv={inv} lang={lang} onClick={onAddToCalendar} />
              </span>
            </Reveal>
          )}

          {countdown && (
            <Reveal animate={animate} className="flex flex-col items-center gap-7">
              <Divider />
              <h2 className="font-script text-3xl font-bold md:text-4xl">{ui.until}</h2>
              <div role="timer" aria-live="off" className="flex items-end justify-center gap-4 md:gap-12">
                <StitchedNumber value={left ? String(left.days) : '–'} label={ui.days} />
                <StitchedNumber value={left ? pad2(left.hours) : '–'} label={ui.hours} />
                <StitchedNumber value={left ? pad2(left.minutes) : '–'} label={ui.minutes} />
              </div>
              <Divider />
            </Reveal>
          )}

          {program.length > 0 && (
            <Reveal animate={animate} className="flex w-full flex-col items-center gap-4">
              <h2 className="font-script text-3xl font-bold md:text-4xl">{ui.program}</h2>
              <Program items={program} lang={lang} accent={s.accent} mark={<Stitched cols={7} rows={7} at={bead} className="w-7" />} />
              <Divider />
            </Reveal>
          )}

          <Reveal animate={animate} className="flex flex-col items-center gap-3">
            <Stitched {...DOOR} at={door} className="mb-2 w-32 md:w-36" />
            <h2 className="font-script text-4xl leading-snug font-bold text-balance md:text-5xl">{t(inv.venue, lang)}</h2>
            {t(inv.address, lang) && <Line color={s.muted}>{t(inv.address, lang)}</Line>}
            <span className="mt-3">
              <MapLink inv={inv} lang={lang} />
            </span>
          </Reveal>

          {inv.note && (
            <Reveal animate={animate} className="w-full max-w-sm">
              {/* رقعة مخيّطة على القماش */}
              <div className="-rotate-1 rounded-md p-1.5 shadow-card" style={{ background: s.btnBg, color: s.btnFg }}>
                <div className="flex flex-col gap-1 rounded-sm border-2 border-dashed border-current/60 px-5 py-4">
                  <b className="text-sm">{ui.note}</b>
                  <p className="text-balance">{t(inv.note, lang)}</p>
                </div>
              </div>
            </Reveal>
          )}

          <Reveal animate={animate} className="flex flex-col items-center gap-8">
            {inv.closing && <p className="font-script text-4xl leading-snug font-bold text-balance md:text-5xl">{t(inv.closing, lang)}</p>}
            <MadeWith inv={inv} lang={lang} />
          </Reveal>
        </div>
      </div>

      <div className="relative h-47 md:h-56">
        <Scene art="tatreez" shade={s} wide only="bottom" />
      </div>
    </div>
  );
}
