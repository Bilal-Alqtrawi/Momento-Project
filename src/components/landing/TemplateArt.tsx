import type { CSSProperties } from 'react';
import { TEMPLATES, templateShades } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { Doors } from '@/components/invitation/emblem/Doors';
import { Emblem, emblemVars } from '@/components/invitation/emblem/Emblem';
import { isLive, LIVE, liveVars, posterOf, UNIT_VAR } from '@/components/invitation/live/config';
import { Decor } from '@/components/invitation/live/Decor';
import { LiveNames } from '@/components/invitation/live/LiveNames';
import { LiveScene } from '@/components/invitation/live/LiveScene';
import { isScene, Scene } from '@/components/invitation/scenes/Scene';
import { petalsOf, Veil, VEIL_UNIT, veilVars } from '@/components/invitation/veil/Veil';
import type { LiveKey, SceneKey, Shade, TemplateSummary } from '@/lib/types';
import { StarIcon } from './icons';

/*
  رسومات معاينة القوالب بالكروت (زخرفة، aria-hidden).
  كل الأحجام جوّا الرسمة بوحدة cqw (نسبة من عرض الكرت)، فالرسمة بتتحجّم كلها مع بعض.
  الألوان من درجة القالب (Shade) عن طريق متغيرات CSS، فاختيار درجة تانية بيلوّن الرسمة فوراً:
  --art-bg الخلفية، --art-main الأسماء، --art-accent الزخرفة، --art-muted النص الصغير.
  TODO(backend): لما تصير القوالب بصور غلاف حقيقية من الخادم، الرسمات بتتبدّل بـ <Image>.
*/

type ArtKey = TemplateSummary['art'];

/** سطر ثانوي: بيختفي على الكروت الصغيرة (الجوال) */
const MINOR = '@max-[15rem]:hidden';

const FRAME = 'relative flex size-full flex-col items-center justify-center overflow-hidden text-center transition-[background] duration-500 [background:var(--art-bg)]';
const MAIN = 'text-(--art-main) transition-colors duration-500';
const ACCENT = 'text-(--art-accent) transition-colors duration-500';
const MUTED = 'text-(--art-muted) transition-colors duration-500';

/** الدرجة الافتراضية لكل رسمة = أول درجة بقالبها */
function defaultShade(art: ArtKey): Shade {
  return templateShades(TEMPLATES.find((tpl) => tpl.art === art)?.slug ?? 'royal')[0];
}

/** المعاينة بنسبة 4:5، بتعبّي عرض الأب */
export function TemplateArt({ art, shade, live = false, names, className }: { art: ArtKey; shade?: Shade; /** المشهد بيتحرك دايماً، مش بس مع المؤشر */ live?: boolean; /** لنقش العمر: الأسماء اللي بيتولّد منها الختم */ names?: EmblemNames; className?: string }) {
  const s = shade ?? defaultShade(art);
  const vars = { '--art-bg': s.bg, '--art-main': s.main, '--art-accent': s.accent, '--art-muted': s.muted } as CSSProperties;
  return (
    <div aria-hidden dir="rtl" style={vars} className={cn('@container aspect-[4/5] w-full', className)}>
      {art === 'emblem' ? (
        <EmblemArt shade={s} names={names} />
      ) : art === 'veil' ? (
        <VeilArt shade={s} live={live} />
      ) : isLive(art) ? (
        <LiveArt art={art} shade={s} live={live} />
      ) : isScene(art) ? (
        <SceneArt art={art} shade={s} live={live} />
      ) : (
        <DrawnArt art={art} />
      )}
    </div>
  );
}

type EmblemNames = { bride: string; groom: string };

function EmblemArt({ shade, names }: { shade: Shade; names?: EmblemNames }) {
  const bride = names?.bride.trim() || 'سارة';
  const groom = names?.groom.trim() || 'محمد';
  return (
    <div className={cn(FRAME, 'justify-end gap-[1cqw] pb-[11cqw]')} style={emblemVars(shade)}>
      <Doors bride={bride} groom={groom} day={14} />
      <Emblem bride={bride} groom={groom} day={14} className="w-[70cqw]" />
      <span className={cn('relative max-w-[84cqw] font-script text-[11cqw] leading-[1.3] font-bold wrap-anywhere', MAIN)}>
        {bride} <span className={cn('text-[7.5cqw]', ACCENT)}>و</span> {groom}
      </span>
    </div>
  );
}

