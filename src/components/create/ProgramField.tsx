'use client';

import { Button } from '@/components/ui';
import { PROGRAM_MAX } from '@/lib/draft';
import { EXAMPLES } from '@/lib/placeholders';
import type { L10n, ProgramItem } from '@/lib/types';

const SUGGESTIONS: L10n[] = [
  { ar: 'استقبال الضيوف', en: 'Welcome' },
  { ar: 'زفّة العروسين', en: 'Zaffa' },
  { ar: 'العشاء', en: 'Dinner' },
  { ar: 'قطع الكعكة', en: 'Cake cutting' },
];

/** نص ساعة بعد الفقرة اللي قبلها */
function later(time: string) {
  const [h, m] = time.split(':').map(Number);
  const total = (h * 60 + m + 30) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

const INPUT = 'min-h-11 min-w-0 rounded-xl border border-line-strong bg-white px-3 text-base text-ink placeholder:text-placeholder hover:border-plum/40 sm:text-[15px]';

/** برنامج الحفل: وقت ونص لكل فقرة. الفقرة الناقصة ما بتظهر بالدعوة */
export function ProgramField({ items, startTime, bilingual, onChange }: { items: ProgramItem[]; startTime: string; bilingual: boolean; onChange: (items: ProgramItem[]) => void }) {
  const patch = (index: number, change: Partial<ProgramItem>) => onChange(items.map((item, i) => (i === index ? { ...item, ...change } : item)));
  const add = () => {
    const previous = items.at(-1)?.time;
    onChange([...items, { time: previous ? later(previous) : startTime || '20:00', label: SUGGESTIONS[items.length] ?? { ar: '' } }]);
  };

  return (
    <fieldset className="flex min-w-0 flex-col gap-2 border-t border-line pt-3.5">
      <legend className="float-start mb-1 text-sm font-semibold">
        برنامج الحفل <span className="font-normal text-ink-3">(اختياري)</span>
      </legend>
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-2">
          <input type="time" aria-label={`وقت الفقرة ${i + 1}`} value={item.time} onChange={(e) => patch(i, { time: e.target.value })} className={`${INPUT} w-28 shrink-0`} />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <input aria-label={`الفقرة ${i + 1}`} value={item.label.ar} maxLength={60} placeholder={EXAMPLES.program.ar} onChange={(e) => patch(i, { label: { ...item.label, ar: e.target.value } })} className={INPUT} />
            {bilingual && (
              <input aria-label={`الفقرة ${i + 1} (English)`} dir="ltr" value={item.label.en ?? ''} maxLength={60} placeholder={EXAMPLES.program.en} onChange={(e) => patch(i, { label: { ...item.label, en: e.target.value } })} className={INPUT} />
            )}
          </div>
          <button type="button" aria-label={`حذف الفقرة ${i + 1}`} onClick={() => onChange(items.filter((_, index) => index !== i))} className="grid size-11 shrink-0 place-items-center rounded-full text-ink-3 hover:bg-white hover:text-error">
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      ))}
      {items.length < PROGRAM_MAX && (
        <Button variant="neutral" size="sm" className="self-start" onClick={add}>
          إضافة فقرة
        </Button>
      )}
    </fieldset>
  );
}
