import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from '@/components/ui';
import { SITE } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { Lang } from '@/lib/types';
import { ArrowUpIcon, FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './icons';
import { homeHref } from './nav';
import { LangSwitch } from './SiteHeader';

/**
 * الفوتر: الشعار والروابط، وسطر الحقوق واللغة.
 * زر الواتساب والسوشال بيطلعوا بس إذا موجودين بالإعدادات.
 */
export function SiteFooter({ lang = 'ar', settings }: { lang?: Lang; settings: Settings }) {
  const s = SITE[lang].footer;
  const nav = SITE[lang].nav;
  const wa = settings.supportWhatsApp ? `https://wa.me/${settings.supportWhatsApp}` : null;

  const socials = [
    { key: 'instagram', href: settings.social.instagram, icon: <InstagramIcon className="size-4.5" /> },
    { key: 'tiktok', href: settings.social.tiktok, icon: <TikTokIcon className="size-4.5" /> },
    { key: 'facebook', href: settings.social.facebook, icon: <FacebookIcon className="size-4.5" /> },
  ].filter((x): x is typeof x & { href: string } => !!x.href);

  const cols: { title: string; links: { label: string; href: string }[] }[] = [
    {
      title: s.cols.platform.title,
      links: (['templates', 'how', 'pricing', 'named'] as const).map((k) => ({ label: s.cols.platform.links[k], href: homeHref(lang, k) })),
    },
    {
      title: s.cols.services.title,
      links: [
        { label: s.cols.services.links.custom, href: homeHref(lang, 'custom') },
        { label: s.cols.services.links.loyalty, href: homeHref(lang, 'loyalty') },
      ],
    },
    {
      title: s.cols.support.title,
      links: [
        { label: s.cols.support.links.faq, href: homeHref(lang, 'faq') },
      ],
    },
  ];

  return (
    <footer className="bg-footer px-4 pb-6 text-night-text md:px-[5%]">
      <div className="mx-auto flex max-w-5xl flex-col">
        {/* الشعار والروابط */}
        <div className="grid gap-10 pt-12 pb-10 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] md:gap-8 md:pt-14">
          <div className="flex flex-col gap-4">
            <Link href={homeHref(lang)} className="self-start rounded-lg">
              <Logo tone="light" height={52} />
            </Link>
            <p className="max-w-xs text-sm leading-[1.8]">{s.tagline}</p>
            {(socials.length > 0 || wa) && (
              <div className="flex gap-2">
                {socials.map((x) => (
                  <SocialLink key={x.key} href={x.href} label={s.social[x.key as keyof typeof s.social]}>
                    {x.icon}
                  </SocialLink>
                ))}
                {wa && (
                  <SocialLink href={wa} label={s.whatsapp}>
                    <WhatsAppIcon className="size-4.5" />
                  </SocialLink>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:contents">
            {cols.map((col) => (
              <nav key={col.title} aria-label={col.title} className="flex flex-col gap-3.5">
                <span className="text-sm font-semibold text-white">{col.title}</span>
                <ul className="flex flex-col gap-2.5 text-sm">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} className="rounded transition hover:text-white">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* الحقوق واللغة */}
        <div className="flex flex-col-reverse items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs sm:flex-row md:text-[13px]">
          <span>{s.rights(new Date().getFullYear())}</span>
          <div className="flex items-center gap-3">
            <LangSwitch lang={lang} label={nav.langLabel} />
            <a
              href="#top"
              aria-label={s.backToTop}
              className="flex size-8 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:bg-white/10 hover:text-white md:size-9"
            >
              <ArrowUpIcon className="size-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex size-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-white/40 hover:bg-white/8 hover:text-white"
    >
      {children}
    </a>
  );
}