const LIVE_NAMES: Record<LiveKey, [string, string]> = {
  velvet: ['سارة', 'محمد'],
  candles: ['ليان', 'يزن'],
  court: ['جود', 'كرم'],
  marble: ['رند', 'عمر'],
  sea: ['ميس', 'آدم'],
};

/** المشاهد الحيّة: صورة ثابتة بالمعرض، والمشهد نفسه بيتحرك بنافذة المعاينة (live) */
function LiveArt({ art, shade, live }: { art: LiveKey; shade: Shade; live: boolean }) {
  return (
    <div className="@container-size relative size-full overflow-hidden text-center" style={{ ...liveVars(shade), background: shade.bg }}>
      <div className={cn('absolute inset-0', UNIT_VAR)}>
        {live ? (
          <>
            <LiveScene art={art} shade={shade} open />
            <Decor art={art} shade={shade} />
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={posterOf(shade)} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
        )}
        <div className="absolute inset-x-0" style={{ top: LIVE[art].namesTop }}>
          <LiveNames art={art} shade={shade} names={LIVE_NAMES[art]} />
        </div>
      </div>
    </div>
  );
}

function VeilArt({ shade, live }: { shade: Shade; live: boolean }) {
  return (
    <div className={cn(FRAME, 'veil-satin', VEIL_UNIT)} style={veilVars(shade)}>
      <span className={cn('mt-[calc(var(--v)*26)] flex flex-col font-gulzar text-[calc(var(--v)*13)] leading-[1.7]', MAIN)}>
        <span>تالا</span>
        <span className={cn('text-[.5em] leading-snug', ACCENT)}>و</span>
        <span>سليم</span>
      </span>
      <Veil petals={petalsOf('تالا', 'سليم')} still={!live} />
    </div>
  );
}

type DrawnKey = Exclude<ArtKey, SceneKey | LiveKey | 'emblem' | 'veil'>;

function DrawnArt({ art }: { art: DrawnKey }) {
  const Art = ARTS[art];
  return <Art />;
}

const SAMPLES: Record<SceneKey, { line: string; names: [string, string]; date: string }> = {
  tatreez: { line: 'أهلاً وسهلاً بكم في فرحنا', names: ['زينة', 'آدم'], date: 'الجمعة · 14.05' },
};

/** قوالب المشاهد: نفس مشهد الغلاف الحقيقي مع أسماء تجريبية */
function SceneArt({ art, shade, live }: { art: SceneKey; shade: Shade; live: boolean }) {
  const { line, names, date } = SAMPLES[art];
  return (
    <div className={cn(FRAME, 'gap-[1.6cqw] pt-[2cqw] pb-[9cqw]')}>
      <Scene art={art} shade={shade} motion={live ? 'always' : 'hover'} />
      <span className={cn('relative text-[3.8cqw]', MUTED)}>{line}</span>
      <span className={cn('relative font-script text-[12.5cqw] leading-[1.35] font-bold', MAIN)}>
        {names[0]} <span className={cn('text-[8cqw]', ACCENT)}>و</span> {names[1]}
      </span>
      <span className={cn('relative text-[3.8cqw] font-semibold', ACCENT)}>{date}</span>
    </div>
  );
}

