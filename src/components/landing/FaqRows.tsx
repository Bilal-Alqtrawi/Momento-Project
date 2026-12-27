'use client';

import { useRef, type MouseEvent, type ReactNode } from 'react';

const TIMING: KeyframeAnimationOptions = { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };

/**
 * حركة فتح الأسئلة: الترتيب بيتغيّر مرة وحدة، وبعدها كل إشي تحرّك بينزلق لمكانه بـ transform.
 * تحريك الارتفاع نفسه كان يعيد حساب الصفحة كل إطار ويقطّع على الأجهزة الضعيفة.
 * بدون JS أو مع "تقليل الحركة" الـ <details> بتفتح عادي.
 */
export function FaqRows({ className, children }: { className?: string; children: ReactNode }) {
  const running = useRef<Animation[]>([]);

  function onClick(e: MouseEvent<HTMLDivElement>) {
    const row = (e.target as Element).closest('summary')?.parentElement;
    if (!(row instanceof HTMLDetailsElement) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();

    const moving = [...e.currentTarget.children, ...following(e.currentTarget), ...following(e.currentTarget.closest('[data-deferred]'))];
    const tops = () => moving.map((el) => el.getBoundingClientRect().top);
    const before = tops();
    running.current.forEach((a) => a.cancel());
    // name بيسكّر السؤال المفتوح لحاله
    row.open = !row.open;
    let after = tops();
    // السؤال اللي تسكّر كان فوق الشاشة: السؤال المضغوط بيضل مكانه
    const at = moving.indexOf(row);
    if (after[at] < 0) {
      window.scrollBy({ top: after[at] - before[at], behavior: 'instant' });
      after = tops();
    }

    running.current = moving.flatMap((el, i) => {
      const shift = before[i] - after[i];
      return Math.abs(shift) < 1 ? [] : [el.animate([{ transform: `translateY(${shift}px)` }, { transform: 'none' }], TIMING)];
    });
    const answer = row.open && row.querySelector('p');
    if (answer) running.current.push(answer.animate([{ opacity: 0, transform: 'translateY(-0.5rem)' }, { opacity: 1, transform: 'none' }], TIMING));
  }

  return (
    <div onClick={onClick} className={className}>
      {children}
    </div>
  );
}

function following(el: Element | null) {
  const list: Element[] = [];
  for (let next = el?.nextElementSibling; next; next = next.nextElementSibling) list.push(next);
  return list;
}
