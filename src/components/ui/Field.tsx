'use client';

import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** نفس شكل الحقل، للـ select والـ textarea */
export const inputBase =
  'w-full rounded-xl border bg-white px-3.5 py-3 text-[15px] text-ink placeholder:text-ink-3 transition focus:border-transparent focus:outline-2 focus:outline-plum';

interface FieldProps extends ComponentProps<'input'> {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  optional?: boolean;
}

/** حقل نص مع عنوان وملاحظة أو رسالة خطأ */
export function Field({ label, hint, error, optional, className, id, ...rest }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const msgId = `${inputId}-msg`;
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={inputId} className={cn('text-[13px] leading-5 font-semibold', error ? 'text-error' : 'text-ink-2')}>
        {label}
        {optional && <span className="ms-1 font-normal text-ink-3">(اختياري)</span>}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? msgId : undefined}
        className={cn(inputBase, error ? 'border-[1.5px] border-error' : 'border-line-strong')}
        {...rest}
      />
      {(error || hint) && (
        <span id={msgId} className={cn('text-xs', error ? 'text-error' : 'text-ink-3')}>
          {error ?? hint}
        </span>
      )}
    </div>
  );
}
