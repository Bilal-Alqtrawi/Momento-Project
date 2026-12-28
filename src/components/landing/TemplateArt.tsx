import type { CSSProperties } from 'react';
import { TEMPLATES, templateShades } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { UI } from '@/lib/i18n';
import { SAMPLE_DAY, sampleNames } from '@/lib/samples';
import { Doors } from '@/components/invitation/emblem/Doors';
import { Emblem, emblemVars } from '@/components/invitation/emblem/Emblem';
import { coverPosterOf, isLive, LIVE, liveVars, UNIT_VAR } from '@/components/invitation/live/config';
import { LiveSeal } from '@/components/invitation/live/LiveSeal';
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

/** زيدوا الرقم بعد كل npm run cards، عشان المتصفحات ما تضل على الصور المحفوظة */
export const CARDS_VERSION = 4;

/** أول لقطة من الدعوة التجريبية بشاشة جوال (npm run cards)، لنافذة المعاينة */
export const previewOf = (slug: string) => `/templates/previews/${slug}.webp?v=${CARDS_VERSION}`;

const FRAME = 'relative flex size-full flex-col items-center justify-center overflow-hidden text-center transition-[background] duration-500 [background:var(--art-bg)]';
const MAIN = 'text-(--art-main) transition-colors duration-500';
const ACCENT = 'text-(--art-accent) transition-colors duration-500';
const MUTED = 'text-(--art-muted) transition-colors duration-500';

/** الدرجة الافتراضية لكل رسمة = أول درجة بقالبها */
function defaultShade(art: ArtKey): Shade {
  return templateShades(TEMPLATES.find((tpl) => tpl.art === art)?.slug ?? '')[0];
}

/**
 * المعاينة بنسبة 2:3، بتعبّي عرض الأب.
 * بدون shade: صورة جاهزة من public/templates/cards (npm run cards)، لأن رسم 18 ختم حيّ بيبطّئ الأجهزة الضعيفة.
 * pill=false: بدون زر الفتح المرسوم (مع shade بس)، لكروت لوحة التحكم.
 * مع shade: رسم حيّ بألوان الدرجة، ومع names وday بيصير غلاف دعوة العميل نفسها.
 */
export function TemplateArt({ art, shade, names = sampleNames(art), day = SAMPLE_DAY, pill = true, className }: { art: ArtKey; shade?: Shade; names?: [string, string]; day?: number; pill?: boolean; className?: string }) {
  const slug = TEMPLATES.find((tpl) => tpl.art === art)?.slug;
  const s = shade ?? defaultShade(art);
  if (!shade && slug) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        aria-hidden
        alt=""
        src={`/templates/cards/${slug}.webp?v=${CARDS_VERSION}`}
        srcSet={`/templates/cards/${slug}-sm.webp?v=${CARDS_VERSION} 480w, /templates/cards/${slug}.webp?v=${CARDS_VERSION} 704w`}
        sizes="(min-width: 640px) 22rem, 90vw"
        width={704}
        height={1056}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={cn('block aspect-[2/3] w-full object-cover', className)}
        style={{ background: s.bg }}
      />
    );
  }
  const vars = { '--art-bg': s.bg, '--art-main': s.main, '--art-accent': s.accent, '--art-muted': s.muted } as CSSProperties;
  return (
    <div aria-hidden dir="rtl" style={vars} className={cn('@container aspect-[2/3] w-full', className)}>
      {art === 'emblem' ? (
        <EmblemArt pill={pill} shade={s} names={names} day={day} />
      ) : art === 'veil' ? (
        <VeilArt pill={pill} shade={s} names={names} />
      ) : isLive(art) ? (
        <LiveArt pill={pill} art={art} shade={s} names={names} day={day} />
      ) : isScene(art) ? (
        <SceneArt pill={pill} art={art} shade={s} names={names} />
      ) : (
        <BlankArt names={names} />
      )}
    </div>
  );
}

interface ArtProps {
  pill?: boolean;
  shade: Shade;
  names: [string, string];
}

function EmblemArt({ pill, shade, names: [bride, groom], day }: ArtProps & { day: number }) {
  return (
    <div className={cn(FRAME, 'gap-[3cqw]')} style={emblemVars(shade)}>
      <Doors bride={bride} groom={groom} day={day} />
      <Emblem bride={bride} groom={groom} day={day} still className="w-[70cqw]" />
      <span className={cn('relative max-w-[84cqw] font-script text-[11cqw] leading-[1.3] font-bold wrap-anywhere', MAIN)}>
        {bride} <span className={cn('text-[7.5cqw]', ACCENT)}>و</span> {groom}
      </span>
      {pill && <TapPill shade={shade} className="relative mt-[6cqw]" />}
    </div>
  );
}

