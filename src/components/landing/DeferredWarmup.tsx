'use client';

import { useEffect } from 'react';

/** أكتر من هيك ما بنستنى "فراغ" المعالج */
const IDLE_LIMIT_MS = 200;
/** الزائر بينزل: بنوقف لحد ما يهدا هالقد، عشان التجهيز ما يزاحم النزول */
const QUIET_MS = 350;
/** إذا الخطوط تأخرت (نت ضعيف) بنكمّل بدونها */
const FONTS_LIMIT_MS = 2500;

/**
 * خطوط السكاشن السفلية قبل ما تنحسب: وصول أي خط بيعيد ترتيب كل اللي انحسب من الصفحة.
 * النص فيه حرف من كل ملف: عربي، لاتيني، و ₪ (بملف لحاله).
 */
function loadFonts() {
  const root = getComputedStyle(document.documentElement);
  const faces = [
    ...[400, 500, 600, 700].map((weight) => `${weight} 1rem ${root.getPropertyValue('--font-plex')}`),
    ...[600, 700, 800].map((weight) => `${weight} 1rem ${root.getPropertyValue('--font-alexandria')}`),
  ];
  const ready = Promise.allSettled(faces.map((face) => document.fonts.load(face, 'دa₪')));
  return Promise.race([ready, new Promise((resolve) => window.setTimeout(resolve, FONTS_LIMIT_MS))]);
}

/**
 * بعد ما تفتح الصفحة: بيجهّز السكاشن المؤجّلة (Deferred) وحدة وحدة بوقت فراغ المعالج.
 * هيك أول نزول بالصفحة سلس، والروابط بتوصل لمكانها لأن الارتفاعات صارت حقيقية.
 */
export function DeferredWarmup() {
  useEffect(() => {
    const waiting = [...document.querySelectorAll<HTMLElement>('[data-deferred]')];
    const idle = (run: () => void) => window.requestIdleCallback?.(run, { timeout: IDLE_LIMIT_MS }) ?? window.setTimeout(run, 60);
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    let task = 0;
    let frame = 0;

    let pause = 0;
    let scrolledAt = -QUIET_MS;
    const onScroll = () => (scrolledAt = performance.now());
    window.addEventListener('scroll', onScroll, { passive: true });

    const next = () => {
      const quiet = performance.now() - scrolledAt;
      if (quiet < QUIET_MS) {
        pause = window.setTimeout(next, QUIET_MS - quiet);
        return;
      }
      const section = waiting.shift();
      if (!section) {
        window.removeEventListener('scroll', onScroll);
        return;
      }
      section.style.contentVisibility = 'visible';
      // بيضل محسوب: إرجاعه للتأجيل كان يقطّع أول نزول. والسكشن اللي بعده بإطار ثاني
      frame = requestAnimationFrame(() => (task = idle(next)));
    };
    let stopped = false;
    // بدون انتظار حدث load (صور الصفحة): الزائر المستعجل بينزل قبله
    void loadFonts().then(() => stopped || (task = idle(next)));
    return () => {
      stopped = true;
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(pause);
      cancelAnimationFrame(frame);
      cancel(task);
      waiting.length = 0;
    };
  }, []);
  return null;
}