const ARTS: Record<DrawnKey, () => React.JSX.Element> = {
  royal: () => (
    <div className={cn(FRAME, 'gap-[2.4cqw] px-[10cqw]')}>
      <span className="absolute inset-[3.9cqw] rounded-[2.8cqw] border border-(--art-accent) opacity-75" />
      <span className="absolute inset-[5.6cqw] rounded-[2.2cqw] border border-(--art-accent) opacity-35" />
      <svg viewBox="0 0 200 60" className="relative h-[11cqw] w-[38cqw]">
        <path d="M10 50 Q100 -20 190 50" className="fill-none stroke-(--art-accent)" strokeWidth={1.2} />
        <path d="M100 8 l4 8 -4 8 -4 -8z" className="fill-(--art-accent)" />
        <circle cx="40" cy="38" r="2" className="fill-(--art-accent)" />
        <circle cx="160" cy="38" r="2" className="fill-(--art-accent)" />
      </svg>
      <span className={cn('relative text-[3.4cqw]', MUTED, MINOR)}>بسم الله الرحمن الرحيم</span>
      <span className={cn('relative text-[3.4cqw]', ACCENT)}>يتشرّف آل الخطيب وآل النجار بدعوتكم</span>
      <span className={cn('relative mt-[2cqw] font-display text-[10cqw] leading-tight font-bold', MAIN)}>سارة</span>
      <span className={cn('relative font-display text-[5.6cqw] leading-none', ACCENT)}>&amp;</span>
      <span className={cn('relative font-display text-[10cqw] leading-tight font-bold', MAIN)}>محمد</span>
      <span className={cn('relative mt-[3cqw] flex items-center gap-[2.8cqw] text-[3.4cqw]', MUTED)}>
        الجمعة
        <span className="h-[6cqw] w-px bg-(--art-accent)" />
        <span className={cn('font-display text-[5cqw]', MAIN)}>14.05</span>
        <span className="h-[6cqw] w-px bg-(--art-accent)" />8 مساءً
      </span>
      <span className={cn('relative text-[3.4cqw]', MUTED, MINOR)}>قاعة الياسمين</span>
    </div>
  ),

  pure: () => (
    <div className={cn(FRAME, 'gap-[3.6cqw] px-[10cqw]')}>
      <svg viewBox="0 0 300 380" preserveAspectRatio="none" className="absolute inset-[7cqw] h-[calc(100%-14cqw)] w-[calc(100%-14cqw)]">
        <path d="M20 380 V140 A130 130 0 0 1 280 140 V380" className="fill-none stroke-(--art-accent)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      </svg>
      <span lang="en" className={cn('relative text-[3.1cqw] tracking-[1.1cqw]', MAIN)}>
        SAVE THE DATE
      </span>
      <span className={cn('relative font-display text-[9.5cqw] leading-snug font-semibold', MAIN)}>
        رنا <span className={ACCENT}>·</span> كريم
      </span>
      <span className="relative h-px w-[8cqw] bg-(--art-main)" />
      <span className={cn('relative flex items-center gap-[3.3cqw] text-[3.4cqw]', MUTED)}>
        السبت <span className={cn('font-display text-[6.4cqw]', MAIN)}>21</span> حزيران
      </span>
      <span className={cn('relative text-[3.4cqw]', MUTED, MINOR)}>رام الله · 7 مساءً</span>
    </div>
  ),

  night: () => (
    <div className={cn(FRAME, 'gap-[3.2cqw] px-[10cqw]')}>
      <svg viewBox="0 0 300 375" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <g className="fill-(--art-accent)">
          <circle cx="40" cy="50" r="1.5" />
          <circle cx="250" cy="70" r="2" />
          <circle cx="270" cy="160" r="1.5" />
          <circle cx="30" cy="300" r="1.5" />
          <circle cx="120" cy="355" r="1.5" />
          <path d="M150 40c1.2 7 4.6 10.4 11.6 11.6-7 1.2-10.4 4.6-11.6 11.6-1.2-7-4.6-10.4-11.6-11.6 7-1.2 10.4-4.6 11.6-11.6z" />
        </g>
        <g className="fill-(--art-main) opacity-70">
          <circle cx="210" cy="30" r="1" />
          <circle cx="80" cy="110" r="1" />
          <circle cx="260" cy="330" r="1" />
        </g>
      </svg>
      <span className={cn('relative mt-[6cqw] text-[3.8cqw]', ACCENT)}>ليلة العمر</span>
      <span className={cn('relative font-display text-[10.5cqw] leading-snug font-bold', MAIN)}>
        ليلى
        <br />
        ويوسف
      </span>
      <span className="relative h-px w-[17cqw] bg-linear-to-r from-transparent via-(--art-accent) to-transparent" />
      <span className={cn('relative text-[3.6cqw]', MUTED)}>الجمعة 4 تموز · 9 مساءً</span>
      <span className={cn('relative text-[3.4cqw]', MUTED, MINOR)}>حدائق القصر، عمّان</span>
    </div>
  ),

  rose: () => (
    <div className={cn(FRAME, 'gap-[3.2cqw] px-[10cqw]')}>
      <Flower petals={5} className="absolute -start-[3cqw] -top-[3cqw] size-[38cqw]" />
      <Flower petals={4} className="absolute -end-[5cqw] -bottom-[5cqw] size-[32cqw]" />
      <span className={cn('relative text-[3.6cqw]', MUTED, MINOR)}>بكل حب ندعوكم لحفل زفاف</span>
      <span className={cn('relative font-display text-[10cqw] leading-snug font-bold', MAIN)}>هبة &amp; عمر</span>
      <span className={cn('relative text-[3.6cqw]', MUTED)}>الأحد 12 تشرين الأول</span>
      <span className={cn("relative mt-[1.6cqw] rounded-full border border-(--art-main) px-[4.4cqw] py-[2.2cqw] text-[3.4cqw]", MAIN)}>
        قاعة الورود · 6 مساءً
      </span>
    </div>
  ),

  katb: () => (
    <div className={cn(FRAME, 'gap-[2.4cqw] px-[12cqw] pt-[12cqw]')}>
      <svg viewBox="0 0 300 375" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M30 355 V140 Q30 90 150 24 Q270 90 270 140 V355 Z" className="fill-none stroke-(--art-main)" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        <path d="M42 345 V144 Q42 100 150 38 Q258 100 258 144 V345 Z" className="fill-none stroke-(--art-accent)" strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
      </svg>
      <span className={cn('relative text-[3.4cqw]', MAIN)}>بسم الله الرحمن الرحيم</span>
      <span className={cn('relative text-[3.4cqw]', MUTED, MINOR)}>﴿ وجعل بينكم مودة ورحمة ﴾</span>
      <span className={cn('relative mt-[1.6cqw] text-[4.2cqw] font-semibold', ACCENT)}>عقد قران</span>
      <span className={cn('relative font-display text-[9cqw] leading-[1.3] font-bold', MAIN)}>
        نور
        <br />و<br />
        علي
      </span>
      <span className={cn('relative mt-[1.2cqw] text-[3.4cqw]', MUTED)}>الجمعة بعد صلاة العصر</span>
      <span className={cn('relative text-[3.4cqw]', MUTED, MINOR)}>مسجد النور، نابلس</span>
    </div>
  ),

  wax: () => (
    <div className={cn(FRAME, 'p-[9cqw]')}>
      <div className="relative h-[56cqw] w-full -rotate-3 rounded-[2.2cqw] bg-tint-2 shadow-2xl">
        <span className="absolute inset-x-0 top-0 h-[29cqw] rounded-t-[2.2cqw] bg-rose-flap [clip-path:polygon(0_0,100%_0,50%_100%)]" />
        <span className="absolute inset-x-0 top-[20cqw] mx-auto flex size-[16cqw] items-center justify-center rounded-full bg-seal shadow-lg">
          <StarIcon className="size-[6cqw] fill-(--art-accent)" />
        </span>
        <span className="absolute inset-x-0 bottom-[4cqw] font-display text-[4.8cqw] font-semibold text-plum-dark">دانة &amp; سامي</span>
      </div>
    </div>
  ),
};

function Flower({ petals, className }: { petals: number; className: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className}>
      <g className="fill-none stroke-(--art-main)" strokeWidth={1.2}>
        {Array.from({ length: petals }, (_, i) => (
          <ellipse key={i} cx="60" cy="40" rx="10" ry="22" transform={`rotate(${(360 / petals) * i} 60 60)`} />
        ))}
      </g>
      <circle cx="60" cy="60" r="6" className="fill-(--art-accent)" />
    </svg>
  );
}
