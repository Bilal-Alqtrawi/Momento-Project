import { useEffect, useRef } from 'react';
import { UI } from '@/lib/i18n';

/** الغلاف بيضل هالقد قبل ما ينفتح لحاله */
const COVER_MS = 3000;
/** وقت حركة الفتح قبل ما يبلّش التمرير */
const OPENING_MS = 4500;
/** بكسل بالثانية: سرعة بتسمح للزائر يقرا */
const SPEED = 110;
/** الوقفة على آخر الدعوة قبل الإعادة */
const END_MS = 3500;

/**
 * عرض تلقائي للدعوة: الغلاف بينفتح، الصفحة بتتمرر لآخرها، وبعدها onEnd.
 * أول لمسة أو تمرير من الزائر بتوقفه، وبيرجع مع run جديد. ومع "تقليل الحركة" ما بيشتغل.
 * nudge: لما يتغيّر (الزائر بيكتب اسمه) عدّ الغلاف بيبلّش من جديد.
 */
export function useAutoTour({ run, nudge, onEnd }: { run: string; nudge: string; onEnd: () => void }) {
  const stoppedRun = useRef<string | null>(null);
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  }, [onEnd]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [run]);

  useEffect(() => {
    if (stoppedRun.current === run || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    let frame = 0;

    const halt = () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
    const stop = () => {
      stoppedRun.current = run;
      halt();
    };

    function scroll() {
      let top = window.scrollY;
      let last = performance.now();
      const step = (now: number) => {
        // فراغ طويل = التبويب كان بالخلفية
        top += (Math.min(now - last, 100) / 1000) * SPEED;
        last = now;
        window.scrollTo({ top, behavior: 'instant' });
        if (top < document.documentElement.scrollHeight - window.innerHeight) frame = requestAnimationFrame(step);
        else timer = window.setTimeout(() => end.current(), END_MS);
      };
      frame = requestAnimationFrame(step);
    }

    const cover = () => document.querySelector<HTMLButtonElement>(`button[aria-label="${UI.ar.openInvite}"]`);
    if (cover()) {
      timer = window.setTimeout(() => {
        cover()?.click();
        timer = window.setTimeout(scroll, OPENING_MS);
      }, COVER_MS);
    } else scroll();

    const events = ['pointerdown', 'wheel', 'touchstart', 'keydown'] as const;
    events.forEach((type) => window.addEventListener(type, stop, { passive: true }));
    return () => {
      halt();
      events.forEach((type) => window.removeEventListener(type, stop));
    };
  }, [run, nudge]);
}
