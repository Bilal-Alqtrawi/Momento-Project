import { ACCOUNT } from '@/lib/i18n';
import type { AccountType } from '@/lib/types';
import { ACCOUNT_GALLERY_HREF } from '@/components/landing/nav';

const s = ACCOUNT.ar;

/** مسارات الأيقونات (24×24، خط بس) من الـ dc.html */
const ICONS = {
  cards: 'M6 3h7a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM18 7v13a2 2 0 0 1-2 2H8',
  customers: 'M9 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5',
  gallery: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  guests: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3.5 6l8.5 7 8.5-7',
  credit: 'M5 6h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM3 10h18',
  points: 'M12 2l2.5 7.5H22l-6 4.5 2.5 7.5L12 17l-6.5 4.5L8 14 2 9.5h7.5z',
  account: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0',
} as const;

export interface NavItem {
  href: string;
  label: string;
  /** اسم قصير لشريط الجوال. اللي ما إله اسم قصير ما بيطلع بالشريط */
  short?: string;
  icon: string;
}

const gallery: NavItem = { href: ACCOUNT_GALLERY_HREF, label: s.nav.gallery, short: s.navShort.gallery, icon: ICONS.gallery };
const guests: NavItem = { href: '/account/guests', label: s.nav.guests, short: s.navShort.guests, icon: ICONS.guests };
const account: NavItem = { href: '/account/settings', label: s.nav.account, short: s.navShort.account, icon: ICONS.account };

export const NAV: Record<AccountType, NavItem[]> = {
  customer: [
    { href: '/account', label: s.nav.cards, short: s.navShort.cards, icon: ICONS.cards },
    guests,
    gallery,
    { href: '/account/points', label: s.nav.points, short: s.navShort.points, icon: ICONS.points },
    account,
  ],
  organizer: [
    { href: '/org', label: s.nav.customers, short: s.navShort.customers, icon: ICONS.customers },
    guests,
    gallery,
    { href: '/org/credit', label: s.nav.purchases, short: s.navShort.purchases, icon: ICONS.credit },
    { href: '/account/points', label: s.nav.points, icon: ICONS.points },
    account,
  ],
};

/** الرابط الحالي = أطول مسار مطابق، عشان /account ما يضل مختار بصفحة /account/points */
export function activeItem(items: NavItem[], pathname: string): NavItem | undefined {
  // ضيوف دعوة معيّنة تابعين لقسم الضيوف
  if (/^\/account\/i\/[^/]+\/guests$/.test(pathname)) return items.find((i) => i.href === guests.href);
  return items
    .filter((i) => pathname === i.href || pathname.startsWith(`${i.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
