'use client';

import { useEffect, useRef, useState } from 'react';
import type { Invitation } from '@/lib/types';
import { PREVIEW_MESSAGE, PREVIEW_READY, type PreviewData } from './preview';

const SIZES = { phone: { width: 390, height: 760 }, desktop: { width: 1280, height: 820 } };

/**
 * معاينة الدعوة داخل iframe، فبتاخد مقاسات الجوال أو الكمبيوتر الحقيقية.
 * البيانات بتوصلها مباشرة بـ postMessage بدون انتظار الحفظ.
 */
export function PreviewFrame({
  id,
  data,
  device,
}: {
  id: string;
  data: PreviewData;
  device: keyof typeof SIZES;
}) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const latest = useRef(data);
  const [scale, setScale] = useState(0);
  const size = SIZES[device];

  const send = () => frame.current?.contentWindow?.postMessage({ type: PREVIEW_MESSAGE, data: latest.current }, window.location.origin);

  useEffect(() => {
    latest.current = data;
    send();
  }, [data]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.source === frame.current?.contentWindow && e.data?.type === PREVIEW_READY) send();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / size.width, el.clientHeight / size.height));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [size.width, size.height]);

  return (
    <div ref={box} className="relative flex min-h-0 w-full flex-1 items-center justify-center">
      <div dir="ltr" className="overflow-hidden rounded-[28px] bg-white shadow-phone" style={{ width: size.width * scale, height: size.height * scale }}>
        <iframe
          ref={frame}
          title="معاينة الدعوة"
          src={`/preview/${id}`}
          className="block origin-top-left border-0"
          style={{ width: size.width, height: size.height, transform: `scale(${scale})` }}
        />
      </div>
    </div>
  );
}

export type { Invitation };
