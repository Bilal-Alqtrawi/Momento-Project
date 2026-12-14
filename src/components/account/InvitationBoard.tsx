'use client';

import { MEMORY_ENABLED } from '@/lib/features';
import { useSearchParams } from 'next/navigation';
import { memo, useId, useMemo, useRef } from 'react';
import { Tabs, type TabItem } from '@/components/ui';
import { ACCOUNT } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { InvitationCard as Card } from '@/lib/types';
import { cardTitle, TAB_OF, type BoardTab } from './cardState';
import { InvitationSort } from './InvitationSort';
import { BoardAlerts } from './BoardAlerts';
import { NavIcon } from './NavIcon';
import { useFilters, useSearchTerms, normalizeSearch } from './PanelState';
import { InvitationCard } from './InvitationCard';
import { BOARD_ID, selectBoardTab } from './boardTab';

type TabValue = 'all' | BoardTab;

const TABS: TabValue[] = ['all', 'published', 'trial', 'drafts', 'weddingDay'];
if (MEMORY_ENABLED) TABS.push('memory');

const CardItem = memo(InvitationCard);
const Alerts = memo(BoardAlerts);
function eventOrder(card: Card) {
  return card.eventAt ? Date.parse(card.eventAt) : Infinity;
}

export function InvitationBoard({ cards, settings, now }: { cards: Card[]; settings: Settings; now: number }) {
  const s = ACCOUNT.ar;
  const panelId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [{ query, sort }, update] = useFilters('board');
  const setQuery = (query: string) => update({ query });
  const param = useSearchParams().get('tab');
  const tab = TABS.find((v) => v === param) ?? 'all';

  const terms = useSearchTerms(query);
  const indexed = useMemo(
    () =>
      cards.map((card) => ({
        card,
        names: normalizeSearch([cardTitle(card), card.bride.en, card.groom.en].join(' ')),
        updated: Date.parse(card.updatedAt),
        event: eventOrder(card),
      })),
    [cards],
  );
  const ordered = useMemo(
    () =>
      [...indexed].sort((a, b) => {
        const updated = b.updated - a.updated;
        if (sort === 'event') return a.event - b.event || updated;
        if (sort === 'latest') {
          if (!a.card.eventAt || !b.card.eventAt) return Number(Boolean(b.card.eventAt)) - Number(Boolean(a.card.eventAt)) || updated;
          return b.event - a.event || updated;
        }
        return updated;
      }),
    [indexed, sort],
  );
  const { matches, groups } = useMemo(() => {
    const matches = ordered.filter(({ names }) => terms.every((term) => names.includes(term))).map((row) => row.card);
    const groups: Record<BoardTab, Card[]> = { published: [], trial: [], drafts: [], weddingDay: [], memory: [] };
    for (const card of matches) groups[TAB_OF[card.status]].push(card);
    return { matches, groups };
  }, [ordered, terms]);
  const inTab = (v: TabValue) => (v === 'all' ? matches : groups[v]);
  const items: TabItem<TabValue>[] = TABS.map((v) => ({ value: v, label: s.tabs[v], count: inTab(v).length }));
  const visible = inTab(tab);

  function pick(v: TabValue) {
    selectBoardTab(v);
  }

  const tabs = { items, value: tab, onChange: pick, label: s.tabs.tablistLabel };

  return (
    <div id={BOARD_ID} className="flex min-w-0 scroll-mt-6 flex-col gap-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2.5">
          <label className="flex min-h-11 min-w-0 flex-[1_1_18rem] items-center gap-2 rounded-xl border border-line bg-white px-3 text-ink-3 transition-colors hover:border-plum/30 focus-within:border-plum focus-within:ring-2 focus-within:ring-plum/10 max-sm:basis-full">
            <NavIcon d="M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6" />
            <input
              ref={input}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحثوا باسم العروس أو العريس"
              aria-label="البحث في الدعوات"
              className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none! placeholder:text-ink-3 sm:text-sm"
            />
          </label>
          <InvitationSort value={sort} onChange={(sort) => update({ sort })} />
          <Alerts cards={cards} settings={settings} now={now} />
        </div>
        <Tabs {...tabs} variant="board" panelId={panelId} />
      </div>
      <span role="status" className="sr-only">
        {s.tabs[tab]} · عدد النتائج {visible.length}
      </span>
      <div id={panelId} role="tabpanel" aria-labelledby={`${panelId}-${tab}`}>
        {tab === 'memory' && (
          <aside className="mb-4 rounded-2xl border border-plum/10 bg-white px-5 py-4">
            <h2 className="font-bold text-plum">بعد المناسبة، نفس الرابط يصير صفحة ذكرى</h2>
            <p className="mt-1 text-sm leading-7 text-ink-2">
              في اليوم التالي للمناسبة، تتحوّل دعوتكم المدفوعة تلقائيًا إلى ذكرى لمدة سنة من تاريخ المناسبة دون تكلفة إضافية. شاركوا حتى{' '}
              {settings.maxMemoryPhotos} صورة ورسالة شكر مع كل من يملك الرابط. تمديد سنة إضافية اختياري مقابل{' '}
              {settings.memoryExtensionPrice} {settings.currency}.
            </p>
          </aside>
        )}
        {visible.length === 0 ? (
          <div key={tab} className="board-result flex flex-col items-center gap-3 rounded-[20px] border border-line bg-white px-4 py-10">
            <p className="text-sm text-ink-2">{terms.length ? 'لا توجد دعوات مطابقة في هذا التبويب' : s.board.emptyTab}</p>
            <button
              type="button"
              className="rounded-xl bg-tint px-4 py-2.5 text-sm font-semibold text-plum hover:bg-rose"
              onClick={() => {
                if (!matches.length) {
                  setQuery('');
                  input.current?.focus();
                  return;
                }
                pick('all');
                document.getElementById(`${panelId}-all`)?.focus();
              }}
            >
              {!matches.length ? 'مسح البحث' : terms.length ? 'عرض كل النتائج' : s.stats.all}
            </button>
          </div>
        ) : (
          <ul key={tab} className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-4 lg:gap-5">
            {visible.map((card, index) => (
              <li
                key={card.id}
                className="board-result @container grid min-w-0 only:col-span-full"
                style={{ animationDelay: `${Math.min(index, 4) * 20}ms` }}
              >
                <CardItem card={card} settings={settings} now={now} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
