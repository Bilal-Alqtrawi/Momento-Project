import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

/** رقم واحد بلوحة الحساب أو المنظّم: عنوان، أيقونة بلون الحالة، والرقم مع سطر توضيح */
export function StatTile({
  label,
  value,
  icon,
  chip,
  color,
  hint,
  className,
}: {
  label: string;
  value: number;
  /** مسار أيقونة 24×24 (خط) */
  icon: string;
  /** لون خلفية الأيقونة ونصها، مثلاً bg-tint text-plum */
  chip: string;
  /** لون الرقم */
  color: string;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col justify-between gap-4 rounded-[22px] border border-line bg-white p-4 shadow-xs lg:p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <dt className="text-[13px] font-semibold text-ink-2">{label}</dt>
        <span aria-hidden className={cn('grid size-9 shrink-0 place-items-center rounded-xl', chip)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="size-[18px]">
            <path d={icon} />
          </svg>
        </span>
      </div>
      <dd className="flex flex-col gap-1">
        <span className={cn('font-display text-[30px] leading-none font-bold tabular-nums lg:text-[32px]', color)}>{formatNumber(value)}</span>
        {hint && <span className="text-xs text-ink-3">{hint}</span>}
      </dd>
    </div>
  );
}
