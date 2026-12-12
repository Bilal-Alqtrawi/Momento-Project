'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import type { AccountType } from '@/lib/types';
import { NAV, activeItem } from './nav';
import { NavigationIcon } from './NavigationIcon';

export function SidebarNav({ type, label }: { type: AccountType; label: string }) {
  const items = NAV[type];
  const current = activeItem(items, usePathname());

  return (
    <nav aria-label={label} className="flex flex-col gap-1.5">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item === current ? 'page' : undefined}
          className={cn(
            'relative flex items-center gap-3 rounded-xl px-3.5 py-2.75 text-[15px] font-semibold transition duration-200 active:scale-[.98] before:absolute before:inset-y-2.5 before:start-0 before:w-[3px] before:rounded-full before:bg-orange before:transition-transform before:duration-300',
            item === current ? 'bg-white text-plum before:scale-y-100' : 'text-white/90 before:scale-y-0 hover:bg-white/10 hover:text-white',
          )}
        >
          <NavigationIcon d={item.icon} />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
