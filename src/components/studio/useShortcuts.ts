import { useEffect, useRef } from 'react';
import type { Layer } from '@/lib/studio';
import { selected, useEditorApi } from './store';

export function useShortcuts(flush: () => Promise<boolean>) {
  const store = useEditorApi();
  const clipboard = useRef<Layer | null>(null);
  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      const s = store.getState();
      if (s.busy || e.isComposing) return;
      if (e.key === 'Escape') {
        if (s.preview) s.ui({ preview: false });
        else if (s.tour >= 0) s.ui({ tour: -1 });
        else if (s.drawer) s.ui({ drawer: '' });
        else s.ui({ id: '' });
        return;
      }
      if (s.preview || s.tour >= 0) return;
      const cmd = e.metaKey || e.ctrlKey,
        key = e.key.toLowerCase();
      if (cmd && key === 's') {
        e.preventDefault();
        void flush();
        return;
      }
      if (e.target instanceof HTMLElement && (e.target.closest('input,textarea,select') || e.target.isContentEditable)) return;
      if (cmd && (key === 'z' || key === 'y')) {
        e.preventDefault();
        s.history(e.shiftKey || key === 'y');
        return;
      }
      if (s.desktop) return;
      const l = selected(s);
      if (cmd && key === 'c' && l && !window.getSelection()?.toString()) {
        e.preventDefault();
        clipboard.current = l;
        return;
      }
      const copy = key === 'v' ? clipboard.current : key === 'd' ? l : null;
      if (cmd && copy) {
        e.preventDefault();
        s.add(copy.kind, { ...copy, y: Math.min(660, copy.y + 26) });
        return;
      }
      if (!l || l.locked || l.hidden) return;
      if (key === 'delete') {
        e.preventDefault();
        s.remove();
        return;
      }
      const step = e.shiftKey ? 10 : 1;
      const dx = key === 'arrowright' ? step : key === 'arrowleft' ? -step : 0;
      const dy = key === 'arrowdown' ? step : key === 'arrowup' ? -step : 0;
      if (dx || dy) {
        e.preventDefault();
        s.update(l, { x: Math.min(360 - l.w, Math.max(0, l.x + dx)), y: Math.min(660, Math.max(0, l.y + dy)) });
      }
    }
    window.addEventListener('keydown', keyboard);
    return () => window.removeEventListener('keydown', keyboard);
  }, [store, flush]);
}
