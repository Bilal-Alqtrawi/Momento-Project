'use client';

import Link from 'next/link';
import { CARD_GRID } from '../cardGrid';
import { useFilters, useSearchTerms, normalizeSearch } from '../PanelState';
import { memo, useMemo, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { TemplatePreview } from '@/components/landing/TemplatePreview';
import { EyeIcon, StarIcon } from '@/components/landing/icons';
import { homeHref } from '@/components/landing/nav';
import { COVER_ACTION, TemplateCover } from '@/components/landing/TemplateCover';
import { Button, Sheet, Tabs } from '@/components/ui';
import { createDraft } from '@/lib/actions/invitations';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { ACCOUNT, t } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { Occasion, TemplateStyle, TemplateSummary } from '@/lib/types';

const S = ACCOUNT.ar.gallery;
type OccasionFilter = 'all' | Occasion;
type StyleFilter = 'all' | TemplateStyle;
const OCCASIONS: OccasionFilter[] = ['all', 'wedding', 'engagement', 'katb'];
const STYLES: StyleFilter[] = ['all', 'lux', 'soft'];

/** نص البحث بيطابق الاسم والوصف بالعربي والإنجليزي */
function searchText(tpl: TemplateSummary) {
  return [tpl.name.ar, tpl.name.en, tpl.tagline.ar, tpl.tagline.en, S.styles[tpl.style]].filter(Boolean).join(' ').toLowerCase();
}

/** معرض القوالب جوا لوحة التحكم: تصنيف المناسبة، الأسلوب، البحث، وشبكة كروت */
export function AccountGallery({ templates, settings }: { templates: TemplateSummary[]; settings: Settings }) {
  const [{ occasion, style, query }, update] = useFilters('gallery');
  const terms = useSearchTerms(query);
  const [preview, setPreview] = useState<TemplateSummary | null>(null);

  const indexed = useMemo(() => templates.map((tpl) => ({ tpl, text: normalizeSearch(searchText(tpl)) })), [templates]);
  const items = useMemo(
    () =>
      OCCASIONS.map((o) => ({
        value: o,
        label: S.occasions[o],
        count: templates.filter((t) => o === 'all' || t.occasions.includes(o)).length,
      })),
    [templates],
  );
  const shown = useMemo(
    () =>
      indexed
        .filter(
          ({ tpl, text }) =>
            (occasion === 'all' || tpl.occasions.includes(occasion)) &&
            (style === 'all' || tpl.style === style) &&
            terms.every((term) => text.includes(term)),
        )
        .map((row) => row.tpl),
    [indexed, occasion, style, terms],
  );
  const filtered = occasion !== 'all' || style !== 'all' || terms.length > 0;
  function reset() {
    update({ occasion: 'all', style: 'all', query: '' });
  }
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-3xl border border-line bg-white px-5 pt-2 pb-5 sm:px-6">
        <Tabs
          label={S.occasionsLabel}
          items={items}
          value={occasion}
          onChange={(occasion) => update({ occasion })}
          // جوال: التبويبات بتتمرر، والطرف بيتلاشى كإشارة إنه في تبويبات كمان
          className="max-sm:gap-5 max-sm:overflow-x-auto max-sm:scrollbar-none max-sm:pe-10 max-sm:[mask-image:linear-gradient(to_right,transparent,black_2.5rem)]"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label={S.stylesLabel} className="flex flex-wrap gap-2">
            {STYLES.map((st) => (
              <button
                key={st}
                type="button"
                aria-pressed={st === style}
                onClick={() => update({ style: st })}
                className="min-h-10 cursor-pointer rounded-full border px-4 text-sm font-semibold transition aria-pressed:border-plum aria-pressed:bg-plum aria-pressed:text-white not-aria-pressed:border-line not-aria-pressed:text-ink-2 not-aria-pressed:hover:border-plum/40 not-aria-pressed:hover:text-plum"
              >
                {S.styles[st]}
              </button>
            ))}
          </div>
          <label className="flex min-h-11 w-full items-center gap-2 rounded-full border border-line bg-surface px-4 transition focus-within:border-plum focus-within:bg-white sm:w-72">
            <SearchIcon className="size-4 shrink-0 text-ink-3" />
            <span className="sr-only">{S.search}</span>
            <input
              type="search"
              value={query}
              onChange={(e) => update({ query: e.target.value })}
              placeholder={S.searchPlaceholder}
              className="w-full bg-transparent py-2 text-sm text-ink outline-none placeholder:text-ink-3"
            />
          </label>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {S.count(shown.length)}
      </p>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-plum/25 bg-white px-6 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-tint text-plum">
            <SearchIcon className="size-6" />
          </span>
          <h2 className="font-display text-lg font-bold">{S.emptyTitle}</h2>
          <p className="max-w-sm text-sm text-ink-2">{S.emptyBody}</p>
          <Button variant="secondary" size="sm" onClick={reset} className="mt-2">
            {S.reset}
          </Button>
        </div>
      ) : (
        <ul className={CARD_GRID}>
          {!filtered && (
            <li className="max-sm:col-span-full">
              <CustomCard price={`${formatNumber(settings.customDesignFrom)} ${settings.currency}`} />
            </li>
          )}
          {shown.map((tpl) => (
            <li key={tpl.slug}>
              <TemplateCard tpl={tpl} onPreview={setPreview} />
            </li>
          ))}
        </ul>
      )}

      <Sheet
        open={preview !== null}
        onClose={() => setPreview(null)}
        title={preview ? S.previewOf(t(preview.name, 'ar')) : S.preview}
        size="lg"
        className="md:p-0"
      >
        {preview && (
          <TemplatePreview
            key={preview.slug}
            lang="ar"
            tpl={preview}
            settings={settings}
            onClose={() => setPreview(null)}
            closeLabel={S.closePreview}
          />
        )}
      </Sheet>
    </div>
  );
}

