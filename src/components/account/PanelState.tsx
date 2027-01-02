'use client';

import { createContext, useContext, useState, useDeferredValue, useMemo, type ReactNode } from 'react';
import { createStore, useStore } from 'zustand';
import type { Occasion, TemplateStyle } from '@/lib/types';
import type { BoardTab } from './cardState';
import type { InvitationOrder } from './InvitationSort';

type Filters = {
  board: { query: string; sort: InvitationOrder };
  organizer: { query: string };
  guests: { tab: 'all' | BoardTab };
  gallery: { query: string; occasion: Occasion | 'all'; style: TemplateStyle | 'all' };
};
type Scope = keyof Filters;
type PanelState = Filters & { update: <K extends Scope>(scope: K, changes: Partial<Filters[K]>) => void };
export function createPanelStore() {
  return createStore<PanelState>()((set) => ({
    board: { query: '', sort: 'updated' },
    organizer: { query: '' },
    guests: { tab: 'all' },
    gallery: { query: '', occasion: 'all', style: 'all' },
    update: (scope, changes) => set((state) => ({ ...state, [scope]: { ...state[scope], ...changes } })),
  }));
}
const PanelContext = createContext<ReturnType<typeof createPanelStore> | null>(null);

// Filter state lives only as long as this account's layout. No guest data or balances.
export function PanelProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createPanelStore);
  return <PanelContext.Provider value={store}>{children}</PanelContext.Provider>;
}
export function useFilters<K extends Scope>(scope: K) {
  const store = useContext(PanelContext);
  if (!store) throw new Error('Missing PanelProvider');
  const filters = useStore(store, (s) => s[scope]);
  const update = useMemo(() => (changes: Partial<Filters[K]>) => store.getState().update(scope, changes), [store, scope]);
  return [filters, update] as const;
}
export function normalizeSearch(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\p{M}ـ]/gu, '')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .trim();
}
export function useSearchTerms(query: string) {
  const deferred = useDeferredValue(query);
  return useMemo(() => normalizeSearch(deferred).split(/\s+/).filter(Boolean), [deferred]);
}
