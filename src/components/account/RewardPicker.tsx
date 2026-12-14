'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { ACCOUNT } from '@/lib/i18n';
import { requestReward } from '@/lib/actions/account';
import type { RewardKind } from '@/lib/mock';
import { SectionCard } from './SectionCard';

const S = ACCOUNT.ar.points;

const OPTIONS: { id: RewardKind; title: string; desc: string; icon: string }[] = [
  { id: 'freeInvitation', title: S.freeTitle, desc: S.freeDesc, icon: 'M3 7l9 6 9-6M3 7h18v12H3z' },
  { id: 'cash', title: S.cashTitle, desc: '', icon: 'M3 7h18v10H3zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z' },
];

/** اختيار المكافأة + زر الاستبدال. تحت الحد الزر مقفول ومكتوب عليه الباقي */
export function RewardPicker({
  points,
  threshold,
  cashLabel,
}: {
  points: number;
  threshold: number;
  /** مبلغ المكافأة المالية جاهز للعرض، مثلاً "60 ₪" */
  cashLabel: string;
}) {
  const notify=useToast();
  const [kind, setKind] = useState<RewardKind>('freeInvitation');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const groupId = useId();
  const refs = useRef<Partial<Record<RewardKind, HTMLButtonElement | null>>>({});

  const locked = points < threshold;
  const left = Math.max(0, threshold - points);

  function pick(next: RewardKind) {
    setKind(next);
    refs.current[next]?.focus();
  }

  // أسهم الكيبورد بين الخيارات. الصفحة RTL، فالسهم لليسار بيروح للي على اليسار (المكافأة المالية)
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step: Record<string, number> = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 };
    const delta = step[e.key];
    if (!delta) return;
    e.preventDefault();
    const i = OPTIONS.findIndex((o) => o.id === kind);
    const n = OPTIONS.length;
    pick(OPTIONS[(i + delta + n) % n].id);
  }

  async function redeem() {
    setBusy(true);
    try {
      await requestReward(kind);
      setDone(true);
    } catch {
      notify('تعذّر استبدال النقاط. تحققوا من الرصيد وحاولوا مجددًا.',true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SectionCard aria-labelledby={`${groupId}-title`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={`${groupId}-title`} className="text-lg font-semibold">
          {S.rewardsTitle}
        </h2>
        <span className="text-[13px] text-ink-3">{S.rewardsHint(threshold)}</span>
      </div>

      <div role="radiogroup" aria-label={S.rewardsLabel} onKeyDown={onKeyDown} className="grid grid-cols-2 gap-3.5">
        {OPTIONS.map((o) => {
          const on = kind === o.id;
          return (
            <button
              key={o.id}
              ref={(el) => {
                refs.current[o.id] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              id={`${groupId}-${o.id}`}
              onClick={() => pick(o.id)}
              className={cn(
                'flex items-center gap-3.5 rounded-[18px] border-2 p-4 text-start transition max-sm:flex-col max-sm:justify-start max-sm:gap-1 max-sm:p-3 max-sm:text-center',
                on ? 'border-plum bg-tint-2' : 'border-line-strong bg-white',
              )}
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-tint max-sm:hidden">
                <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-plum">
                  <path d={o.icon} />
                </svg>
              </span>
              <span className="flex flex-col gap-0.5">
                <b className="text-base text-ink">{o.title}</b>
                <span className="text-[13px] text-ink-3">{o.id === 'cash' ? S.cashDesc(cashLabel) : o.desc}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant={locked ? 'neutral' : 'primary'} disabled={locked || busy} onClick={redeem}>
          {locked ? S.redeemLocked(threshold, left) : S.redeem(threshold)}
        </Button>
        {done && (
          <p role="status" className="text-sm font-semibold text-success">
            {S.redeemed}
          </p>
        )}
      </div>
    </SectionCard>
  );
}