/**
 * المشاهد الحيّة: الغلاف المسكّر زي ما بيشوفه الضيف، الختم وتحته زر الفتح.
 * صورة ثابتة، والمشهد الحي بنافذة المعاينة (DemoFrame).
 * الصندوق الجوّاني بنسبة شاشة الجوال، والكرت بيعرض الجزء الفوقاني منه.
 */
function LiveArt({ pill, art, shade, names: [bride, groom], day }: ArtProps & { art: LiveKey; day: number }) {
  return (
    <div className="relative size-full overflow-hidden text-center" style={{ ...liveVars(shade), background: shade.bg }}>
      <div className="@container-size absolute inset-x-0 top-0 aspect-[56/100]">
        <div className={cn('absolute inset-0', UNIT_VAR)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={coverPosterOf(shade)} alt="" width={640} height={960} loading="lazy" decoding="async" className="absolute inset-x-0 top-0 w-full" />
          <div className="absolute inset-x-0 flex flex-col items-center gap-[calc(var(--u)*0.045)]" style={{ top: LIVE[art].sealTop }}>
            <LiveSeal art={art} engraved={{ bride, groom, day }} names={[bride, groom]} and="و" />
            {pill && <TapPill shade={shade} />}
          </div>
        </div>
      </div>
    </div>
  );
}

/** زر الفتح زي ما بيطلع على الغلاف الحقيقي */
function TapPill({ shade, label = UI.ar.tap, className }: { shade: Shade; label?: string; className?: string }) {
  return (
    <span className={cn('rounded-full px-[6cqw] py-[2.6cqw] text-[4.2cqw] leading-tight font-bold whitespace-nowrap shadow-on-plum-sm', className)} style={{ background: shade.btnBg, color: shade.btnFg }}>
      {label}
    </span>
  );
}

function VeilArt({ pill, shade, names: [bride, groom] }: ArtProps) {
  return (
    <div className={cn(FRAME, 'veil-satin', VEIL_UNIT)} style={veilVars(shade)}>
      <span className={cn('mt-[calc(var(--v)*8)] flex flex-col font-gulzar text-[calc(var(--v)*13)] leading-[1.7]', MAIN)}>
        <span>{bride}</span>
        <span className={cn('text-[.5em] leading-snug', ACCENT)}>و</span>
        <span>{groom}</span>
      </span>
      <Veil petals={petalsOf(bride, groom)} still />
      {pill && <TapPill shade={shade} label={UI.ar.tapVeil} className="absolute bottom-[6cqw]" />}
    </div>
  );
}

/** قوالب المشاهد: نفس مشهد الغلاف الحقيقي مع أسماء تجريبية */
function SceneArt({ pill, art, shade, names }: ArtProps & { art: SceneKey }) {
  return (
    <div className={cn(FRAME, 'gap-[1.6cqw] pt-[2cqw] pb-[9cqw]')}>
      <Scene art={art} shade={shade} motion="hover" />
      <span className={cn('relative text-[3.8cqw]', MUTED)}>أهلاً وسهلاً بكم في فرحنا</span>
      <span className={cn('relative font-script text-[12.5cqw] leading-[1.35] font-bold', MAIN)}>
        {names[0]} <span className={cn('text-[8cqw]', ACCENT)}>و</span> {names[1]}
      </span>
      <span className={cn('relative text-[3.8cqw] font-semibold', ACCENT)}>الجمعة · 14.05</span>
      {pill && <TapPill shade={shade} className="relative mt-[5cqw]" />}
    </div>
  );
}

/** التصميم الحر (بدون قالب): الأسماء على لون الدرجة */
function BlankArt({ names }: { names: [string, string] }) {
  return (
    <div className={cn(FRAME, 'gap-[3cqw]')}>
      <span className="absolute inset-[5cqw] rounded-[6cqw] border border-(--art-accent) opacity-40" />
      <StarIcon className="size-[14cqw] fill-(--art-accent)" />
      <span className={cn('max-w-[80cqw] font-display text-[12cqw] leading-tight font-bold wrap-anywhere', MAIN)}>
        {names[0]} <span className={ACCENT}>و</span> {names[1]}
      </span>
    </div>
  );
}
