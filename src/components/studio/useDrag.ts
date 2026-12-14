import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import type { Layer } from '@/lib/studio';
import { useEditorApi } from './store';

function snap(value: number, targets: number[]) {
  let distance = 6,
    result = value;
  for (const n of targets) {
    const gap = Math.abs(value - n);
    if (gap < distance) {
      result = n;
      distance = gap;
    }
  }
  return result;
}
export function useDrag() {
  const store = useEditorApi();
  const cancel = useRef<() => void>(() => {});
  useEffect(() => () => cancel.current(), []);
  return useCallback(
    (e: ReactPointerEvent<HTMLDivElement>, l: Layer) => {
      if (!e.isPrimary || e.button !== 0) return;
      cancel.current();
      const { inv, ui } = store.getState();
      ui({ id: l.id });
      if (l.locked) return;
      const node: HTMLDivElement = e.currentTarget,
        board = node.parentElement!,
        scale = 360 / board.getBoundingClientRect().width;
      const others = inv.design!.layers.filter((r) => r.face === l.face && !r.hidden && r !== l);
      const xs = [20, 180 - l.w / 2, 340 - l.w, ...others.flatMap((r) => [r.x, r.x + r.w - l.w])];
      const ys = others.map((r) => r.y).sort((a, b) => b - a);
      const lines = board.querySelectorAll<HTMLElement>('[data-guide]');
      const ox = e.clientX,
        oy = e.clientY;
      let x = l.x,
        y = l.y,
        frame = 0;
      const controller = new AbortController(),
        options = { signal: controller.signal };
      function draw() {
        frame = 0;
        node.style.transform = 'translate3d(' + (x - l.x) / scale + 'px,' + (y - l.y) / scale + 'px,0)';
        lines[0].style.left = (x === 180 - l.w / 2 ? 180 : x) / 3.6 + '%';
        lines[1].style.top = y / 6.8 + '%';
        lines[0].hidden = !xs.includes(x);
        lines[1].hidden = !ys.includes(y) && y !== 340;
      }
      function move(ev: PointerEvent) {
        if (ev.pointerId !== e.pointerId) return;
        const rawY = l.y + Math.round((ev.clientY - oy) * scale);
        const i = ys.findIndex((v) => v < rawY - 6);
        const equal = i >= 0 && i + 1 < ys.length ? 2 * ys[i] - ys[i + 1] : NaN;
        x = Math.max(0, Math.min(360 - l.w, snap(l.x + Math.round((ev.clientX - ox) * scale), xs)));
        y = Math.max(0, Math.min(660, snap(rawY, [equal, 340, ...ys])));
        if (!frame) frame = requestAnimationFrame(draw);
      }
      function stop() {
        controller.abort();
        cancelAnimationFrame(frame);
        node.style.transform = '';
        lines.forEach((v) => (v.hidden = true));
        if (node.hasPointerCapture(e.pointerId)) node.releasePointerCapture(e.pointerId);
        cancel.current = () => {};
      }
      cancel.current = stop;
      node.setPointerCapture(e.pointerId);
      node.addEventListener('pointermove', move, options);
      node.addEventListener(
        'pointerup',
        (ev) => {
          if (ev.pointerId !== e.pointerId) return;
          stop();
          const state = store.getState();
          if (state.inv === inv && (x !== l.x || y !== l.y)) state.update(l, { x, y });
        },
        options,
      );
      node.addEventListener('lostpointercapture', stop, options);
      node.addEventListener('pointercancel', stop, options);
      window.addEventListener(
        'keydown',
        (ev) => {
          if (ev.key === 'Escape') stop();
        },
        options,
      );
      window.addEventListener('blur', stop, options);
    },
    [store],
  );
}
