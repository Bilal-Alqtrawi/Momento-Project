'use client';

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Sheet } from '@/components/ui';
import { cn } from '@/lib/cn';
import { SITE, t } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { Lang, TemplateSummary } from '@/lib/types';
import { ChevronIcon, EyeIcon, StarIcon } from './icons';
import { COVER_ACTION, TemplateCover } from './TemplateCover';
import { TemplatePreview } from './TemplatePreview';

const ARROW =
  'grid size-12 shrink-0 place-items-center rounded-full border border-plum/15 bg-white text-plum shadow-card-sm transition not-aria-disabled:cursor-pointer not-aria-disabled:hover:bg-plum not-aria-disabled:hover:text-white aria-disabled:opacity-40';
/** أقل من هيك = ضغطة، مش سحب */
const DRAG_THRESHOLD = 6;
const GLIDE_MS = 620;

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** وضعية الكرت حسب بعده عن النص: بيصغر ويميل شوي لجوّا */
function pose(offset: number, direction: number, flat = false): CSSProperties {
  const far = Math.min(Math.abs(offset), 3);
  const turn = flat ? 0 : Math.max(-1.5, Math.min(1.5, offset)) * direction * -7;
  return {
    transform: far < 0.01 ? 'none' : `perspective(1200px) rotateY(${turn.toFixed(2)}deg) scale(${(1 - far * 0.07).toFixed(3)})`,
    opacity: Number((1 - Math.min(far, 2.5) * 0.16).toFixed(3)),
  };
}

