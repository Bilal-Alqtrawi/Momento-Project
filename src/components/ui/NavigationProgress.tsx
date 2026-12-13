'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

type Phase = 'idle' | 'loading' | 'done';

/**
 * شريط رفيع أعلى الصفحة بيبدأ لحظة الكبس على أي رابط داخلي، وبيكمل لما الصفحة الجديدة تجهز.
 * هيك المستخدم بيعرف فوراً إنه في إشي بصير، حتى لو الصفحة بطيئة.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [phase, setPhase] = useState<Phase>('idle');
  const safety = useRef<number | undefined>(undefined);
  const first = useRef(true);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest('a');
      if (!a || !a.href || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // نفس الصفحة أو قفزة لقسم فيها: ما في تنقّل
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      setPhase('loading');
      window.clearTimeout(safety.current);
      safety.current = window.setTimeout(() => setPhase('done'), 15000);
    }
    // capture: لأن Link بيلغي الحدث الافتراضي قبل ما يوصل للـ document
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.clearTimeout(safety.current);
    setPhase((p) => (p === 'loading' ? 'done' : p));
  }, [pathname, search]);

  useEffect(() => {
    if (phase !== 'done') return;
    const t = window.setTimeout(() => setPhase('idle'), 450);
    return () => window.clearTimeout(t);
  }, [phase]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-100 h-[3px]">
      <div
        className={cn(
          'nav-progress h-full bg-linear-to-l from-plum via-seal to-orange shadow-[0_0_12px] shadow-seal/50',
          phase === 'idle' && 'scale-x-0 opacity-0',
          phase === 'loading' && 'scale-x-[0.85] opacity-100 transition-transform duration-[8s] ease-[cubic-bezier(0.08,0.8,0.2,1)]',
          phase === 'done' && 'scale-x-100 opacity-0 transition-[transform,opacity] delay-[0ms,200ms] duration-200',
        )}
      />
    </div>
  );
}
