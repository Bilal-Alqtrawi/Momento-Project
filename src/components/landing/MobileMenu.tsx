'use client';

import { useState } from 'react';
import { ButtonLink, Sheet } from '@/components/ui';
import { SITE } from '@/lib/i18n';
import type { AccountType, Lang } from '@/lib/types';
import { CloseIcon, MenuIcon } from './icons';
import { accountLink, NAV_ITEMS, START_HREF, homeHref } from './nav';

/** قائمة الجوال والتابلت: زر بيفتح لوحة من تحت فيها روابط الصفحة */
export function MobileMenu({ lang = 'ar', account }: { lang?: Lang; account?: AccountType }) {
  const s = SITE[lang].nav;
  const session = accountLink(lang, account);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        aria-label={s.menu}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="flex size-10 items-center justify-center rounded-xl border border-white/30 text-white transition hover:bg-white/10 lg:hidden"
      >
        <MenuIcon className="size-5" />
      </button>

      <Sheet open={open} onClose={close} title={s.menu}>
        <div className="flex items-center justify-between">
          <span className="font-display text-lg font-bold">{s.menu}</span>
          <button
            type="button"
            aria-label={s.closeMenu}
            onClick={close}
            className="flex size-11 items-center justify-center rounded-full text-ink-2 transition hover:bg-surface"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
        <nav aria-label={s.label}>
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item) => (
              <li key={item.key}>
                <a
                  href={homeHref(lang, item.id)}
                  onClick={close}
                  className="block rounded-xl px-3 py-3.5 text-base font-semibold text-ink transition hover:bg-tint-2"
                >
                  {s[item.key]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-2 flex flex-col gap-2.5 border-t border-line pt-4">
          <ButtonLink href={homeHref(lang, START_HREF.slice(1))} size="lg" onClick={close}>
            {s.start}
          </ButtonLink>
          <ButtonLink href={session.href} variant="neutral" size="lg" onClick={close}>
            {session.label}
          </ButtonLink>
        </div>
      </Sheet>
    </>
  );
}
