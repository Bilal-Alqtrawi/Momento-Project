import { useEffect, useRef } from 'react';
import { UI } from '@/lib/i18n';

// التاني غلاف دعوات المحرر المتقدم (DesignedInvite)
const COVER = [UI.ar, UI.en].map((ui) => `button[aria-label="${ui.openInvite}"], [role="button"][aria-label="${ui.tap}"]`).join(', ');
/** الغلاف بيضل هالقد قبل ما ينفتح لحاله */
const COVER_MS = 5000;
/** وقت حركة الفتح قبل ما يبلّش التمرير */
const OPENING_MS = 4500;
/** بعد ضغطة الضيف: أقصر، عشان الحركة تكمّل من فتح الغلاف */
const TAP_OPENING_MS = 3400;
/** ضغطة مزدوجة على الغلاف ما بتلغي التمرير */
const DOUBLE_TAP_MS = 1000;
/** التمرير بيبلّش بهدوء، وبيهدى قبل آخر الدعوة بهالمسافة */
const EASE_IN_MS = 1500;
const EASE_OUT_PX = 160;
/** بكسل بالثانية: سرعة ثابتة بتسمح للزائر يقرا، فالمدة على قد تفاصيل الدعوة */
const SPEED = 170;
/** الوقفة على آخر الدعوة قبل الإعادة */
const END_MS = 3500;

/**
 * عرض تلقائي للدعوة: الغلاف بينفتح، الصفحة بتتمرر لآخرها، وبعدها onEnd.
 * أول لمسة أو تمرير من الزائر بتوقفه، وبيرجع مع run جديد. ومع "تقليل الحركة" ما بيشتغل.
 * nudge: لما يتغيّر (الزائر بيكتب اسمه) عدّ الغلاف بيبلّش من جديد.
 * waitForTap: الغلاف بيستنى ضغطة الزائر، ومعها بيبلّش التمرير. ضغطة حقيقية = المتصفح بيسمح بالموسيقى.
 */
export function useAutoTour({ run, nudge = '', onEnd, waitForTap = false }: { run: string; nudge?: string; onEnd?: () => void; waitForTap?: boolean }) {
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
    let waiting = waitForTap;
    let openedAt = -Infinity;
    const openByTap = (e: MouseEvent) => {
      if (!waiting || !(e.target as Element).closest(COVER)) return;
      waiting = false;
      openedAt = performance.now();
      timer = window.setTimeout(scroll, TAP_OPENING_MS);
    };
    const stop = (e: Event) => {
      // قبل فتح الغلاف ما في إشي يتوقف
      if (waiting || (e.type !== 'wheel' && performance.now() - openedAt < DOUBLE_TAP_MS)) return;
      // كتم الموسيقى ما بيوقف العرض
      if (e.target instanceof Element && e.target.closest('[data-keep-tour]')) return;
      stoppedRun.current = run;
      halt();
    };

    function scroll() {
      let top = window.scrollY;
      let last = performance.now();
      let ramp = 0;
      const step = (now: number) => {
        // فراغ طويل = التبويب كان بالخلفية
        const elapsed = Math.min(now - last, 100);
        ramp = Math.min(1, ramp + elapsed / EASE_IN_MS);
        const rest = document.documentElement.scrollHeight - window.innerHeight - top;
        const ease = Math.min(ramp * ramp * (3 - 2 * ramp), Math.max(0.15, rest / EASE_OUT_PX));
        top += (elapsed / 1000) * SPEED * ease;
        last = now;
        window.scrollTo({ top, behavior: 'instant' });
        if (top < document.documentElement.scrollHeight - window.innerHeight) frame = requestAnimationFrame(step);
        else timer = window.setTimeout(() => end.current?.(), END_MS);
      };
      frame = requestAnimationFrame(step);
    }

    const cover = () => document.querySelector<HTMLElement>(COVER);
    if (waitForTap) window.addEventListener('click', openByTap, true);
    else if (cover()) {
      timer = window.setTimeout(() => {
        cover()?.click();
        timer = window.setTimeout(scroll, OPENING_MS);
      }, COVER_MS);
    } else scroll();

    const events = ['pointerdown', 'wheel', 'touchstart', 'keydown'] as const;
    events.forEach((type) => window.addEventListener(type, stop, { passive: true }));
    return () => {
      halt();
      window.removeEventListener('click', openByTap, true);
      events.forEach((type) => window.removeEventListener(type, stop));
    };
  }, [run, nudge, waitForTap]);
}
