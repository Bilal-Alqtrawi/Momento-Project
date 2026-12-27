'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { UI } from '@/lib/i18n';
import type { SampleNames } from '@/lib/samples';
import { previewOf } from './TemplateArt';
import { DEMO_ESCAPE, DEMO_MESSAGE, DEMO_PAINTED, DEMO_READY } from './demo';

/** مقاس جوال حقيقي، وبيتصغّر على عرض الأب */
const WIDTH = 390;
const HEIGHT = 731;
/** النافذة وصورة الغلاف بيظهروا أول، وبعدها بيبلّش تحميل الدعوة الحيّة عشان ما تزاحمهم */
const FRAME_DELAY_MS = 320;

/** القالب قابل للتجربة: الضغطة بتفتح الدعوة، وبتتمرر من جوّا */
export function DemoFrame({ slug, shadeId, names, title, replayLabel, background, onEscape }: { slug: string; shadeId: string; names: SampleNames; title: string; replayLabel: string; background: string; onEscape: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  /** ضغطة على صورة الغلاف قبل ما تجهز الدعوة: بتنفتح أول ما تجهز */
  const tapped = useRef(false);
  const [firstShade] = useState(shadeId);
  const [scale, setScale] = useState(0);
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [painted, setPainted] = useState(false);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / WIDTH);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === DEMO_READY) setReady(true);
      if (e.data?.type === DEMO_PAINTED) {
        setPainted(true);
        if (tapped.current) frame.current?.contentDocument?.querySelector<HTMLButtonElement>(`button[aria-label="${UI.ar.openInvite}"]`)?.click();
      }
      if (e.data?.type === DEMO_ESCAPE) onEscape();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onEscape]);

  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), FRAME_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const { bride, groom } = names;
  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ type: DEMO_MESSAGE, data: { shadeId, names: { bride, groom }, run } }, window.location.origin);
  }, [ready, shadeId, bride, groom, run]);

  return (
    <div className="flex w-full flex-col items-center gap-1 md:max-w-[calc((90dvh-7rem)*0.533)]">
      <div ref={box} dir="ltr" onClick={() => (tapped.current = true)} className="relative w-full overflow-hidden rounded-xl shadow-card ring-1 ring-ink/10" style={{ aspectRatio: `${WIDTH} / ${HEIGHT}`, background }}>
        {/* صورة أول لقطة (الدرجة الأولى) بتطلع فوراً، والدعوة الحيّة بتظهر فوقها لما تنرسم */}
        {shadeId === firstShade && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewOf(slug)} alt="" width={576} height={1080} fetchPriority="high" className="absolute inset-0 size-full object-cover" />
        )}
        {mounted && (
          <iframe
            ref={frame}
            title={title}
            src={`/templates/${slug}/demo?shade=${firstShade}`}
            className={cn('absolute start-0 top-0 block origin-top-left border-0 transition-opacity duration-300', !painted && 'pointer-events-none opacity-0')}
            style={{ width: WIDTH, height: HEIGHT, transform: `scale(${scale})` }}
          />
        )}
      </div>
      <button type="button" onClick={() => setRun((n) => n + 1)} className="min-h-9 cursor-pointer rounded-full px-4 text-xs font-semibold text-plum hover:bg-tint">
        ↺ {replayLabel}
      </button>
    </div>
  );
}
