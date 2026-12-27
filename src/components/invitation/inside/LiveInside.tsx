'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { emblemDay } from '@/lib/emblem';
import { eventDateParts, formatEventDate, formatEventTime, monthGrid, pad2 } from '@/lib/format';
import { t, UI } from '@/lib/i18n';
import type { Invitation, Lang, LiveKey } from '@/lib/types';
import { useRemaining } from '../Countdown';
import { Emblem } from '../emblem/Emblem';
import type { InsideProps } from '../InvitationBody';
import { isDark, LIVE, liveVars, UNIT_VAR } from '../live/config';
import { Decor } from '../live/Decor';
import { LiveNames } from '../live/LiveNames';
import { LiveScene } from '../live/LiveScene';
import { Mark, octagram } from '../live/marks';
import { DayPiece, hasDayPiece } from './LiveDay';
import { CalendarButton, MadeWith, MapLink, Program, programOf, Reveal } from './parts';

/** حافة كرت المخمل: غرز فلاحية ذهبية */
const STITCHES = (() => {
  let d = '';
  for (let y = 0; y < 5; y++)
    for (let x = 0; x < 16; x++) {
      const dx = Math.abs((x % 8) - 4);
      const dy = Math.abs(y - 2);
      if (dx + dy === 2 || dx + dy === 0 || (dx === 4 && dy === 0)) d += `M${(x * 3.4 + 0.5).toFixed(1)} ${(y * 3.4 + 0.5).toFixed(1)}l2.4 2.4m0-2.4l-2.4 2.4`;
    }
  return d;
})();

function StitchedEdge() {
  return (
    <svg aria-hidden className="absolute inset-x-4 top-0 h-4.25 w-[calc(100%-2rem)]">
      <defs>
        <pattern id="live-stitches" x="50%" width="54.4" height="17" patternUnits="userSpaceOnUse">
          <path d={STITCHES} stroke="var(--lv-gold)" strokeWidth="1" strokeLinecap="round" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#live-stitches)" />
    </svg>
  );
}

/** شكل الكرت وخانات العدّاد والبرنامج لكل مشهد. اللي مش مذكور بياخد الشكل العادي */
const FRAMES: Partial<Record<LiveKey, { card?: string; unit?: string; rows?: boolean }>> = {
  marble: { card: 'rounded-3xl outline outline-offset-[-8px] outline-(--lv-gold)' },
  crystal: { card: 'rounded-2xl border-t-[3px] border-t-(--lv-gold)', unit: 'live-gem aspect-[.9] justify-center' },
  silk: { card: 'rounded-[2.75rem] pt-10 pb-10', unit: 'aspect-square justify-center rounded-full bg-(--lv-box) ring-1 ring-(--lv-line)', rows: true },
  mashrabiya: { card: 'live-cut', unit: 'live-octagon aspect-square justify-center bg-(--dock-on) text-(--dock-ink)', rows: true },
  envelope: { card: 'live-inlay rounded-sm pt-10 pb-10', unit: 'justify-center border-s border-(--lv-line) py-2 first:border-s-0', rows: true },
  lanterns: { card: 'rounded-t-[1.75rem] rounded-b-[5.5rem] pb-12' },
  rosewater: { card: 'rounded-ss-[3.5rem] rounded-se-2xl rounded-ee-[3.5rem] rounded-es-2xl', unit: 'aspect-square justify-center rounded-full bg-(--lv-box) ring-1 ring-(--lv-line)' },
  peacock: { card: 'rounded-t-[5.5rem] rounded-b-3xl pt-12', unit: 'live-gem aspect-[.9] justify-center', rows: true },
  dome: { card: 'rounded-2xl outline outline-offset-[-8px] outline-(--lv-gold)', unit: 'live-octagon aspect-square justify-center bg-(--dock-on) text-(--dock-ink)' },
  arches: { card: 'rounded-t-[10rem] rounded-b-lg pt-20', unit: 'justify-center rounded-t-full rounded-b-md bg-(--lv-box) pt-8 pb-3 ring-1 ring-(--lv-line)', rows: true },
  jouri: { card: 'rounded-[2.25rem]', unit: 'aspect-square justify-center rounded-full bg-(--lv-box) ring-1 ring-(--lv-line)' },
};

function Card({ art, id, arched, animate, children }: { art: LiveKey; id?: string; arched?: boolean; animate: boolean; children: ReactNode }) {
  return (
    <Reveal
      id={id}
      animate={animate}
      className={cn(
        'flex scroll-mt-16 flex-col items-center gap-2.5 border border-(--lv-line) bg-(--lv-card) px-5 py-8 shadow-card md:px-8',
        art === 'court' && arched ? 'rounded-t-[9.5rem] rounded-b-3xl pt-16' : (FRAMES[art]?.card ?? 'rounded-3xl'),
      )}
    >
      {art === 'velvet' && <StitchedEdge />}
      {children}
    </Reveal>
  );
}

