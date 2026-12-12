import type { Metadata } from 'next';
import { CustomDesign } from '@/components/landing/CustomDesign';
import { Faq } from '@/components/landing/Faq';
import { FinalCta } from '@/components/landing/FinalCta';
import { Hero } from '@/components/landing/Hero';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { Loyalty } from '@/components/landing/Loyalty';
import { NamedInvite } from '@/components/landing/NamedInvite';
import { Pricing } from '@/components/landing/Pricing';
import { Reviews } from '@/components/landing/Reviews';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { Templates } from '@/components/landing/Templates';
import { getApprovedReviews, getFeaturedTemplates, getSession, getSettings } from '@/lib/mock';
import type { Lang } from '@/lib/types';

type Props = { searchParams: Promise<{ lang?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { lang } = await searchParams;
  return {
    alternates: { canonical: '/', languages: { ar: '/', en: '/?lang=en' } },
    ...(lang === 'en' && { title: 'Momento · Interactive wedding invitations' }),
  };
}

/**
 * صفحة الهبوط (لوح Main و Main-2، والجوال M-Landing و M-Landing-2).
 * جاهز: الهيرو، كيف تعمل، القوالب، الدعوة الخاصة، السعر، التصميم الخاص، النقاط، آراء العملاء، الأسئلة، الدعوة الأخيرة، والفوتر.
 * الإنجليزي بـ ?lang=en. صفحة الأمثلة للمطورين على /dev.
 */
export default async function LandingPage({ searchParams }: Props) {
  const lang: Lang = (await searchParams).lang === 'en' ? 'en' : 'ar';
  const [settings, templates, reviews, me] = await Promise.all([getSettings(), getFeaturedTemplates(), getApprovedReviews(), getSession()]);

  return (
    <div lang={lang} dir={lang === 'en' ? 'ltr' : 'rtl'} className="overflow-x-clip">
      <a href="#top" className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:start-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-xl focus-visible:bg-white focus-visible:px-4 focus-visible:py-3 focus-visible:font-semibold focus-visible:text-plum">
        {lang === 'ar' ? 'انتقل للمحتوى' : 'Skip to content'}
      </a>
      <main>
        <Hero lang={lang} trialViews={settings.trialViews} demoHref={`/i/${settings.demoInvitationSlug}`} account={me?.type} />
        <HowItWorks lang={lang} trialViews={settings.trialViews} />
        <Templates lang={lang} templates={templates} settings={settings} />
        <NamedInvite lang={lang} includedNames={settings.includedNames} />
        <Pricing lang={lang} settings={settings} />
        <CustomDesign lang={lang} settings={settings} />
        <Loyalty lang={lang} settings={settings} />
        <Reviews lang={lang} reviews={reviews} />
        <Faq lang={lang} settings={settings} />
        <FinalCta lang={lang} />
      </main>
      <SiteFooter lang={lang} settings={settings} />
    </div>
  );
}
