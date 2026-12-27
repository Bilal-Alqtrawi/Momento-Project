'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui';
import { SITE } from '@/lib/i18n';
import type { Lang, TemplateSummary } from '@/lib/types';
import type { Settings } from '@/lib/mock';
import { TemplatesCarousel } from './TemplatesCarousel';

type Filter = 'all' | 'lux' | 'soft' | 'katb';
const FILTERS: Filter[] = ['all', 'lux', 'soft', 'katb'];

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
      <div className="w-full max-w-md rounded-2xl border border-plum/10 bg-surface p-1.5 inset-shadow-2xs">
        <div role="group" aria-label={s.filtersLabel} className="relative isolate grid grid-cols-4">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 start-0 -z-1 w-1/4 rounded-xl bg-shine shadow-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-soft"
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
