import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function Checkbox({
  label,
  description,
  className,
  ...rest
}: { label: ReactNode; description?: ReactNode } & Omit<ComponentProps<'input'>, 'type'>) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-3', className)}>
      <input type="checkbox" className="mt-0.5 size-[18px] shrink-0 cursor-pointer accent-plum" {...rest} />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-ink">{label}</span>
        {description && <span className="text-[13px] text-ink-2">{description}</span>}
      </span>
    </label>
  );
}
