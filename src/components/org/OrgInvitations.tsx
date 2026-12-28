'use client';

import Link from 'next/link';
import { useFilters, useSearchTerms, normalizeSearch } from '@/components/account/PanelState';
import { memo, useMemo } from 'react';
import { cardBadge, cardTitle, cardView } from '@/components/account/cardState';
import { CardMini } from '@/components/account/CardCover';
import { Badge } from '@/components/ui';
import { findTemplate } from '@/lib/catalog';
import { formatNumber, formatShortDate } from '@/lib/format';
import { ACCOUNT, t } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { InvitationCard } from '@/lib/types';

const S = ACCOUNT.ar.org;

const pill = 'rounded-full border border-line-strong px-3 py-1.5 text-[13px] font-semibold text-ink transition hover:bg-surface';

/** كل اللي بيلزم سطر الجدول وكرت الجوال */
function toRow(card: InvitationCard, settings: Settings, now: number) {
  const view = cardView(card, settings, now);
  const badge = cardBadge(view);
  const draft = view === 'draft';
  const date = formatShortDate(card.eventAt, card.timeZone);
  return {
    id: card.id,
    card,
    template: t(findTemplate(card.templateId).name, 'ar'),
    title: cardTitle(card),
    occasion: S.occasions[card.occasion],
    date: date === formatShortDate(new Date(now).toISOString(), card.timeZone) ? S.today : date,
    status: view === 'locked' ? ACCOUNT.ar.card.badge.lockedShort : badge.label,
    tone: draft ? ('warning' as const) : badge.tone,
    views: draft ? '-' : formatNumber(card.viewsTotal),
    names: `${formatNumber(card.guestsCount)} / ${formatNumber(card.guestsLimit)}`,
    // TODO: المحرر /create/:draftId جاي
    action:
      draft || view === 'live'
        ? { label: draft ? S.finish : S.edit, href: `/create/${card.id}` }
        : { label: S.show, href: `/i/${card.slug}` },
    guestsHref: `/account/i/${card.id}/guests`,
  };
}

function Actions({ row }: { row: ReturnType<typeof toRow> }) {
  return (
    <span className="flex justify-end gap-1.5">
      <Link href={row.action.href} className={pill} aria-label={`${row.action.label}: ${row.title}`}>
        {row.action.label}
      </Link>
      <Link href={row.guestsHref} className={pill} aria-label={`${S.guests}: ${row.title}`}>
        {S.guests}
      </Link>
    </span>
  );
}

/** "دعوات زبائني": بحث، وجدول على الكمبيوتر، وكروت على الجوال */
export function OrgInvitations({ cards, settings, now }: { cards: InvitationCard[]; settings: Settings; now: number }) {
  const [{ query }, update] = useFilters('organizer');
  const terms = useSearchTerms(query);
  const indexed = useMemo(
    () =>
      cards.map((card) => {
        const row = toRow(card, settings, now);
        return { ...row, search: normalizeSearch([row.title, row.template, card.bride.en, card.groom.en].join(' ')) };
      }),
    [cards, settings, now],
  );
  const rows = useMemo(() => indexed.filter((row) => terms.every((term) => row.search.includes(term))), [indexed, terms]);

  return (
    <section
      aria-labelledby="org-list-title"
      className="@container min-w-0 flex flex-col gap-3.5 lg:rounded-3xl lg:border lg:border-line lg:bg-white lg:px-5.5 lg:py-5 lg:shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="org-list-title" className="flex items-center gap-2.5 text-lg font-semibold max-lg:sr-only">
          {S.listTitle}
          <span className="rounded-full bg-tint px-2.5 py-0.5 text-xs font-bold text-plum tabular-nums">{S.listCount(cards.length)}</span>
        </h2>
        <label className="flex items-center gap-2 rounded-[14px] bg-white px-3.5 has-focus-visible:outline-2 has-focus-visible:outline-orange max-lg:w-full lg:min-w-[260px] lg:rounded-full lg:border lg:border-line-strong">
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="shrink-0 text-ink-3"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => update({ query: e.target.value })}
            aria-label={S.search}
            placeholder={S.search}
            className="min-w-0 flex-1 bg-transparent py-3 text-[15px] outline-none lg:py-2 lg:text-sm"
          />
        </label>
      </div>

      <Results rows={rows} searching={terms.length > 0} />
    </section>
  );
}

const Results = memo(function Results({ rows, searching }: { rows: ReturnType<typeof toRow>[]; searching: boolean }) {
  const c = S.columns;
  return rows.length === 0 ? (
    <p role="status" className="rounded-2xl bg-white p-4 text-center text-sm text-ink-3">
      {searching ? S.noResults : S.noInvites}
    </p>
  ) : (
    <>
      <div className="hidden overflow-x-auto @min-[760px]:block">
        <table className="w-full min-w-[760px] border-collapse">
          <thead>
            <tr>
              {[c.invite, c.occasion, c.date, c.status, c.views, c.names].map((label) => (
                <th
                  key={label}
                  scope="col"
                  className="bg-surface/70 px-3 py-2.5 text-start text-xs font-semibold text-ink-3 first:rounded-s-xl"
                >
                  {label}
                </th>
              ))}
              <th scope="col" className="rounded-e-xl bg-surface/70">
                <span className="sr-only">{c.actions}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="transition-colors *:border-b *:border-line *:p-3 *:text-sm last:*:border-0 hover:bg-tint-2/70">
                <th scope="row" className="text-start font-bold wrap-anywhere">
                  <span className="flex items-center gap-3">
                    <CardMini card={r.card} />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      {r.title}
                      <span className="text-xs font-normal text-ink-3">{r.template}</span>
                    </span>
                  </span>
                </th>
                <td>{r.occasion}</td>
                <td className="text-ink-2">{r.date}</td>
                <td>
                  <Badge tone={r.tone}>{r.status}</Badge>
                </td>
                <td className="font-semibold">{r.views}</td>
                <td className="text-ink-2">
                  <span dir="ltr">{r.names}</span>
                </td>
                <td>
                  <Actions row={r} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="flex flex-col gap-3.5 @min-[760px]:hidden">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-col gap-2.5 rounded-2xl bg-white px-3.5 py-3">
            <div className="flex items-center gap-3">
              <CardMini card={r.card} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <b className="text-sm wrap-anywhere">{r.title}</b>
                <span className="text-xs text-ink-3">
                  {[r.occasion, r.date].filter(Boolean).join(' · ')}
                </span>
                <span className="text-xs text-ink-3">
                  {c.names} <bdi dir="ltr">{r.names}</bdi>
                </span>
              </span>
              <span className="flex flex-col items-end gap-1">
                <Badge tone={r.tone}>{r.status}</Badge>
                <span className="text-[11px] text-ink-3">
                  {r.views} {S.viewsUnit}
                </span>
              </span>
            </div>
            <Actions row={r} />
          </li>
        ))}
      </ul>
    </>
  );
});
