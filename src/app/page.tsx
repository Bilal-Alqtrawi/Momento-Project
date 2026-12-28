import type { Metadata } from 'next';
import { CustomDesign } from '@/components/landing/CustomDesign';
import { Deferred } from '@/components/landing/Deferred';
import { DeferredWarmup } from '@/components/landing/DeferredWarmup';
import { Faq } from '@/components/landing/Faq';
import { FinalCta } from '@/components/landing/FinalCta';
import { Hero } from '@/components/landing/Hero';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { LiteMode } from '@/components/landing/LiteMode';
import { Loyalty } from '@/components/landing/Loyalty';
import { NamedInvite } from '@/components/landing/NamedInvite';
import { Pricing } from '@/components/landing/Pricing';
import { Reviews } from '@/components/landing/Reviews';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { Templates } from '@/components/landing/Templates';
import { getApprovedReviews, getFeaturedTemplates, getSession, getSettings } from '@/lib/mock';
import type { Lang } from '@/lib/types';

/** ارتفاع كل سكشن [جوال، كمبيوتر] */
const TALL = {
  HowItWorks: [626, 660],
  Templates: [958, 1133],
  NamedInvite: [1084, 785],
  Pricing: [1294, 827],
  CustomDesign: [1501, 798],
  Loyalty: [1227, 879],
  // ما بيطلع إلا لما يكون في تقييمات معتمدة كفاية
  Reviews: [0, 0],
  Faq: [734, 854],
  FinalCta: [486, 410],
  SiteFooter: [568, 327],
} satisfies Record<string, [number, number]>;

type Props = { searchParams: Promise<{ lang?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { lang } = await searchParams;
  return {
    alternates: { canonical: '/', languages: { ar: '/', en: '/?lang=en' } },
    ...(lang === 'en' && { title: 'Momento · Interactive wedding invitations' }),
  };
}

export default async function LandingPage({ searchParams }: Props) {
  const lang: Lang = (await searchParams).lang === 'en' ? 'en' : 'ar';
  const [settings, templates, reviews, me] = await Promise.all([getSettings(), getFeaturedTemplates(), getApprovedReviews(), getSession()]);

  return (
    <div lang={lang} dir={lang === 'en' ? 'ltr' : 'rtl'} className="overflow-x-clip">
      <a href="#top" className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:start-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-xl focus-visible:bg-white focus-visible:px-4 focus-visible:py-3 focus-visible:font-semibold focus-visible:text-plum">
        {lang === 'ar' ? 'انتقل للمحتوى' : 'Skip to content'}
      </a>
      <main>
        <Hero lang={lang} demoHref={`/templates/${settings.demoTemplateSlug}/demo`} account={me?.type} />
        <Deferred tall={TALL.HowItWorks}>
          <HowItWorks lang={lang} trialViews={settings.trialViews} />
        </Deferred>
        <Deferred tall={TALL.Templates}>
          <Templates lang={lang} templates={templates} settings={settings} />
        </Deferred>
        <Deferred tall={TALL.NamedInvite}>
          <NamedInvite lang={lang} includedNames={settings.includedNames} />
        </Deferred>
        <Deferred tall={TALL.Pricing}>
          <Pricing lang={lang} settings={settings} />
        </Deferred>
        <Deferred tall={TALL.CustomDesign}>
          <CustomDesign lang={lang} settings={settings} />
        </Deferred>
        <Deferred tall={TALL.Loyalty}>
          <Loyalty lang={lang} settings={settings} />
        </Deferred>
        <Deferred tall={TALL.Reviews}>
          <Reviews lang={lang} reviews={reviews} />
        </Deferred>
        <Deferred tall={TALL.Faq}>
          <Faq lang={lang} settings={settings} />
        </Deferred>
        <Deferred tall={TALL.FinalCta}>
          <FinalCta lang={lang} />
        </Deferred>
      </main>
      <Deferred tall={TALL.SiteFooter}>
        <SiteFooter lang={lang} settings={settings} />
      </Deferred>
      <DeferredWarmup />
      <LiteMode />
    </div>
  );
}
