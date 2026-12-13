'use client';

import { useFormStatus } from 'react-dom';
import { signOut } from '@/lib/actions/auth';
import { cn } from '@/lib/cn';
import { ACCOUNT } from '@/lib/i18n';

const LABEL = ACCOUNT.ar.settings.signOut;

function Icon({ className }: { className?: string }) {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cn('rtl:-scale-x-100', className)}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
    </svg>
  );
}

function Submit({ variant }: { variant: 'sidebar' | 'sidebarIcon' | 'icon' }) {
  const { pending } = useFormStatus();
  if (variant === 'sidebarIcon') {
    return (
      <button type="submit" disabled={pending} aria-label={LABEL} title={LABEL} className="grid size-10 shrink-0 place-items-center rounded-xl text-white/70 hover:bg-white/10 hover:text-white disabled:opacity-50">
        <Icon />
      </button>
    );
  }
  if (variant === 'icon') {
    return (
      <button type="submit" disabled={pending} aria-label={LABEL} title={LABEL} className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line-strong text-ink-2 hover:border-error/40 hover:text-error disabled:opacity-50">
        <Icon />
      </button>
    );
  }
  return (
    <button type="submit" disabled={pending} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.75 text-[15px] font-semibold text-white/75 hover:bg-white/8 hover:text-white disabled:opacity-50">
      <Icon />
      {pending ? 'جارٍ تسجيل الخروج…' : LABEL}
    </button>
  );
}

/** تسجيل الخروج: بالقائمة الجانبية (الكمبيوتر) أو أيقونة بهيدر الجوال */
export function SignOutButton({ variant = 'sidebar' }: { variant?: 'sidebar' | 'sidebarIcon' | 'icon' }) {
  return (
    <form action={signOut}>
      <Submit variant={variant} />
    </form>
  );
}
