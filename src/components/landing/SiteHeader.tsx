import Link from 'next/link';
import { ButtonLink, Logo } from '@/components/ui';
import { cn } from '@/lib/cn';
import { SITE } from '@/lib/i18n';
import type { AccountType, Lang } from '@/lib/types';
import { MobileMenu } from './MobileMenu';
import { accountLink, NAV_ITEMS, START_HREF, homeHref } from './nav';

/** الهيدر الموف فوق الهيرو. على الجوال والتابلت: الشعار + اللغة + زر القائمة */
export function SiteHeader({ lang = 'ar', account }: { lang?: Lang; account?: AccountType }) {
  const s = SITE[lang].nav;
  const session = accountLink(lang, account);
  return (
    <header className="border-b border-white/10 px-4.5 md:px-[5%]">
      <nav aria-label={s.label} className="mx-auto flex h-16 max-w-310 items-center justify-between gap-6 md:h-20">
        <Link href={homeHref(lang)} className="shrink-0 rounded-lg">
          <Logo tone="light" height={46} className="max-md:hidden" />
          <Logo tone="light" height={38} className="md:hidden" />
        </Link>

        <ul className="hidden items-center gap-1 text-[15px] font-medium lg:flex xl:gap-2">
          {NAV_ITEMS.map((item) => (
            <li key={item.key}>
              <a
                href={homeHref(lang, item.id)}
                className="relative block rounded-full px-3 py-2 text-white/85 transition after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-center after:scale-x-0 after:bg-orange after:transition hover:text-white hover:after:scale-x-100"
              >
                {s[item.key]}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 md:gap-3">
          <LangSwitch lang={lang} label={s.langLabel} />
          <Link href={session.href} className="rounded-full px-2.5 py-2 text-sm font-semibold text-white hover:bg-white/10 max-lg:hidden">
            {session.label}
          </Link>
          <ButtonLink href={homeHref(lang, START_HREF.slice(1))} variant="light" className="h-11 max-lg:hidden">
            {s.start}
          </ButtonLink>
          <MobileMenu lang={lang} account={account} />
        </div>
      </nav>
    </header>
  );
}

/**
 * مبدّل اللغة: عربي | EN. الإنجليزي بـ ?lang=en (بيقلب الاتجاه).
 * TODO(backend): نسخة الموقع الإنجليزية لسا مش مقررة نهائياً (docs/product-rules.md)،
 * النصوص جاهزة بـ SITE.en بس بدها مراجعة قبل الإطلاق.
 */
export function LangSwitch({ lang, label }: { lang: Lang; label: string }) {
  const options = [
    { value: 'ar', text: 'عربي', href: homeHref('ar') },
    { value: 'en', text: 'EN', href: homeHref('en') },
  ] as const;
  return (
    <div role="group" aria-label={label} className="flex items-center rounded-full border border-white/20 bg-white/8 p-0.5">
      {options.map((o) => {
        const active = o.value === lang;
        return (
          <Link
            key={o.value}
            href={o.href}
            lang={o.value}
            hrefLang={o.value}
            aria-current={active ? 'true' : undefined}
            className={cn(
              'flex h-7.5 min-w-10 items-center justify-center rounded-full px-2.5 text-xs font-bold transition md:h-8 md:min-w-11',
              active ? 'bg-white text-plum shadow-sm' : 'text-white/80 hover:text-white',
            )}
          >
            {o.text}
          </Link>
        );
      })}
    </div>
  );
}
