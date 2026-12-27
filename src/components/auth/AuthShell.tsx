import Link from 'next/link';
import type { ReactNode } from 'react';
import { cardTitle } from '@/components/account/cardState';
import { FlowSteps } from '@/components/flow/FlowHeader';
import { Logo } from '@/components/ui';
import { findTemplate } from '@/lib/catalog';
import { t } from '@/lib/i18n';
import type { InvitationCard } from '@/lib/types';

const STAR = 'M12 1c1 6 4 9 10 11-6 1.2-9 4.3-10 11-1.2-6.4-4.3-9.6-10-11 6-1.2 9-5 10-11z';

/**
 * إطار شاشات الدخول (لوح Signup): النموذج بجهة البداية بشريطه الخاص،
 * واللوحة الموف بجهة النهاية بطول الشاشة كاملة وثابتة وقت التمرير.
 */
export function AuthShell({
  step,
  back = { href: '/', label: 'العودة للرئيسية' },
  draft,
  templateId,
  headline,
  lead,
  children,
}: {
  step?: number;
  back?: { href: string; label: string };
  draft?: InvitationCard | null;
  templateId?: string;
  headline: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh bg-white">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-8 xl:px-12">
          <Link href="/" className="rounded-lg transition-opacity hover:opacity-80">
            <Logo height={42} />
          </Link>
          {step !== undefined && <FlowSteps step={step} compact className="max-md:order-3 max-md:w-full max-md:justify-center" />}
          <Link
            href={back.href}
            className="group inline-flex items-center gap-1.5 rounded-full border border-line-strong px-4 py-2.5 text-sm font-semibold hover:border-plum/40 hover:bg-tint-2"
          >
            <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
              ›
            </span>
            <span className="max-sm:sr-only">{back.label}</span>
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 pt-4 pb-12 md:px-8">
          <div className="flex w-full max-w-110 flex-col gap-5 motion-safe:animate-page-in">{children}</div>
        </main>
      </div>

      <aside aria-hidden className="sticky top-0 hidden h-dvh w-[46%] max-w-170 shrink-0 flex-col items-center justify-center gap-8 overflow-hidden bg-hero p-12 text-center lg:flex">
        <div className="absolute inset-0 bg-hero-light" />
        <svg viewBox="0 0 600 900" preserveAspectRatio="none" className="absolute inset-0 size-full fill-none">
          <path d="M-20 900 C 120 300, 240 260, 300 480 C 360 260, 480 300, 620 900" className="stroke-white/10" strokeWidth={1.5} />
          <path d="M-20 960 C 140 380, 250 340, 300 560 C 350 340, 460 380, 620 960" className="stroke-white/6" strokeWidth={1.5} />
        </svg>
        {[
          ['top-[14%] start-[18%]', 'size-1.5 bg-gold'],
          ['top-[26%] end-[14%]', 'size-1 bg-white/60'],
          ['bottom-[20%] start-[12%]', 'size-1 bg-orange'],
          ['bottom-[30%] end-[20%]', 'size-1.5 bg-white/40'],
        ].map(([pos, dot]) => (
          <span key={pos} className={`absolute ${pos} ${dot} rounded-full motion-safe:animate-bob`} />
        ))}

        {draft ? (
          <div className="relative flex w-75 flex-col gap-3.5 rounded-[26px] bg-white p-5.5 text-start shadow-device-plum motion-safe:animate-rise">
            <div className="flex items-center gap-3">
              <span className="h-17.5 w-13 shrink-0 rounded-[10px] border border-gold/60" style={{ background: draft.shade.bg }} />
              <span className="flex flex-col gap-0.5">
                <span className="font-display font-semibold">{cardTitle(draft)}</span>
                <span className="text-xs text-ink-3">{templateId && `قالب ${t(findTemplate(templateId).name, 'ar')} · `}مسودة</span>
              </span>
            </div>
            <span className="rounded-xl bg-tint px-3.5 py-2.5 text-[13px] font-semibold text-plum">✓ المسودة محفوظة</span>
          </div>
        ) : (
          <Logo tone="light" height={88} className="relative motion-safe:animate-rise" />
        )}

        <div className="relative flex flex-col items-center gap-2.5 motion-safe:animate-rise motion-safe:[animation-delay:120ms]">
          <svg width="28" height="28" viewBox="0 0 24 24" className="fill-orange">
            <path d={STAR} />
          </svg>
          <span className="font-display text-[28px] font-bold text-white">{headline}</span>
          <span className="max-w-80 text-[15px] leading-7 text-white/80">{lead}</span>
        </div>
      </aside>
    </div>
  );
}
