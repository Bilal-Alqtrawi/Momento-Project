'use client';

import { useLinkStatus } from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * محتوى ButtonLink: لما الرابط ينكبس والصفحة لسا ما جهزت، النص بيختفي وبيطلع مكانه مؤشر دوران
 * بنفس مكانه، فالزر ما بيتغيّر حجمه.
 */
export function LinkPending({ children }: { children: ReactNode }) {
  const { pending } = useLinkStatus();
  return (
    <>
      <span className={cn('inline-flex items-center justify-center gap-[inherit] transition-opacity duration-150', pending && 'opacity-0')}>{children}</span>
      <span aria-hidden className={cn('pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-150', pending ? 'opacity-100' : 'opacity-0')}>
        {/* بيلف بس وقت الانتظار: حركة مخفية بكل زر بتاكل من المعالج */}
        <span className={cn('size-4.5 rounded-full border-2 border-current border-t-transparent', pending && 'motion-safe:animate-spin')} />
      </span>
      {pending && (
        <span role="status" className="sr-only">
          جارٍ فتح الصفحة
        </span>
      )}
    </>
  );
}
