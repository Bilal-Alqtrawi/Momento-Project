'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import { ACCOUNT } from '@/lib/i18n';
import type { AccountType } from '@/lib/types';
import { NAV, activeItem } from './nav';
import { NavigationIcon } from './NavigationIcon';

export function AccountTabBar({ type }: { type: AccountType }) {
  const items = NAV[type];
  const current = activeItem(items, usePathname());

  return (
    <nav
      aria-label={ACCOUNT.ar.tabBarLabel}
      className="fixed inset-x-0 bottom-0 z-30 flex min-h-18 items-center border-t border-line bg-white px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      {items
        .filter((item) => item.short)
        .map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item === current ? 'page' : undefined}
            className={cn('flex flex-1 flex-col items-center gap-1 rounded-xl py-1 text-[11px] font-semibold transition active:scale-95 hover:text-plum', item === current ? 'text-plum' : 'text-ink-3')}
          >
            <span className={cn('rounded-xl px-4 py-1', item === current && 'bg-tint')}>
              <NavigationIcon d={item.icon} size={22} />
            </span>
            {item.short}
          </Link>
        ))}
    </nav>
  );
}
