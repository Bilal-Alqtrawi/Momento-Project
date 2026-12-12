import type { ReactNode } from 'react';
import { FlowHeader } from '@/components/flow/FlowHeader';
import { ButtonLink } from '@/components/ui';

/** صفحة رسالة بسيطة (قيد الإعداد وغيرها) */
export function SimplePage({ title, children, href = '/', action = 'العودة للرئيسية' }: { title: string; children: ReactNode; href?: string; action?: string }) {
  return (
    <div className="flex min-h-dvh flex-col bg-tint">
      <FlowHeader />
      <main className="flex flex-1 items-center justify-center p-5">
        <div className="flex w-full max-w-lg flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-card-sm">
          <h1 className="font-display text-2xl font-bold">{title}</h1>
          <p className="leading-7 text-ink-2">{children}</p>
          <ButtonLink href={href} className="mt-2">
            {action}
          </ButtonLink>
        </div>
      </main>
    </div>
  );
}
