import type { ReactNode } from 'react';
import { Emblem, EmblemPattern, emblemVars } from '@/components/invitation/emblem/Emblem';
import { emblemDay } from '@/lib/emblem';
import { coverPosterOf, isLive } from '@/components/invitation/live/config';
import { isScene, Scene } from '@/components/invitation/scenes/Scene';
import { Doily, petalsOf, veilVars } from '@/components/invitation/veil/Veil';
import { findTemplate } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import type { InvitationCard, LiveKey } from '@/lib/types';

const STAR = 'M12 1c1 6 4 9 10 11-6 1.2-9 4.3-10 11-1.2-6.4-4.3-9.6-10-11 6-1.2 9-5 10-11z';

/** أجمل جزء من صورة الغلاف (2:3) لما تنقص بالعرض: 0 أعلى الصورة، 100 أسفلها */
const FOCUS: Record<LiveKey, number> = {
  velvet: 4,
  candles: 82,
  court: 6,
  marble: 30,
  sea: 72,
  crystal: 0,
  silk: 85,
  mashrabiya: 20,
  envelope: 62,
  lanterns: 22,
  rosewater: 40,
  peacock: 88,
  dome: 36,
  arches: 48,
  jouri: 92,
};

/**
 * مصغّرة الدعوة (زخرفة): غلاف القالب نفسه بالدرجة المختارة. الألوان داتا من القالب، عشان هيك inline.
 * grid: غلاف عريض، والأسماء تحته بالكرت · row: مستطيل صغير 56×80.
 */
export function CardThumb({ card, layout }: { card: InvitationCard; layout: 'grid' | 'row' }) {
  const { shade } = card;

  if (layout === 'row') {
    // غلاف مصغّر: إطار بلون الدرجة ونجمة، عشان الدرجات الفاتحة ما تختفي على الأبيض
    return (
      <span aria-hidden className="relative grid h-20 w-14 flex-none place-items-center rounded-[10px] border border-line-strong shadow-card-sm" style={{ background: shade.bg }}>
        <span className="absolute inset-1 rounded-[7px] border opacity-70" style={{ borderColor: shade.accent }} />
        <svg viewBox="0 0 24 24" className="size-4" style={{ fill: shade.accent }}>
          <path d={STAR} />
        </svg>
      </span>
    );
  }

  return (
    <div aria-hidden className="relative isolate aspect-[4/3] overflow-hidden rounded-2xl" style={{ background: shade.bg, color: shade.main }}>
      <div className="absolute inset-0 motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-soft motion-safe:group-hover:scale-[1.04]">
        <CoverArt card={card} />
      </div>
      {/* حد داخلي فوق الرسمة، عشان الأغلفة البيضا ما تذوب بالكرت */}
      <span className="absolute inset-0 rounded-[inherit] ring-1 ring-ink/8 ring-inset" />
    </div>
  );
}

function CoverArt({ card }: { card: InvitationCard }) {
  const { shade } = card;
  const { art } = findTemplate(card.templateId);
  const bride = card.bride.ar;
  const groom = card.groom.ar;

  if (isLive(art)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={coverPosterOf(shade)}
        alt=""
        width={640}
        height={960}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="size-full object-cover"
        style={{ objectPosition: `50% ${FOCUS[art]}%` }}
      />
    );
  }

  if (art === 'emblem') {
    const day = emblemDay(card.eventAt, card.timeZone);
    return (
      <div className="emblem-door grid size-full place-items-center" style={emblemVars(shade)}>
        <EmblemPattern bride={bride} groom={groom} day={day} />
        <Emblem bride={bride} groom={groom} day={day} still className="h-[70%]" />
      </div>
    );
  }

  if (art === 'veil') {
    return (
      <div className="veil-satin grid size-full place-items-center" style={veilVars(shade)}>
        <Doily petals={petalsOf(bride, groom)} className="h-[84%]" />
      </div>
    );
  }

  if (isScene(art)) {
    return (
      <>
        <Scene art={art} shade={shade} motion="hover" only="top" />
        <Monogram card={card} className="pt-[22%]" />
      </>
    );
  }

  return (
    <>
      <span className="absolute inset-0 bg-radial-[at_50%_0%] from-white/16 to-transparent to-70%" />
      <Frame accent={shade.accent}>
        <Monogram card={card} />
      </Frame>
    </>
  );
}

/** إطار مزدوج للقوالب اللي ما إلها صورة مشهد */
function Frame({ accent, children }: { accent: string; children: ReactNode }) {
  return (
    <>
      <span className="absolute inset-3 rounded-xl border opacity-35" style={{ borderColor: accent }} />
      <span className="absolute inset-4.5 rounded-lg border opacity-20" style={{ borderColor: accent }} />
      {children}
    </>
  );
}

/** أول حرف من كل اسم وبينهم نجمة. بدون أسماء: النجمة لحالها */
function Monogram({ card, className }: { card: InvitationCard; className?: string }) {
  const { accent } = card.shade;
  const initial = (name: string) => [...name.trim()][0];
  return (
    <span className={cn('absolute inset-0 flex items-center justify-center gap-4 font-display text-5xl leading-none font-semibold', className)}>
      {card.named && <span className="min-w-12 text-end">{initial(card.bride.ar)}</span>}
      <svg viewBox="0 0 24 24" className={card.named ? 'size-4' : 'size-9'} style={{ fill: accent }}>
        <path d={STAR} />
      </svg>
      {card.named && <span className="min-w-12 text-start">{initial(card.groom.ar)}</span>}
    </span>
  );
}
