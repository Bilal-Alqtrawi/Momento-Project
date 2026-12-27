'use client';

import { usePathname } from 'next/navigation';
import { ACCOUNT } from '@/lib/i18n';
import type { AccountType } from '@/lib/types';
import { AccountHeader } from './AccountHeader';
import { NAV, activeItem } from './nav';
import { ACCOUNT_GALLERY_HREF } from '@/components/landing/nav';

/** بياخد عنوان هيدر الجوال من الرابط الحالي */
export function RouteHeader({ type, name }: { type: AccountType; name: string }) {
  const items = NAV[type];
  const pathname = usePathname();
  if (/^\/account\/i\/[^/]+\/guests$/.test(pathname)) {
    return <AccountHeader title={ACCOUNT.ar.guests.title} back={{ href: '/account/guests', label: ACCOUNT.ar.guests.back }} />;
  }
  if (/^\/account\/i\/[^/]+\/memory$/.test(pathname)) {
    return <AccountHeader title={ACCOUNT.ar.memory.crumb} back={{ href: '/account', label: ACCOUNT.ar.guests.back }} />;
  }
  // لوحة المنظّم: اسم الحساب، وزر + بيفتح خيارات المحرر بنفس الصفحة
  if (pathname === '/org') {
    return <AccountHeader title={name} action={{ href: '/org?new=1', label: ACCOUNT.ar.org.newInvite }} />;
  }
  const current = activeItem(items, pathname) ?? items[0];
  return <AccountHeader title={current.label} action={{ href: ACCOUNT_GALLERY_HREF, label: ACCOUNT.ar.newInvite }} />;
}
