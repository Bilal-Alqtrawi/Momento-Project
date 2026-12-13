'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ButtonLink, Sheet } from '@/components/ui';
import { cn } from '@/lib/cn';
import { ACCOUNT } from '@/lib/i18n';
import { ACCOUNT_GALLERY_HREF } from '@/components/landing/nav';

const S = ACCOUNT.ar.org;

const OPTIONS = [
  { href: ACCOUNT_GALLERY_HREF, title: S.easyTitle, desc: S.easyDesc, tag: S.easyTag, icon: 'M4 6h16M4 12h10M4 18h7', main: true },
  // TODO: صفحة /org/editor/new (المحرر المتقدم) جاية
  { href: '/org/editor/new', title: S.advancedTitle, desc: S.advancedDesc, tag: '', icon: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5', main: false },
];

/** زر "دعوة جديدة لزبون" ولوحة الخيارات. بتنفتح بـ ?new=1 عشان زر الهيدر على الجوال يقدر يفتحها */
export function NewInviteSheet() {
  const router = useRouter();
  const open = useSearchParams().get('new') === '1';
  const close = () => router.replace('/org', { scroll: false });

  return (
    <>
      <ButtonLink
        href="/org?new=1"
        scroll={false}
        className="max-lg:hidden"
        icon={
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        }
      >
        {S.newInvite}
      </ButtonLink>

      <Sheet open={open} onClose={close} title={S.newTitle} className="md:gap-3.5 md:p-6">
        <h2 className="text-lg font-semibold md:text-xl">{S.newTitle}</h2>
        {OPTIONS.map((o) => (
          <Link
            key={o.href}
            href={o.href}
            className={cn('flex items-center gap-3.5 rounded-[18px] border-[1.5px] p-4 text-ink', o.main ? 'border-plum bg-tint-2' : 'border-line-strong bg-white')}
          >
            <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-xl', o.main ? 'bg-tint text-plum' : 'bg-surface text-ink')}>
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d={o.icon} />
              </svg>
            </span>
            <span className="flex flex-1 flex-col gap-0.5">
              <b className="text-[15px]">{o.title}</b>
              <span className="text-[13px] leading-6 text-ink-3">{o.desc}</span>
            </span>
            {o.tag && <span className="text-xs font-bold text-warning">{o.tag}</span>}
          </Link>
        ))}
        <span className="text-xs text-ink-3">{S.newNote}</span>
      </Sheet>
    </>
  );
}
