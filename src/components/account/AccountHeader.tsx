import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { SignOutButton } from './SignOutButton';

/** هيدر الجوال. العنوان هون نص عادي، والـ h1 بيضل بالصفحة نفسها */
export function AccountHeader({
  title,
  action,
  back,
}: {
  title: string;
  action?: { href: string; label: string };
  /** للصفحات الفرعية: زر رجوع بدل الشعار، والعنوان بالنص */
  back?: { href: string; label: string };
}) {
  return (
    <header className="flex h-16 items-center justify-between gap-2.5 border-b border-line bg-white px-4 lg:hidden">
      {back ? (
        <Link href={back.href} aria-label={back.label} className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line-strong">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ltr:-scale-x-100">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </Link>
      ) : (
        <Link href="/">
          <Logo height={34} />
        </Link>
      )}
      <p className={`min-w-0 flex-1 truncate text-base font-bold ${back ? 'text-center' : 'text-start'}`}>{title}</p>
      {back && <span aria-hidden className="size-10 shrink-0" />}
      {!back && <SignOutButton variant="icon" />}
      {action && (
        <Link href={action.href} aria-label={action.label} className="flex size-10 shrink-0 items-center justify-center rounded-full bg-shine text-white">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </Link>
      )}
    </header>
  );
}