const CHIP = 'absolute top-3 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-1 text-xs font-semibold text-plum';

const TemplateCard = memo(function TemplateCard({ tpl, onPreview }: { tpl: TemplateSummary; onPreview: (tpl: TemplateSummary) => void }) {
  const name = t(tpl.name, 'ar');
  return (
    <TemplateCover
      tpl={tpl}
      lang="ar"
      previewLabel={S.previewOf(name)}
      onPreview={() => onPreview(tpl)}
      className="cursor-pointer hover:shadow-phone motion-safe:hover:-translate-y-1"
      chips={
        <>
          <span className={cn(CHIP, 'start-3')}>{S.styles[tpl.style]}</span>
          <span aria-hidden className={cn(CHIP, 'end-3 transition-colors group-hover:bg-plum group-hover:text-white')}>
            <EyeIcon className="size-4" />
            {S.preview}
          </span>
        </>
      }
      action={
        <form action={createDraft.bind(null, tpl.slug)} className="relative z-2 shrink-0">
          <UseButton name={name} />
        </form>
      }
    />
  );
});

function UseButton({ name }: { name: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-label={S.useOf(name)} className={cn(COVER_ACTION, 'cursor-pointer @max-[15rem]/card:w-full @max-[15rem]/card:justify-center hover:opacity-85 disabled:opacity-60')}>
      {pending ? S.using : S.use}
    </button>
  );
}

function CustomCard({ price }: { price: string }) {
  // جوال: سطر مختصر عشان القوالب تبيّن من أول شاشة. كمبيوتر: كرت بطول باقي الكروت
  return (
    <Link
      href={homeHref('ar', 'custom')}
      className="group flex h-full items-center gap-4 rounded-2xl border-2 border-dashed border-plum/30 bg-tint-2/60 p-4 transition hover:border-plum/60 hover:bg-tint-2 sm:min-h-80 sm:flex-col sm:justify-center sm:gap-3 sm:p-8 sm:text-center"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-shine text-white shadow-cta motion-safe:transition-transform motion-safe:group-hover:scale-105 sm:size-16">
        <StarIcon className="size-6 sm:size-7" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-none sm:items-center sm:gap-3">
        <span className="font-display text-base font-bold text-plum sm:text-lg">{S.customTitle}</span>
        <span className="text-[13px] text-ink-2 sm:max-w-60 sm:text-sm">{S.customBody(price)}</span>
        <span className="mt-2 rounded-full border-[1.5px] border-plum px-4 py-2 text-sm font-bold text-plum transition group-hover:bg-plum group-hover:text-white max-sm:hidden">
          {S.customCta}
        </span>
      </span>
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5 shrink-0 text-plum rtl:-scale-x-100 sm:hidden"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </Link>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </svg>
  );
}
