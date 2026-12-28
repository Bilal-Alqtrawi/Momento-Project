'use client';

import { useEffect } from 'react';
import { enterLite, isLite } from './lite';

/** إطار أبطأ من هيك = تقطيع بالعين (أقل من 40 إطار بالثانية) */
const SLOW_MS = 25;
/** فجوة أطول من هيك مش تقطيع: تبويب بالخلفية أو تحميل */
const GAP_MS = 400;
const SAMPLE = 45;
const SLOW_SHARE = 0.3;
/** بعد آخر حدث نزول بهالقد بيوقف القياس */
const SCROLL_END_MS = 150;

/**
 * بيشغّل الوضع الخفيف (data-lite على html) على الأجهزة الضعيفة، أو إذا النزول الفعلي طلع مقطّع.
 * القياس وقت النزول بس، وبيوقف نهائياً بعد عيّنتين سليمات.
 */
export function LiteMode() {
  useEffect(() => {
    if (isLite()) {
      enterLite();
      return;
    }
    let frame = 0;
    let last = 0;
    let scrolledAt = 0;
    let total = 0;
    let slow = 0;
    let passed = 0;
    let weak = false;

    const stop = () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
    const tick = (now: number) => {
      const gap = now - last;
      last = now;
      if (gap < GAP_MS) {
        total += 1;
        if (gap > SLOW_MS) slow += 1;
      }
      if (total >= SAMPLE) {
        weak ||= slow / total >= SLOW_SHARE;
        passed += 1;
        if (passed === 2 && !weak) return stop();
        total = slow = 0;
      }
      if (performance.now() - scrolledAt < SCROLL_END_MS) {
        frame = requestAnimationFrame(tick);
        return;
      }
      frame = 0;
      // التبديل بيعيد حساب الصفحة كلها مرة، فبيصير لما الزائر يوقف مش وهو نازل
      if (weak) {
        enterLite();
        stop();
      }
    };
    function onScroll() {
      scrolledAt = performance.now();
      if (frame) return;
      last = scrolledAt;
      frame = requestAnimationFrame(tick);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return stop;
  }, []);
  return null;
}
