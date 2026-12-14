import { createContext, useContext, useState, type ReactNode } from 'react';
import { createStore, useStore } from 'zustand';
import { layer, type Design, type Face, type Kind, type Layer } from '@/lib/studio';
import type { Invitation, Lang } from '@/lib/types';

type UI = {
  face: Face;
  tool: number;
  id: string;
  lang: Lang;
  desktop: boolean;
  guest: string;
  named: boolean;
  preview: boolean;
  busy: boolean;
  error: string;
  tour: number;
  drawer: string;
};
type State = UI & {
  inv: Invitation;
  canUndo: boolean;
  canRedo: boolean;
  ui: (patch: Partial<UI>) => void;
  patch: (patch: Partial<Invitation>) => void;
  design: (patch: Partial<Design>) => void;
  update: (l: Layer, p: Partial<Layer>) => void;
  add: (kind: Kind, extra?: Partial<Layer>) => void;
  remove: () => void;
  history: (redo?: boolean) => void;
};
export const selected = (s: State) => s.inv.design!.layers.find((l) => l.id === s.id && l.face === s.face);
export function createEditorStore(initial: Invitation) {
  const past: Invitation[] = [],
    future: Invitation[] = [];
  return createStore<State>()((set, get) => {
    function patch(p: Partial<Invitation>) {
      const { inv } = get();
      if (past.length >= 50) past.shift();
      past.push(inv);
      future.length = 0;
      set({ inv: { ...inv, ...p }, canUndo: true, canRedo: false });
    }
    function design(p: Partial<Design>) {
      patch({ design: { ...get().inv.design!, ...p } });
    }
    return {
      inv: initial,
      canUndo: false,
      canRedo: false,
      tool: initial.design!.blank ? 3 : 1,
      face: initial.design!.blank ? 'cover' : 'inside',
      id: 'insidebride',
      lang: 'ar',
      desktop: false,
      guest: 'الأستاذ أحمد وعائلته',
      named: true,
      preview: false,
      busy: false,
      error: '',
      tour: -1,
      drawer: '',
      ui: (p) => set(p),
      patch,
      design,
      history(redo = false) {
        const next = (redo ? future : past).pop();
        if (!next) return;
        (redo ? past : future).push(get().inv);
        set({ inv: next, canUndo: !!past.length, canRedo: !!future.length });
      },
      update(l, p) {
        const { layers } = get().inv.design!;
        const index = layers.findIndex((item) => item.id === l.id);
        if (index < 0) return;
        const next = layers.slice();
        next[index] = { ...layers[index], ...p };
        design({ layers: next });
      },
      add(kind, extra = {}) {
        const { inv, face } = get(),
          { layers } = inv.design!;
        if (layers.length >= 100) {
          set({ error: 'الحد 100 عنصر' });
          return;
        }
        const id = crypto.randomUUID();
        const item = {
          ...layer(kind, face, id, Math.min(605, 100 + layers.filter((l) => l.face === face).length * 38), kind === 'heading' ? 30 : 18),
          ...extra,
          id,
          face,
          locked: false,
          hidden: false,
        };
        design({ layers: [...layers, item] });
        set({ id, drawer: '' });
      },
      remove() {
        const l = selected(get());
        if (!l || l.locked) return;
        design({ layers: get().inv.design!.layers.filter((v) => v !== l) });
      },
    };
  });
}
type Store = ReturnType<typeof createEditorStore>;
const Context = createContext<Store | null>(null);
export function EditorProvider({ initial, children }: { initial: Invitation; children: ReactNode }) {
  const [store] = useState(() => createEditorStore(initial));
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function useEditorApi() {
  const store = useContext(Context);
  if (!store) throw Error('Missing EditorProvider');
  return store;
}
export function useEditor<T>(selector: (state: State) => T) {
  return useStore(useEditorApi(), selector);
}
export function useActions() {
  const { ui, patch, design, update, add, remove, history } = useEditorApi().getState();
  return {
    patch,
    design,
    update,
    add,
    remove,
    history,
    select: (id: string) => ui({ id }),
    setFace: (face: Face) => ui({ face }),
    setLang: (lang: Lang) => ui({ lang }),
    setGuest: (guest: string) => ui({ guest }),
    setNamed: (named: boolean) => ui({ named }),
    setDesktop: (desktop: boolean) => ui({ desktop }),
    setTool: (tool: number) => ui({ tool }),
    setPreview: (preview: boolean) => ui({ preview }),
    setBusy: (busy: boolean) => ui({ busy }),
    setError: (error: string) => ui({ error }),
    setTour: (tour: number) => ui({ tour }),
    openDrawer: (drawer: string) => ui({ drawer }),
  };
}