/** سلايدر القوالب: سحب بالماوس مع زخم، لمس، أسهم، وشريط تنقّل. الكروت بتتحرك مع التمرير نفسه */
export function TemplatesCarousel({ lang, templates, settings }: { lang: Lang; templates: TemplateSummary[]; settings: Settings }) {
  const s = SITE[lang].templates;
  const direction = lang === 'ar' ? -1 : 1;
  const lastIndex = templates.length - 1;
  const initialIndex = Math.floor(lastIndex / 2);
  const railRef = useRef<HTMLUListElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(initialIndex);
  const activeRef = useRef(initialIndex);
  const [preview, setPreview] = useState<TemplateSummary | null>(null);

  const reach = useRef<[number, number]>([0, lastIndex]);
  const drag = useRef<{ x: number; from: number; index: number; lastX: number; lastT: number; speed: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const gliding = useRef(0);

  const initialPoses = useMemo(() => templates.map((_, i) => pose(i - initialIndex, direction)), [templates, initialIndex, direction]);

  /** المسافة بين كرتين متتاليين بالبكسل */
  const step = useCallback(() => {
    const rail = railRef.current;
    return rail && lastIndex > 0 ? (rail.scrollWidth - rail.clientWidth) / lastIndex : 0;
  }, [lastIndex]);

  const paint = useCallback(() => {
    const rail = railRef.current;
    const width = step();
    if (!rail || !width) return;
    const at = (rail.scrollLeft * direction) / width;
    const flat = calm();
    // الكروت القريبة بس (واللي كانت قريبة)، والباقي برّا الشاشة
    const near = Math.ceil(rail.clientWidth / width / 2) + 1;
    const [low, high] = [Math.max(0, Math.floor(at - near)), Math.min(lastIndex, Math.ceil(at + near))];
    for (let i = Math.min(low, reach.current[0]); i <= Math.max(high, reach.current[1]); i++) {
      const slide = rail.children[i] as HTMLElement;
      const card = slide.firstElementChild as HTMLElement;
      const { transform, opacity } = pose(i - at, direction, flat);
      card.style.transform = String(transform);
      card.style.opacity = String(opacity);
      card.style.willChange = i >= low && i <= high ? 'transform' : '';
      const layer = String(20 - Math.min(19, Math.round(Math.abs(i - at))));
      if (slide.style.zIndex !== layer) slide.style.zIndex = layer;
    }
    reach.current = [low, high];
    trackRef.current?.style.setProperty('--at', String(Math.max(0, Math.min(1, at / lastIndex))));
    const nearest = Math.max(0, Math.min(lastIndex, Math.round(at)));
    activeRef.current = nearest;
    setActive(nearest);
  }, [direction, lastIndex, step]);

  const stopGlide = useCallback(() => {
    if (!gliding.current) return;
    cancelAnimationFrame(gliding.current);
    gliding.current = 0;
    railRef.current?.style.removeProperty('scroll-snap-type');
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const rail = railRef.current;
      if (!rail) return;
      stopGlide();
      const from = rail.scrollLeft;
      const to = Math.max(0, Math.min(lastIndex, index)) * step() * direction;
      if (calm() || Math.abs(to - from) < 1) {
        rail.style.removeProperty('scroll-snap-type');
        rail.scrollLeft = to;
        return;
      }
      rail.style.scrollSnapType = 'none';
      const startedAt = performance.now();
      gliding.current = requestAnimationFrame(function glide(now) {
        const k = Math.max(0, Math.min(1, (now - startedAt) / GLIDE_MS));
        rail.scrollLeft = from + (to - from) * (1 - (1 - k) ** 4);
        if (k < 1) gliding.current = requestAnimationFrame(glide);
        else {
          gliding.current = 0;
          rail.style.removeProperty('scroll-snap-type');
        }
      });
    },
    [direction, lastIndex, step, stopGlide],
  );

  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    // أول قياس لما السكشن ينحسب (Deferred)، وبعدها مع كل تغيير لمقاس الشاشة: الكرت الحالي بيضل بالنص
    let width = 0;
    const resized = new ResizeObserver(() => {
      if (rail.clientWidth === width) return;
      width = rail.clientWidth;
      rail.scrollLeft = activeRef.current * step() * direction;
      paint();
    });
    resized.observe(rail);
    return () => {
      resized.disconnect();
      stopGlide();
    };
  }, [direction, paint, step, stopGlide]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || calm()) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        rail.dataset.revealed = 'true';
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(rail);
    return () => observer.disconnect();
  }, []);

  function onPointerDown(e: PointerEvent<HTMLUListElement>) {
    dragged.current = false;
    stopGlide();
    // اللمس: تمرير المتصفح نفسه، أنعم
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag.current = { x: e.clientX, from: e.currentTarget.scrollLeft, index: activeRef.current, lastX: e.clientX, lastT: e.timeStamp, speed: 0, moved: false };
  }

  function onPointerMove(e: PointerEvent<HTMLUListElement>) {
    if (e.pointerType !== 'mouse') return;
    const d = drag.current;
    if (d && !(e.buttons & 1)) endDrag();
    else if (d) {
      const moved = e.clientX - d.x;
      if (!d.moved && Math.abs(moved) > DRAG_THRESHOLD) {
        d.moved = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.style.scrollSnapType = 'none';
        e.currentTarget.dataset.dragging = '';
      }
      if (d.moved) {
        e.currentTarget.scrollLeft = d.from - moved;
        const dt = Math.max(1, e.timeStamp - d.lastT);
        d.speed = d.speed * 0.7 + ((e.clientX - d.lastX) / dt) * 0.3;
        d.lastX = e.clientX;
        d.lastT = e.timeStamp;
      }
    }
  }

  function endDrag(now = 0) {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    dragged.current = true;
    const rail = railRef.current;
    delete rail?.dataset.dragging;
    const width = step();
    if (!rail || !width) return;
    // وقفة قبل الإفلات = بدون زخم
    const speed = now - d.lastT > 80 ? 0 : d.speed;
    let target = Math.round(((rail.scrollLeft - speed * 220) * direction) / width);
    // سحبة قصيرة واضحة بتكفي للكرت اللي بعده
    const pulled = (d.x - d.lastX) * direction;
    if (target === d.index && Math.abs(pulled) > 50) target += Math.sign(pulled);
    goTo(target);
  }

  const onSlide = useCallback(
    (index: number, tpl: TemplateSummary, byPointer: boolean) => {
      // ضغطة ماوس أو لمس على كرت جانبي بتجيبه للنص أول. الكيبورد بيفتح مباشرة
      if (byPointer && index !== activeRef.current) goTo(index);
      else setPreview(tpl);
    },
    [goTo],
  );

  return (
    <div role="group" aria-label={s.galleryLabel} className="flex flex-col gap-5">
      <div className="relative -mx-4 sm:-mx-6 md:-mx-[5.5%]">
        <div className="@container">
          <ul
            ref={railRef}
            onScroll={paint}
            onWheel={stopGlide}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => endDrag(e.timeStamp)}
            onPointerCancel={() => endDrag()}
            onDragStart={(e) => e.preventDefault()}
            onClickCapture={(e) => {
              // الإفلات بعد السحب مش ضغطة. detail 0 = كيبورد
              if (!dragged.current || e.detail === 0) return;
              dragged.current = false;
              e.preventDefault();
              e.stopPropagation();
            }}
            className="isolate flex cursor-grab snap-x snap-mandatory gap-(--slide-gap) overflow-x-auto overscroll-x-contain px-[calc((100cqw-var(--slide-width))/2)] -mt-8 -mb-18 pt-12 pb-28 select-none scrollbar-none [--slide-gap:calc(var(--spacing)*3)] [--slide-width:min(76cqw,21rem)] motion-safe:data-[revealed=true]:animate-template-reveal sm:[--slide-gap:calc(var(--spacing)*5)] sm:[--slide-width:min(52cqw,21rem)] lg:[--slide-width:min(22rem,30cqw)]"
          >
            {templates.map((tpl, index) => (
              <li key={tpl.slug} data-slide={index} className="relative w-(--slide-width) shrink-0 snap-center focus-within:z-30!">
                <div className="h-full focus-within:opacity-100!" style={initialPoses[index]}>
                  <Slide lang={lang} tpl={tpl} index={index} current={index === active} onOpen={onSlide} onFocus={goTo} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {lastIndex > 0 && (
        <div className="relative z-1 mx-auto flex w-full max-w-md items-center gap-4">
          <button type="button" aria-label={s.previous} aria-disabled={active === 0} onClick={() => active > 0 && goTo(active - 1)} className={ARROW}>
            <ChevronIcon className="size-5 rotate-180" />
          </button>
          <div ref={trackRef} className="relative h-11 flex-1 rounded-full has-focus-visible:outline-2 has-focus-visible:outline-orange" style={{ '--at': initialIndex / lastIndex } as CSSProperties}>
            <span aria-hidden className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-plum/12">
              <span className="block h-full w-[calc(var(--at)*100%)] rounded-full bg-shine" />
            </span>
            <span aria-hidden className="absolute start-[calc(var(--at)*(100%-2rem))] top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full border border-plum/15 bg-white text-orange shadow-card-sm">
              <StarIcon className="size-4" />
            </span>
            <input
              type="range"
              min={0}
              max={lastIndex}
              value={active}
              aria-label={s.galleryLabel}
              aria-valuetext={t(templates[active]?.name, lang)}
              onChange={(e) => goTo(Number(e.target.value))}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
          </div>
          <span aria-hidden dir="ltr" className="min-w-14 text-center text-sm font-semibold text-ink-3 tabular-nums">
            <b className="text-plum">{active + 1}</b> / {templates.length}
          </span>
          <button type="button" aria-label={s.next} aria-disabled={active === lastIndex} onClick={() => active < lastIndex && goTo(active + 1)} className={ARROW}>
            <ChevronIcon className="size-5" />
          </button>
        </div>
      )}

      <Sheet open={preview !== null} onClose={() => setPreview(null)} title={preview ? s.previewOf(t(preview.name, lang)) : s.preview} size="lg" className="md:p-0">
        {preview && <TemplatePreview key={preview.slug} lang={lang} tpl={preview} settings={settings} onClose={() => setPreview(null)} closeLabel={s.closePreview} />}
      </Sheet>
    </div>
  );
}

const Slide = memo(function Slide({
  lang,
  tpl,
  index,
  current,
  onOpen,
  onFocus,
}: {
  lang: Lang;
  tpl: TemplateSummary;
  index: number;
  current: boolean;
  onOpen: (index: number, tpl: TemplateSummary, byPointer: boolean) => void;
  onFocus: (index: number) => void;
}) {
  const s = SITE[lang].templates;
  return (
    <TemplateCover
      tpl={tpl}
      lang={lang}
      previewLabel={s.previewOf(t(tpl.name, lang))}
      onPreview={(e) => onOpen(index, tpl, e.detail > 0)}
      onFocus={(e) => {
        if (e.currentTarget.matches(':focus-visible')) onFocus(index);
      }}
      className={current ? 'shadow-phone' : '[&>button]:cursor-(--cur-grab)'}
      action={
        <span aria-hidden className={cn(COVER_ACTION, 'px-4 transition-opacity duration-300', !current && 'opacity-0')}>
          <EyeIcon className="size-4" />
          {s.preview}
        </span>
      }
    />
  );
});
