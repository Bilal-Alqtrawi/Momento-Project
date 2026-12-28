'use client';

import { useEffect, useRef, useState } from 'react';
import { isLite } from './lite';

/**
 * حالة ظهور العنصر على الشاشة، للحركات اللي بتشتغل مع النزول بالصفحة.
 *  - 'idle': قبل ما يشتغل الـ JS (أو إذا ما اشتغل)، المحتوى ظاهر عادي.
 *  - 'hidden': العنصر لسا تحت الشاشة، مخفي ومستني.
 *  - 'shown': وصل للشاشة، الحركة بتشتغل مرة وحدة بس.
 * إذا العنصر ظاهر أصلاً لما الصفحة تفتح، أو الجهاز طالب تقليل الحركة أو ضعيف (lite.ts)، بيضل ظاهر بدون حركة.
 * استعملوا القيمة كـ data-reveal على الأب، والأبناء بـ group-data-[reveal=hidden]:...
 */
export function useReveal<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [state, setState] = useState<'idle' | 'hidden' | 'shown'>('idle');

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (isLite() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // القياس جوا سكشن مؤجّل (Deferred) بيجبر المتصفح يحسبه، فبنقيس السكشن نفسه أول
    const line = window.innerHeight * 0.85;
    const deferred = el.closest('[data-deferred]');
    if (!(deferred && deferred.getBoundingClientRect().top >= line) && el.getBoundingClientRect().top < line) return;

    setState('hidden');
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setState('shown');
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return { ref, state };
}
