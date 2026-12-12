import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from '@/components/ui';
import { cn } from '@/lib/cn';

const STEPS = ['القالب', 'التفاصيل', 'المراجعة', 'النشر'];

/** خطوات رحلة إنشاء الدعوة */
export function FlowSteps({ step, compact, className }: { step: number; compact?: boolean; className?: string }) {
  return (
    <ol aria-label="خطوات إنشاء الدعوة" className={cn('flex items-center gap-2 text-sm', className)}>
      {STEPS.map((label, i) => {
        const done = i < step;
        const current = i === step;
        return (
          <li key={label} aria-current={current ? 'step' : undefined} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden className={cn('h-px', compact ? 'w-3 xl:w-5' : 'w-3 sm:w-8', i <= step ? 'bg-plum' : 'bg-line-strong')} />}
            <span
              aria-hidden
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold transition-colors duration-300',
                done && 'bg-tint text-plum',
                current && 'bg-shine text-white shadow-cta',
                !done && !current && 'border border-line-strong text-ink-3',
              )}
            >
              {done ? '✓' : i + 1}
            </span>
            <span className={cn('whitespace-nowrap', done || current ? 'font-semibold text-plum' : 'text-ink-3', !current && (compact ? 'max-xl:sr-only' : 'max-sm:sr-only'))}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** هيدر رحلة إنشاء الدعوة: الشعار + الخطوات + إجراء (رجوع…) */
export function FlowHeader({ step, action }: { step?: number; action?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-line bg-white/90 px-4 py-3.5 backdrop-blur-md md:px-[4%]">
      <Link href="/" className="rounded-lg transition-opacity hover:opacity-80">
        <Logo height={44} />
      </Link>
      {step !== undefined && <FlowSteps step={step} className="max-md:order-3 max-md:w-full max-md:justify-center" />}
      <div className="flex min-w-11 justify-end">{action}</div>
    </header>
  );
}
