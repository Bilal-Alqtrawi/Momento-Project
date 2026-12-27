'use client';

import { useEffect, useState } from 'react';
import { InvitationExperience } from '@/components/invitation/InvitationExperience';
import { sampleInvitation } from '@/lib/samples';
import { DEMO_ESCAPE, DEMO_MESSAGE, DEMO_PAINTED, DEMO_READY, type DemoData } from './demo';
import { useAutoTour } from './useAutoTour';

/** أكتر من هيك بنعرض الدعوة زي ما هي */
const PAINT_LIMIT_MS = 6000;

/** عرض تلقائي للدعوة بيعيد نفسه، بصفحة لحالها أو جوّا نافذة المعاينة (وقتها الدرجة والأسماء بيوصلوا من النافذة) */
export function DemoStage({ slug, shadeId, eventAt }: { slug: string; shadeId?: string; eventAt: string }) {
  const [data, setData] = useState<Partial<DemoData>>({ shadeId });
  const [loop, setLoop] = useState(0);
  const run = `${data.run ?? 0}-${loop}`;
  useAutoTour({ run, nudge: `${data.names?.bride ?? ''}|${data.names?.groom ?? ''}`, onEnd: () => setLoop((n) => n + 1) });

  useEffect(() => {
    const toParent = (type: string) => window.parent !== window && window.parent.postMessage({ type }, window.location.origin);
    const onMessage = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === DEMO_MESSAGE) setData(e.data.data);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog[open]')) toParent(DEMO_ESCAPE);
    };
    window.addEventListener('message', onMessage);
    window.addEventListener('keydown', onKey);
    if (window.parent !== window) document.documentElement.classList.add('scrollbar-none');
    toParent(DEMO_READY);
    let frame = 0;
    const startedAt = performance.now();
    const painted = () => {
      const waiting = document.querySelector('canvas[data-scene]:not([data-drawn])') || document.fonts.status === 'loading';
      if (waiting && performance.now() - startedAt < PAINT_LIMIT_MS) frame = requestAnimationFrame(painted);
      else toParent(DEMO_PAINTED);
    };
    frame = requestAnimationFrame(painted);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('message', onMessage);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div
      // روابط الموقع (تذييل الدعوة) ما بتفتح جوّا الإطار الصغير
      onClickCapture={(e) => {
        if (window.parent === window) return;
        const link = (e.target as Element).closest('a');
        if (link && link.target !== '_blank' && !link.hasAttribute('download') && !link.hash) e.preventDefault();
      }}
    >
      <InvitationExperience key={run} preview guestLine={null} inv={sampleInvitation({ slug, shadeId: data.shadeId, names: data.names, eventAt })} />
    </div>
  );
}
