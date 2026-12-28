'use client';
import { memo, useState, useEffect, type PointerEvent } from 'react';
import { fonts, labels, type Layer, type Face } from '@/lib/studio';
import type { Invitation, Lang } from '@/lib/types';
import { findTemplate } from '@/lib/catalog';
import { emblemDay } from '@/lib/emblem';
import { Emblem, EmblemPattern, emblemVars } from '@/components/invitation/emblem/Emblem';
import { isLive, posterOf } from '@/components/invitation/live/config';
import { Scene, sceneOf } from '@/components/invitation/scenes/Scene';
import { petalsOf, Veil, VEIL_UNIT, veilVars } from '@/components/invitation/veil/Veil';
import { t, UI } from '@/lib/i18n';
import { formatEventTime, formatShortDate, remainingUntil } from '@/lib/format';
const unit = (n: number) => n / 3.6 + 'cqw';
function Timer({ iso, lang }: { iso: string; lang: Lang }) {
  const [now, set] = useState(0);
  useEffect(() => {
    set(Date.now());
    const i = setInterval(() => set(Date.now()), 30000);
    return () => clearInterval(i);
  }, []);
  const left = now && iso ? remainingUntil(iso, now) : null;
  if (left?.done) return null;
  const ui = UI[lang];
  return (
    <div className="flex justify-center gap-[2cqw]">
      {[ui.days, ui.hours, ui.minutes].map((u, i) => (
        <div key={u} className="min-w-[16cqw] rounded-[3cqw] border px-[2cqw] py-[1cqw]">
          {left ? [left.days, left.hours, left.minutes][i] : '–'}
          <small className="block text-[3cqw]">{u}</small>
        </div>
      ))}
    </div>
  );
}
type Props = {
  inv: Invitation;
  face: Face;
  lang: Lang;
  guest: string | null;
  selected?: string;
  drag?: (e: PointerEvent<HTMLDivElement>, l: Layer) => void;
};
export function Artboard({ inv, face, lang, guest, selected, drag }: Props) {
  const d = inv.design!,
    s = inv.shade,
    cover = face === 'cover' ? inv.cover : null;
  const rows = d.layers.filter((l) => l.face === face && !l.hidden);
  // المشهد بيطلع إذا المنظّم ما بدّل الخلفية، وجوّا الدعوة خفيف عشان النصوص
  const scene = d.blank || d.background || cover ? null : sceneOf(inv.templateId);
  const emblem =
    !d.blank && !d.background && !cover && findTemplate(inv.templateId).art === 'emblem'
      ? { bride: inv.bride.ar, groom: inv.groom.ar, day: emblemDay(inv.eventAt, inv.timeZone) }
      : null;
  const { art } = findTemplate(inv.templateId);
  const plain = !d.blank && !d.background && !cover;
  const ink = d.ink ?? (cover ? '#ffffff' : s.main);
  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="relative isolate aspect-[360/680] w-full overflow-hidden [container-type:inline-size]"
      style={{ background: d.background ?? s.bg, color: ink }}
    >
      {emblem && (
        <span aria-hidden className="pointer-events-none absolute inset-0" style={emblemVars(s)}>
          <EmblemPattern {...emblem} />
          <Emblem {...emblem} still className={face === 'inside' ? 'mx-auto mt-[45cqw] w-[90cqw] opacity-15' : 'mx-auto mt-[36cqw] w-[96cqw] opacity-35'} />
        </span>
      )}
      {plain && isLive(art) && <img alt="" src={posterOf(s)} draggable={false} className={'pointer-events-none absolute inset-0 size-full object-cover' + (face === 'inside' ? ' opacity-35' : '')} />}
      {plain && art === 'veil' && (
        <span aria-hidden className={'veil-satin pointer-events-none absolute inset-0 overflow-hidden ' + VEIL_UNIT} style={veilVars(s)}>
          {face === 'cover' && <Veil petals={petalsOf(inv.bride.ar, inv.groom.ar)} still />}
        </span>
      )}
      {scene && <Scene art={scene} shade={s} motion={drag ? 'hover' : 'always'} className={face === 'inside' ? 'opacity-20' : undefined} />}
      {cover && (
        <>
          <img
            alt=""
            src={cover.src}
            draggable={false}
            className="absolute inset-0 size-full object-cover"
            style={{
              objectPosition: cover.focusX + '% ' + cover.focusY + '%',
              transformOrigin: cover.focusX + '% ' + cover.focusY + '%',
              transform: 'scale(' + cover.zoom / 100 + ')',
            }}
          />
          <div className="absolute inset-0 bg-black" style={{ opacity: cover.overlay / 100 }} />
        </>
      )}
      {d.frame &&
        [4, 5.5].map((v) => (
          <span
            key={v}
            className="pointer-events-none absolute rounded-[5cqw] border opacity-60"
            style={{ inset: v + 'cqw', borderColor: s.accent }}
          />
        ))}
      {drag && !rows.length && !cover && (
        <p className="absolute inset-0 grid place-items-center text-[4cqw]">
          {face === 'cover' ? 'ارفع صورة الغلاف من أداة الصور' : 'أضف نصًا أو صورة من أداة العناصر'}
        </p>
      )}
      {!drag && face === 'cover' && !cover && !rows.length && (
        <div className="absolute inset-0 grid place-content-center gap-[6cqw] text-center">
          <strong className="font-display text-[9cqw]">
            {t(inv.bride, lang)} &amp; {t(inv.groom, lang)}
          </strong>
          <span className="text-[5cqw]">{guest || UI[lang].publicGuest}</span>
        </div>
      )}
      {rows.map((l) => (
        <CanvasLayer
          key={l.id}
          l={l}
          drag={drag}
          selected={selected === l.id}
          lang={lang}
          ink={ink}
          s={s}
          font={fonts[['bride', 'groom', 'heading'].includes(l.kind) ? d.head : d.body]}
          guest={l.kind === 'guest' ? guest : null}
          eventAt={l.kind === 'date' || l.kind === 'countdown' ? inv.eventAt : ''}
          timeZone={inv.timeZone}
          url={l.kind === 'map' ? inv.mapUrl : l.url}
          value={isBound(l.kind) ? t(inv[l.kind], lang) : ''}
        />
      ))}
      {drag && (
        <>
          <span hidden data-guide className="pointer-events-none absolute top-0 h-full w-px bg-pink-500" />
          <span hidden data-guide className="pointer-events-none absolute left-0 h-px w-full bg-pink-500" />
        </>
      )}
    </div>
  );
}
export function stageBackground(inv: Invitation) {
  return inv.cover
    ? 'linear-gradient(#140f168c,#140f168c),center / cover no-repeat url("' + inv.cover.src + '")'
    : (inv.design?.background ?? inv.shade.bg);
}
export function DesignedInvite({ inv, lang, guest, open }: { inv: Invitation; lang: Lang; guest: string | null; open: () => void }) {
  const [inside, set] = useState(false);
  const style = inv.design!.opening;
  const [opening, animate] = useState(false);
  const halves = style === 'split' ? [0, 1] : [0];
  return (
    <div className="grid min-h-dvh place-items-center" style={{ background: stageBackground(inv) }}>
      <div className="relative w-[min(100vw,52.94dvh)] overflow-hidden shadow-2xl md:w-[42.35dvh] md:rounded-3xl">
        <div inert={!inside}>
          <Artboard inv={inv} face="inside" lang={lang} guest={guest} />
        </div>
        {!inside && (
          <div
            role="button"
            tabIndex={0}
            aria-label={UI[lang].tap}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.currentTarget.click();
              }
            }}
            onClick={() => {
              if (opening) return;
              open();
              if (style === 'instant' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) set(true);
              else animate(true);
            }}
            className="absolute inset-0 cursor-pointer"
          >
            {halves.map((i) => (
              <div
                key={i}
                inert
                onTransitionEnd={(e) => {
                  if (e.target === e.currentTarget) set(true);
                }}
                className="absolute inset-0 pointer-events-none transition-[transform,opacity] duration-700"
                style={{
                  clipPath: style === 'split' ? (i ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)') : undefined,
                  transform: opening && style === 'split' ? 'translateX(' + (i ? 50 : -50) + '%)' : 'none',
                  opacity: opening ? 0 : 1,
                }}
              >
                <Artboard inv={inv} face="cover" lang={lang} guest={guest} />
              </div>
            ))}
            <span
              hidden={opening}
              className="absolute bottom-[4%] left-1/2 animate-bob -translate-x-1/2 rounded-full bg-black/50 px-4 py-2 text-xs whitespace-nowrap text-white"
            >
              {UI[lang].tap}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

type Bound = 'bride' | 'groom' | 'families' | 'opening' | 'closing' | 'venue' | 'address';
function isBound(k: Layer['kind']): k is Bound {
  return ['bride', 'groom', 'families', 'opening', 'closing', 'venue', 'address'].includes(k);
}
const CanvasLayer = memo(function CanvasLayer({
  l,
  drag,
  selected,
  lang,
  ink,
  s,
  font,
  guest,
  eventAt,
  timeZone,
  url,
  value,
}: {
  l: Layer;
  drag: Props['drag'];
  selected: boolean;
  lang: Lang;
  ink: string;
  s: Invitation['shade'];
  font: string;
  guest: string | null;
  eventAt: string;
  timeZone: string;
  url?: string;
  value: string;
}) {
  function content(l: Layer) {
    const k = l.kind;
    switch (k) {
      case 'guest':
        return guest || UI[lang].publicGuest;
      case 'date':
        return eventAt
          ? formatShortDate(eventAt, timeZone) + ' · ' + formatEventTime(eventAt, timeZone, lang)
          : drag
            ? 'التاريخ والوقت'
            : '';
      case 'seal':
        return (
          <span
            className="inline-grid size-[1.4em] place-items-center rounded-full border-4 border-double shadow-lg"
            style={{ background: s.btnBg, color: s.btnFg }}
          >
            ✦
          </span>
        );
      case 'arch':
        return (
          <svg className="mx-auto" width="54%" height="1.4em" viewBox="0 0 160 45">
            <path d="M4 42 Q80 -24 156 42" fill="none" stroke="currentColor" />
            <path d="M80 2l3 6 6 2-6 2-3 6-3-6-6-2 6-2Z" fill="currentColor" />
          </svg>
        );
      case 'star':
        return '✦';
      case 'divider':
        return <div className="my-[.5em] border-t" />;
      case 'image':
        return <img alt="" draggable={false} src={l.src} className="w-full max-h-[150cqw] object-contain" />;
      case 'countdown':
        return <Timer iso={eventAt} lang={lang} />;
      case 'button':
      case 'map': {
        const text = k === 'map' ? (lang === 'ar' ? 'موقع القاعة' : 'Directions') : t(l.text, lang);
        const button = (
          <span
            className="inline-block rounded-full px-[7cqw] py-[2.5cqw] font-bold"
            style={{ background: s.btnBg, color: l.color ?? s.btnFg }}
          >
            {text}
          </span>
        );
        return drag ? (
          button
        ) : url?.startsWith('https://') ? (
          <a href={url} target="_blank" rel="noopener noreferrer">
            {button}
          </a>
        ) : null;
      }
      case 'heading':
      case 'text':
        return t(l.text, lang);
      default:
        return value || (drag ? labels[k] : '');
    }
  }

  return (
    <div
      onPointerDown={drag ? (e) => drag(e, l) : undefined}
      className="absolute whitespace-pre-wrap [overflow-wrap:anywhere]"
      style={{
        left: l.x / 3.6 + '%',
        top: l.y / 6.8 + '%',
        width: l.w / 3.6 + '%',
        textAlign: l.align,
        color: l.color ?? (['arch', 'star', 'divider'].includes(l.kind) ? s.accent : ink),
        fontFamily: font,
        fontSize: unit(l.size),
        lineHeight: 1.35,
        fontWeight: l.bold ? 700 : 400,
        letterSpacing: unit(l.spacing),
        opacity: l.opacity / 100,
        outline: selected ? '2px solid #dd941b' : undefined,
        cursor: drag ? (l.locked ? 'not-allowed' : 'move') : undefined,
        touchAction: drag ? 'none' : undefined,
        userSelect: drag ? 'none' : undefined,
      }}
    >
      {content(l)}
    </div>
  );
});
