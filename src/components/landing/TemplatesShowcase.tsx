'use client';

import { ART_BACKDROPS } from './backdrops';
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button, Sheet } from '@/components/ui';
import { cn } from '@/lib/cn';
import { SITE, t } from '@/lib/i18n';
import type { Lang, TemplateSummary } from '@/lib/types';
import type { Settings } from '@/lib/mock';
import { TemplatePreview } from './TemplatePreview';
import { ChevronIcon, EyeIcon } from './icons';
import { TemplateArt } from './TemplateArt';

type Filter = 'all' | 'lux' | 'soft' | 'min' | 'katb';
const FILTERS: Filter[] = ['all', 'lux', 'soft', 'min', 'katb'];
const CAROUSEL_ARROW =
  'absolute top-1/2 z-30 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-plum/15 bg-white text-plum shadow-sm not-aria-disabled:cursor-pointer not-aria-disabled:hover:bg-tint aria-disabled:opacity-40';

/** "كتب كتاب" تصنيف مناسبة، والباقي أسلوب */
function matches(tpl: TemplateSummary, filter: Filter) {
  if (filter === 'all') return true;
  if (filter === 'katb') return tpl.occasions.includes('katb');
  return tpl.style === filter;
}

export function TemplatesShowcase({ lang, templates, settings }: { lang: Lang; templates: TemplateSummary[]; settings: Settings }) {
  const s = SITE[lang].templates;
  const allFilterRef = useRef<HTMLButtonElement>(null);
  const [activeFilter, setActiveFilter] = useState<Filter>('all');
  const shown = templates.filter((tpl) => matches(tpl, activeFilter));
  const indicatorOffset = FILTERS.indexOf(activeFilter) * (lang === 'ar' ? -100 : 100);

  return (
    <>
      <div className="w-full max-w-lg rounded-2xl border border-plum/10 bg-surface p-1.5 inset-shadow-2xs">
        <div role="group" aria-label={s.filtersLabel} className="relative isolate grid grid-cols-5">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 start-0 -z-1 w-1/5 rounded-xl bg-shine shadow-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-soft"
            style={{ transform: `translateX(${indicatorOffset}%)` }}
          />
          {FILTERS.map((filter) => (
            <button
              key={filter}
              ref={filter === 'all' ? allFilterRef : undefined}
              type="button"
              aria-pressed={filter === activeFilter}
              onClick={() => setActiveFilter(filter)}
              className="min-h-11 min-w-0 cursor-pointer rounded-xl px-1 text-xs leading-tight font-semibold text-ink-2 motion-safe:transition motion-safe:duration-200 motion-safe:active:scale-95 not-aria-pressed:hover:bg-white/85 not-aria-pressed:hover:text-plum aria-pressed:text-white sm:px-2 sm:text-sm"
            >
              {s.filters[filter]}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full">
        <p aria-live="polite" className="sr-only">
          {s.resultCount(shown.length)}
        </p>
        {shown.length === 0 ? (
          <p className="mx-auto max-w-264 rounded-2xl border border-line bg-white px-6 py-14 text-center text-sm text-ink-2">{s.empty}</p>
        ) : (
          <TemplatesCarousel key={activeFilter} lang={lang} templates={shown} settings={settings} />
        )}
      </div>

      {activeFilter !== 'all' && (
        <Button
          variant="secondary"
          size="lg"
          onClick={() => {
            setActiveFilter('all');
            allFilterRef.current?.focus();
          }}
        >
          {s.all}
        </Button>
      )}
    </>
  );
}

function TemplatesCarousel({ lang, templates, settings }: { lang: Lang; templates: TemplateSummary[]; settings: Settings }) {
  const s = SITE[lang].templates;
  const railRef = useRef<HTMLUListElement>(null);
  const lastIndex = templates.length - 1;
  const initialIndex = Math.floor(lastIndex / 2);
  const [active, setActive] = useState(initialIndex);
  const [preview, setPreview] = useState<TemplateSummary | null>(null);
  const direction = lang === 'ar' ? -1 : 1;

  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail || lastIndex < 1) return;
    rail.scrollLeft = (direction * (rail.scrollWidth - rail.clientWidth) * initialIndex) / lastIndex;
  }, [direction, initialIndex, lastIndex]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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

  function syncActive() {
    const rail = railRef.current;
    if (!rail) return;
    const maxScroll = rail.scrollWidth - rail.clientWidth;
    if (!maxScroll) return;

    const index = Math.round((Math.abs(rail.scrollLeft) / maxScroll) * lastIndex);
    setActive(Math.min(index, lastIndex));
  }

  const goTo = useCallback(
    (index: number) => {
      const rail = railRef.current;
      if (!rail || index < 0 || index > lastIndex || lastIndex === 0) return;

      rail.scrollTo({
        left: (direction * (rail.scrollWidth - rail.clientWidth) * index) / lastIndex,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    },
    [lastIndex, direction],
  );

  return (
    <div role="group" aria-label={s.galleryLabel} className="flex flex-col gap-4">
      <div className="relative">
        <div className="@container mx-auto max-w-264">
          <ul
            ref={railRef}
            onScroll={syncActive}
            className="isolate flex snap-x snap-mandatory gap-(--slide-gap) overflow-x-auto overscroll-x-contain px-[calc((100cqw-var(--slide-width))/2)] pt-2 pb-6 [scrollbar-width:none] [--slide-gap:calc(var(--spacing)*3)] [--slide-width:min(74cqw,23rem)] motion-safe:data-[revealed=true]:animate-template-reveal sm:[--slide-gap:calc(var(--spacing)*5)] sm:[--slide-width:min(58cqw,23rem)] lg:[--slide-width:min(23rem,calc((100cqw-var(--slide-gap)*2)/3))]"
          >
            {templates.map((tpl, index) => {
              const offset = index - active;
              const current = offset === 0;
              const adjacent = Math.abs(offset) === 1;

              return (
                <li
                  key={tpl.slug}
                  className={cn('relative w-(--slide-width) shrink-0 snap-center focus-within:z-30', current ? 'z-20' : adjacent && 'z-10')}
                >
                  <div
                    className={cn(
                      'h-full motion-safe:transition-[scale,opacity] motion-safe:duration-350 motion-safe:ease-soft',
                      current && 'rounded-2xl shadow-card sm:rounded-3xl',
                      adjacent && 'scale-[0.93] opacity-65 focus-within:opacity-100 hover:opacity-100',
                      !current && !adjacent && 'scale-[0.86] opacity-40 focus-within:opacity-100 hover:opacity-100',
                    )}
                  >
                    <TemplateCard lang={lang} tpl={tpl} index={index} onFocus={goTo} onPreview={setPreview} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        {lastIndex > 0 && (
          <>
            <button
              type="button"
              aria-label={s.previous}
              aria-disabled={active === 0}
              onClick={() => goTo(active - 1)}
              className={cn(CAROUSEL_ARROW, 'start-0')}
            >
              <ChevronIcon className="size-5 rotate-180" />
            </button>
            <button
              type="button"
              aria-label={s.next}
              aria-disabled={active === lastIndex}
              onClick={() => goTo(active + 1)}
              className={cn(CAROUSEL_ARROW, 'end-0')}
            >
              <ChevronIcon className="size-5" />
            </button>
          </>
        )}
      </div>

      {lastIndex > 0 && (
        <div className="flex flex-wrap items-center justify-center">
          {templates.map((tpl, index) => (
            <button
              key={tpl.slug}
              type="button"
              aria-current={index === active ? 'true' : undefined}
              aria-label={t(tpl.name, lang)}
              onClick={() => goTo(index)}
              className="group grid h-11 w-7 cursor-pointer place-items-center rounded-full"
            >
              <span
                aria-hidden
                className="h-1.5 w-1.5 rounded-full bg-plum/30 group-hover:bg-plum/65 group-aria-[current=true]:w-4 group-aria-[current=true]:bg-plum motion-safe:transition-[width,background-color]"
              />
            </button>
          ))}
        </div>
      )}
      <Sheet
        open={preview !== null}
        onClose={() => setPreview(null)}
        title={preview ? s.previewOf(t(preview.name, lang)) : s.preview}
        size="lg"
        className="md:p-0"
      >
        {preview && (
          <TemplatePreview
            key={preview.slug}
            lang={lang}
            tpl={preview}
            settings={settings}
            onClose={() => setPreview(null)}
            closeLabel={s.closePreview}
          />
        )}
      </Sheet>
    </div>
  );
}

const TemplateCard = memo(function TemplateCard({
  lang,
  tpl,
  index,
  onFocus,
  onPreview,
}: {
  lang: Lang;
  tpl: TemplateSummary;
  index: number;
  onFocus: (index: number) => void;
  onPreview: (tpl: TemplateSummary) => void;
}) {
  const s = SITE[lang].templates;
  const name = t(tpl.name, lang);

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-line bg-white hover:border-plum/35 focus-within:border-plum/35 motion-safe:transition-[border-color,translate] motion-safe:duration-300 motion-safe:ease-soft motion-safe:hover:-translate-y-1 motion-safe:focus-within:-translate-y-1 sm:rounded-3xl">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={s.previewOf(name)}
        onClick={() => onPreview(tpl)}
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible')) onFocus(index);
        }}
        className="absolute inset-0 z-1 cursor-pointer rounded-[inherit]"
      />
      <div
        className={cn(
          'grid w-full flex-1 place-items-center rounded-t-[inherit] bg-linear-to-br px-3 py-4 sm:px-7 sm:py-8 lg:px-10 lg:py-9',
          ART_BACKDROPS[tpl.art],
        )}
      >
        <div className="w-full max-w-64 overflow-hidden rounded-md shadow-lg ring-1 ring-ink/10 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-soft motion-safe:group-hover:-translate-y-1.5 motion-safe:group-hover:scale-[1.025] motion-safe:group-focus-within:-translate-y-1.5 motion-safe:group-focus-within:scale-[1.025] sm:rounded-lg">
          <TemplateArt art={tpl.art} />
        </div>
      </div>

      <div className="flex w-full items-center justify-between gap-1.5 px-2.5 py-3 sm:gap-3 sm:px-4 md:px-5 md:py-4">
        <div className="min-w-0">
          <h3 className="font-display text-sm font-semibold text-ink md:text-lg">{name}</h3>
          <p className="mt-0.5 text-xs text-ink-3">{t(tpl.tagline, lang)}</p>
        </div>
        <span
          aria-hidden
          className="inline-flex size-8 shrink-0 items-center justify-center gap-1.5 rounded-full bg-tint text-plum transition-colors group-hover:bg-plum group-hover:text-white group-focus-within:bg-plum group-focus-within:text-white lg:h-9 lg:w-auto lg:px-3 lg:text-xs lg:font-semibold"
        >
          <EyeIcon className="size-4" />
          <span className="hidden lg:inline">{s.preview}</span>
        </span>
      </div>
    </article>
  );
});