const WEEK: Record<Lang, { start: number; days: string[] }> = {
  ar: { start: 6, days: ['سبت', 'أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع'] },
  en: { start: 0, days: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] },
};

/** يوم المناسبة، ولكل مشهد طريقته */
function DayArt({ art, inv, lang, day }: { art: LiveKey; inv: Invitation; lang: Lang; day: string }) {
  if (hasDayPiece(art)) return <DayPiece art={art} day={day} />;
  const big = <span className={cn('font-display text-9xl leading-none font-bold', isDark(inv.shade) ? 'live-gild' : 'live-inked')}>{day}</span>;

  if (art === 'velvet') {
    const month = monthGrid(inv.eventAt, inv.timeZone);
    if (!month) return big;
    const week = WEEK[lang];
    return (
      <div aria-hidden className="grid w-full max-w-sm grid-cols-7 gap-0.5 font-display text-[13px]">
        {week.days.map((name) => (
          <span key={name} className="grid aspect-square place-items-center text-[11px] font-semibold text-(--lv-accent)">
            {name}
          </span>
        ))}
        {Array.from({ length: (month.first - week.start + 7) % 7 }, (_, i) => (
          <span key={`blank${i}`} />
        ))}
        {Array.from({ length: month.days }, (_, i) =>
          i + 1 === month.day ? (
            <span key={i} className="relative grid aspect-square place-items-center text-[15px] font-bold text-(--lv-seal-out)">
              <svg viewBox="-20 -20 40 40" className="absolute -inset-2 size-[calc(100%+1rem)]">
                <path d={octagram(18)} fill="var(--lv-gold)" />
                <path d={octagram(15.5)} fill="none" stroke="var(--lv-seal-out)" strokeWidth=".7" />
              </svg>
              <span className="relative">{i + 1}</span>
            </span>
          ) : (
            <span key={i} className="grid aspect-square place-items-center">
              {i + 1}
            </span>
          ),
        )}
      </div>
    );
  }
  if (art === 'candles')
    return (
      <>
        {big}
        <span aria-hidden className="mt-1 flex max-w-72 flex-wrap justify-center gap-x-2 gap-y-1">
          {Array.from({ length: Number(day) || 0 }, (_, i) => (
            <Mark key={i} art="candles" className="w-7" />
          ))}
        </span>
      </>
    );
  if (art === 'court')
    return (
      <span className="relative grid size-52 place-items-center">
        <svg aria-hidden viewBox="-100 -100 200 200" className="absolute inset-0">
          <path d={octagram(98)} fill="var(--lv-gold)" />
          <path d={octagram(91)} fill={inv.shade.btnBg} />
          <path d={octagram(80)} fill="none" stroke="var(--lv-light)" strokeWidth="1.5" />
        </svg>
        <span className="relative font-messiri text-7xl leading-none font-bold" style={{ color: inv.shade.btnFg }}>
          {day}
        </span>
      </span>
    );
  if (art === 'sea') return <span className="live-sun grid size-49 place-items-center rounded-full font-display text-7xl leading-none font-bold">{day}</span>;
  return big;
}

