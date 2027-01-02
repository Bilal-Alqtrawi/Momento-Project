'use client';

import { useId, useMemo } from 'react';
import { Tabs, type TabItem } from '@/components/ui';
import { MEMORY_ENABLED } from '@/lib/features';
import { ACCOUNT } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { InvitationCard } from '@/lib/types';
import { CARD_GRID } from '../cardGrid';
import { cardBadge, cardView, TAB_OF, type BoardTab } from '../cardState';
import { InvitationCover } from '../InvitationCover';
import { useFilters } from '../PanelState';

const S = ACCOUNT.ar;
type TabValue = 'all' | BoardTab;
const TABS: TabValue[] = ['all', 'published', 'trial', 'drafts', 'weddingDay', 'memory'];

/** المناسبات اللي خلصت اسمها "سابقة" طول ما صفحة الذكرى مخفية */
const tabLabel = (tab: TabValue) => (tab === 'memory' && !MEMORY_ENABLED ? S.tabs.past : S.tabs[tab]);

/** اختيار الدعوة بصفحة الضيوف، مع تصفية حسب حالتها */
export function GuestsPicker({ cards, settings, now }: { cards: InvitationCard[]; settings: Settings; now: number }) {
  const panelId = useId();
  const [{ tab }, update] = useFilters('guests');
  const groups = useMemo(() => {
    const result: Record<TabValue, InvitationCard[]> = { all: cards, published: [], trial: [], drafts: [], weddingDay: [], memory: [] };
    for (const card of cards) result[TAB_OF[card.status]].push(card);
    return result;
  }, [cards]);
  const items: TabItem<TabValue>[] = TABS.map((value) => ({ value, label: tabLabel(value), count: groups[value].length }));
  const visible = groups[tab];

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <Tabs items={items} value={tab} onChange={(tab) => update({ tab })} label={S.tabs.tablistLabel} variant="board" panelId={panelId} />
      <span role="status" className="sr-only">
        {tabLabel(tab)} · عدد النتائج {visible.length}
      </span>
      <div id={panelId} role="tabpanel" aria-labelledby={`${panelId}-${tab}`}>
        {visible.length === 0 ? (
          <div key={tab} className="board-result flex flex-col items-center gap-3 rounded-[20px] border border-line bg-white px-4 py-10">
            <p className="text-sm text-ink-2">{S.board.emptyTab}</p>
            <button
              type="button"
              className="rounded-xl bg-tint px-4 py-2.5 text-sm font-semibold text-plum hover:bg-rose"
              onClick={() => {
                update({ tab: 'all' });
                document.getElementById(`${panelId}-all`)?.focus();
              }}
            >
              {S.stats.all}
            </button>
          </div>
        ) : (
          <ul key={tab} className={CARD_GRID}>
            {visible.map((card, index) => (
              <li key={card.id} className="board-result min-w-0" style={{ animationDelay: `${Math.min(index, 4) * 20}ms` }}>
                <InvitationCover card={card} badge={cardBadge(cardView(card, settings, now))} href={`/account/i/${card.id}/guests`} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
