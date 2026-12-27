'use client';

import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * نفس شكل الحقل، للـ select والـ textarea. 16px على الجوال عشان iOS ما يكبّر الصفحة عند التركيز.
 * الحقل اللاتيني (dir=ltr) بيضل محاذى مع عنوانه بالصفحة العربية. physical right مقصود.
 */
export const inputBase =
  'w-full rounded-xl border bg-white px-3.5 py-3 text-base text-ink transition placeholder:font-normal placeholder:text-placeholder placeholder:opacity-100 hover:border-plum/40 focus:border-transparent focus:outline-2 focus:outline-plum disabled:bg-surface disabled:text-ink-3 sm:text-[15px] rtl:[&[dir=ltr]]:text-right';

interface ShellProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  optional?: boolean;
}

const edge = (error: ReactNode) => (error ? 'border-[1.5px] border-error' : 'border-line-strong');

function Shell({ id, label, hint, error, optional, count, className, children }: ShellProps & { id: string; count?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className={cn('text-[13px] leading-5 font-semibold', error ? 'text-error' : 'text-ink-2')}>
        {label}
        {optional && <span className="ms-1 font-normal text-ink-3">(اختياري)</span>}
      </label>
      {children}
      {(error || hint || count) && (
        <div className="flex items-start justify-between gap-3 text-xs leading-5">
          <span id={`${id}-msg`} className={cn('flex items-start gap-1.5', error ? 'font-semibold text-error' : 'text-ink-3')}>
            {error && (
              <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="mt-0.5 size-4 shrink-0">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7.5v5.5M12 16.5h.01" />
              </svg>
            )}
            {error || hint}
          </span>
          {count}
        </div>
      )}
    </div>
  );
}

interface FieldProps extends ComponentProps<'input'>, ShellProps {
  /** زر جوّا الحقل بآخره (إظهار كلمة المرور) */
  action?: ReactNode;
}

/** حقل نص مع عنوان وملاحظة أو رسالة خطأ */
export function Field({ label, hint, error, optional, action, className, id, ...rest }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const input = (
    <input id={inputId} aria-invalid={error ? true : undefined} aria-describedby={hint || error ? `${inputId}-msg` : undefined} className={cn(inputBase, edge(error), action && 'pe-12')} {...rest} />
  );
  return (
    <Shell id={inputId} {...{ label, hint, error, optional, className }}>
      {action ? (
        <span className="relative block">
          {input}
          <span className="absolute inset-y-0 end-1 flex items-center">{action}</span>
        </span>
      ) : (
        input
      )}
    </Shell>
  );
}

/** حقل نص طويل. مع value و maxLength بيطلع عدّاد الأحرف */
export function TextArea({ label, hint, error, optional, className, id, value, maxLength, ...rest }: ComponentProps<'textarea'> & ShellProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const count = maxLength && typeof value === 'string' && value.length > 0 && (
    <span aria-hidden className={cn('ms-auto shrink-0 tabular-nums', value.length >= maxLength ? 'font-semibold text-warning' : 'text-ink-3')}>
      <bdi dir="ltr">
        {value.length} / {maxLength}
      </bdi>
    </span>
  );
  return (
    <Shell id={inputId} count={count} {...{ label, hint, error, optional, className }}>
      <textarea
        id={inputId}
        rows={3}
        value={value}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? `${inputId}-msg` : undefined}
        className={cn(inputBase, 'resize-y leading-7', edge(error))}
        {...rest}
      />
    </Shell>
  );
}