/** شريط التنقّل: القسم اللي الضيف واقف عنده بيتلوّن */
function Dock({ items, label }: { items: { id: string; label: string }[]; label: string }) {
  const [current, setCurrent] = useState('');
  const ids = items.map((item) => item.id).join(' ');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) setCurrent(entry.target.id);
          else setCurrent((id) => (id === entry.target.id ? '' : id));
        }),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    ids.split(' ').forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [ids]);

  return (
    <nav aria-label={label} className="live-dock fixed inset-x-0 bottom-4 z-20 mx-auto flex w-max max-w-full gap-0.5 rounded-full border border-(--lv-line) bg-(--lv-solid) p-1.5 shadow-card">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-current={current === item.id || undefined}
          onClick={() => document.getElementById(item.id)?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
          className="min-h-11 rounded-full px-4 text-sm font-semibold transition-colors aria-[current]:bg-(--dock-on) aria-[current]:text-(--dock-ink)"
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}

/**
 * المشاهد الحيّة من جوّا: المشهد ثابت ورا الدعوة كلها، والأقسام كروت بتمر فوقه.
 * closed: الغلاف لسا مسكّر، فالمشهد والورد باينين والباقي مخفي وبدون تمرير.
 */
export function LiveInside({ inv, lang, animate, closed = false, skipped = false, onAddToCalendar, art }: InsideProps & { art: LiveKey }) {
  const ui = UI[lang];
  const s = inv.shade;
  const live = LIVE[art];
  const date = eventDateParts(inv.eventAt, inv.timeZone, lang);
  const left = useRemaining(inv.eventAt);
  const countdown = inv.showCountdown && inv.status !== 'memory' && !left?.done;
  const program = programOf(inv);
  const heading = cn('text-2xl leading-relaxed font-bold text-balance', live.font);
  const names: [string, string] = [t(inv.bride, lang), t(inv.groom, lang)];
  const frame = FRAMES[art];
  const vars = { ...liveVars(s), '--dock-on': s.btnBg, '--dock-ink': s.btnFg } as CSSProperties;

  return (
    <div className={cn('relative isolate text-center', closed ? 'h-dvh overflow-hidden' : 'min-h-dvh')} style={{ ...vars, background: s.bg, color: s.main }}>
      <div className="fixed inset-x-0 top-0 -z-10 h-lvh">
        <LiveScene art={art} shade={s} open={!closed} instant={!animate || skipped} />
      </div>

      <header className="@container-size relative h-lvh">
        <div className={cn('absolute inset-0', UNIT_VAR)}>
          <Decor art={art} shade={s} />
          <div
            inert={closed}
            className={cn('absolute inset-x-0 flex flex-col items-center gap-1 px-6', animate && 'live-names', isDark(s) && 'live-shadow', closed && 'opacity-0')}
            style={{ top: live.namesTop }}
          >
            {inv.intro && (
              <p className="font-semibold text-balance" style={{ color: s.accent }}>
                {t(inv.intro, lang)}
              </p>
            )}
            <LiveNames as="h1" art={art} shade={s} names={names} lang={lang} />
            {date && <p className="mt-1">{formatEventDate(inv.eventAt, inv.timeZone, lang)}</p>}
          </div>
        </div>
      </header>

      <div inert={closed} className="relative mx-auto flex max-w-lg flex-col gap-4.5 px-4.5 pt-5 pb-28">
        <Card art={art} arched animate={animate}>
          {inv.opening && inv.opening.ar !== inv.intro?.ar && <p className="font-verse text-2xl leading-loose text-balance">{t(inv.opening, lang)}</p>}
          {inv.families && (
            <p className="font-semibold text-balance" style={{ color: s.accent }}>
              {t(inv.families, lang)}
            </p>
          )}
          <p className="text-balance" style={{ color: s.muted }}>
            {ui.occasionLine[inv.occasion]}
          </p>
        </Card>

        {date && (
          <Card art={art} id="live-date" arched animate={animate}>
            <h2 className={heading}>{date.weekday}</h2>
            <DayArt art={art} inv={inv} lang={lang} day={date.day} />
            <p className={heading}>
              {art === 'velvet' && <span className="sr-only">{date.day} </span>}
              {date.month} {date.year}
            </p>
            <p className="font-semibold" style={{ color: s.accent }}>
              {formatEventTime(inv.eventAt, inv.timeZone, lang)}
            </p>
            <span className="mt-2">
              <CalendarButton inv={inv} lang={lang} onClick={onAddToCalendar} />
            </span>
          </Card>
        )}

        {countdown && (
          <Card art={art} animate={animate}>
            <h2 className={heading}>{ui.until}</h2>
            <div role="timer" aria-live="off" className="grid w-full max-w-xs grid-cols-3 gap-2">
              {[
                [left ? String(left.days) : '–', ui.days],
                [left ? pad2(left.hours) : '–', ui.hours],
                [left ? pad2(left.minutes) : '–', ui.minutes],
              ].map(([value, label]) => (
                <span key={label} className={cn('flex flex-col text-xs', frame?.unit ?? 'rounded-2xl bg-(--lv-box) pt-3 pb-2')}>
                  <b className="font-display text-2xl tabular-nums">{value}</b>
                  {label}
                </span>
              ))}
            </div>
          </Card>
        )}

        {program.length > 0 && (
          <Card art={art} id="live-program" animate={animate}>
            <h2 className={heading}>{ui.program}</h2>
            <Program items={program} lang={lang} accent={s.accent} mark={<Mark art={art} className="w-8" />} rows={frame?.rows} />
          </Card>
        )}

        <Card art={art} id="live-place" arched animate={animate}>
          <h2 className={heading}>{t(inv.venue, lang)}</h2>
          {t(inv.address, lang) && (
            <p className="text-balance" style={{ color: s.muted }}>
              {t(inv.address, lang)}
            </p>
          )}
          <MapLink inv={inv} lang={lang} />
        </Card>

        {inv.note && (
          <Card art={art} animate={animate}>
            <h2 className="font-semibold" style={{ color: s.accent }}>
              {ui.note}
            </h2>
            <p className="text-balance">{t(inv.note, lang)}</p>
          </Card>
        )}

        <Card art={art} animate={animate}>
          <Emblem bride={inv.bride.ar} groom={inv.groom.ar} day={emblemDay(inv.eventAt, inv.timeZone)} still className="w-28" />
          {inv.closing && <p className={heading}>{t(inv.closing, lang)}</p>}
          <MadeWith inv={inv} lang={lang} />
        </Card>
      </div>

      {!closed && (
        <Dock
          label={ui.sections}
          items={[...(date ? [{ id: 'live-date', label: ui.sectionDate }] : []), ...(program.length ? [{ id: 'live-program', label: ui.sectionProgram }] : []), { id: 'live-place', label: ui.sectionPlace }]}
        />
      )}
    </div>
  );
}
