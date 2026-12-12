'use client';

import { useSearchParams } from 'next/navigation';
import { useId, useRef, useState } from 'react';
import { Tabs, type TabItem } from '@/components/ui';
import { ACCOUNT } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { InvitationCard as Card } from '@/lib/types';
import { cardTitle, TAB_OF, type BoardTab } from './cardState';
import { InvitationSort, type InvitationOrder } from './InvitationSort';
import { BoardAlerts } from './BoardAlerts';
import { NavIcon } from './NavIcon';
import { InvitationCard } from './InvitationCard';

type TabValue = 'all' | BoardTab;

const TABS: TabValue[] = ['all', 'published', 'trial', 'drafts', 'weddingDay', 'memory'];

function normalize(text: string) {
  return text.normalize('NFD').replace(/[\p{M}ـ]/gu, '').replace(/ى/g, 'ي').toLowerCase();
}

function eventOrder(card: Card) {
  return card.eventAt ? Date.parse(card.eventAt) : Infinity;
}

export function InvitationBoard({
  cards,
  settings,
  now,
  onDeleted,
}: {
  cards: Card[];
  settings: Settings;
  now: number;
  onDeleted: (id: string) => void;
}) {
  const s = ACCOUNT.ar;
  const panelId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<InvitationOrder>('updated');
  const param = useSearchParams().get('tab');
  const tab = TABS.find((v) => v === param) ?? 'all';

  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const matches = cards.filter((card) => {
    if (!terms.length) return true;
    const names = normalize([cardTitle(card), card.bride.en, card.groom.en].join(' '));
    return terms.every((term) => names.includes(term));
  });
  matches.sort((a, b) => {
    const updated = Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
    if (sort === 'event') return eventOrder(a) - eventOrder(b) || updated;
    if (sort === 'latest') {
      if (!a.eventAt || !b.eventAt) return Number(Boolean(b.eventAt)) - Number(Boolean(a.eventAt)) || updated;
      return eventOrder(b) - eventOrder(a) || updated;
    }
    return updated;
  });
  const groups: Record<BoardTab, Card[]> = { published: [], trial: [], drafts: [], weddingDay: [], memory: [] };
  for (const card of matches) groups[TAB_OF[card.status]].push(card);
  const inTab = (v: TabValue) => (v === 'all' ? matches : groups[v]);
  const items: TabItem<TabValue>[] = TABS.map((v) => ({ value: v, label: s.tabs[v], count: inTab(v).length }));
  const visible = inTab(tab);

  function pick(v: TabValue) {
    const url = new URL(window.location.href);
    if (v === 'all') url.searchParams.delete('tab');
    else url.searchParams.set('tab', v);
    // بدون طلب جديد للخادم، و useSearchParams بيتحدّث لحاله
    window.history.replaceState(null, '', url);
  }

  const tabs = { items, value: tab, onChange: pick, label: s.tabs.tablistLabel };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2.5">
          <label className="flex min-h-11 min-w-0 flex-[1_1_18rem] items-center gap-2 rounded-xl border border-line bg-white px-3 text-ink-3 transition-colors hover:border-plum/30 focus-within:border-plum focus-within:ring-2 focus-within:ring-plum/10 max-sm:basis-full">
            <NavIcon d="M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6" />
            <input ref={input} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحثوا باسم العروس أو العريس" aria-label="البحث في الدعوات" className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none! placeholder:text-ink-3 sm:text-sm" />
          </label>
          <InvitationSort value={sort} onChange={setSort} />
          <BoardAlerts cards={cards} settings={settings} now={now} />
        </div>
        <Tabs {...tabs} variant="board" panelId={panelId} />
      </div>
      <span role="status" className="sr-only">{s.tabs[tab]} · عدد النتائج {visible.length}</span>
      <div id={panelId} role="tabpanel" aria-labelledby={`${panelId}-${tab}`}>
        {visible.length === 0 ? (
          <div key={tab} className="board-result flex flex-col items-center gap-3 rounded-[20px] border border-line bg-white px-4 py-10">
            <p className="text-sm text-ink-2">{terms.length ? 'لا توجد دعوات مطابقة في هذا التبويب' : s.board.emptyTab}</p>
            <button type="button" className="rounded-xl bg-tint px-4 py-2.5 text-sm font-semibold text-plum hover:bg-rose" onClick={() => {
              if (!matches.length) {
                setQuery('');
                input.current?.focus();
                return;
              }
              pick('all');
              document.getElementById(`${panelId}-all`)?.focus();
            }}>
              {!matches.length ? 'مسح البحث' : terms.length ? 'عرض كل النتائج' : s.stats.all}
            </button>
          </div>
        ) : (
          <ul key={tab} className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-4 lg:gap-5">
            {visible.map((card, index) => (
              <li key={card.id} className="board-result @container grid min-w-0 only:col-span-full" style={{ animationDelay: `${Math.min(index, 4) * 20}ms` }}>
                <InvitationCard card={card} settings={settings} now={now} onDeleted={onDeleted} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
