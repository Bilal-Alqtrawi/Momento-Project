import { MEMORY_ENABLED } from '@/lib/features';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from '@/components/ui';
import { formatShortDate } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { Invitation } from '@/lib/types';

/** الحالات الخاصة لصفحة الضيف — لوح GuestStates على الكانفس */

function Shell({ children, tinted = false }: { children: ReactNode; tinted?: boolean }) {
  return (
    <main
      className={`flex min-h-dvh flex-col items-center justify-center gap-3.5 px-8 py-16 text-center ${tinted ? 'bg-gradient-to-b from-ivory to-tint' : 'bg-ivory'}`}
    >
      {children}
      <Link href="/" className="mt-5 border-b border-plum/30 text-[13px] font-semibold text-plum">
        صمّموا دعوتكم مع Momento
      </Link>
    </main>
  );
}

const Circle = ({ children }: { children: ReactNode }) => (
  <span className="mt-3 flex size-16 items-center justify-center rounded-full bg-tint text-plum">{children}</span>
);

/** النشر التجريبي خلص (10 مشاهدات) وصاحب الدعوة ما دفع — بدون أي ذكر للدفع */
export function StoppedState() {
  return (
    <Shell>
      <Logo height={54} />
      <Circle>
        <svg
          aria-hidden
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      </Circle>
      <h1 className="text-[22px] font-bold">الدعوة غير متاحة حالياً</h1>
      <p className="max-w-xs text-sm leading-[1.8] text-ink-2">يُرجى المحاولة لاحقاً، أو التواصل مع أصحاب الدعوة.</p>
    </Shell>
  );
}

/** رابط غلط أو دعوة محذوفة — بدون أي تفاصيل عن حدا */
export function NotFoundState() {
  return (
    <Shell>
      <Logo height={46} />
      <Circle>
        <svg
          aria-hidden
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7M4 4l16 16" />
        </svg>
      </Circle>
      <h1 className="text-xl font-bold">هذه الدعوة غير موجودة</h1>
      <p className="max-w-xs text-sm leading-[1.8] text-ink-2">يُرجى التأكد من الرابط المرسل إليكم، أو طلب إعادة إرساله من أصحاب الدعوة.</p>
    </Shell>
  );
}

/** صفحة الذكرى انتهت بدون تمديد */
export function ExpiredState({ inv }: { inv: Invitation }) {
  return (
    <Shell tinted>
      <svg aria-hidden width="36" height="36" viewBox="0 0 24 24">
        <path d="M12 1c1 6 4 9 10 11-6 1.2-9 4.3-10 11-1.2-6.4-4.3-9.6-10-11 6-1.2 9-5 10-11z" fill="#F6B04F" />
      </svg>
      {MEMORY_ENABLED && <span className="text-xs text-warning">ذكرى زفاف</span>}
      <h1 className="text-2xl font-bold text-plum-dark">
        {t(inv.bride, 'ar')} &amp; {t(inv.groom, 'ar')}
      </h1>
      <span className="text-xs text-ink-3">{formatShortDate(inv.eventAt, inv.timeZone)}</span>
      <span aria-hidden className="my-2 h-px w-10 bg-orange" />
      <b className="text-[15px]">{MEMORY_ENABLED ? 'انتهت صفحة الذكرى' : 'انتهت صلاحية الدعوة'}</b>
      <p className="max-w-xs text-sm leading-[1.8] text-ink-2">
        كانت متاحة حتى {formatShortDate(inv.memoryUntil, inv.timeZone)}. شكراً لكل من شاركهم فرحتهم.
      </p>
    </Shell>
  );
}

/** شاشة التحميل للنت البطيء: الشعار بلمعة وخط تقدّم */
export function LoadingScreen() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-7 bg-hero" aria-busy="true" aria-label="جاري تحميل الدعوة">
      <span className="relative overflow-hidden rounded-md">
        <Logo tone="light" height={56} />
        <span aria-hidden className="absolute inset-0 animate-shine bg-gradient-to-r from-transparent via-white/55 to-transparent" />
      </span>
      <span aria-hidden className="h-[3px] w-24 overflow-hidden rounded-full bg-white/20">
        <span className="block h-full w-2/5 animate-pulse rounded-full bg-gold" />
      </span>
    </main>
  );
}
