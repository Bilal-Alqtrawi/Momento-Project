import type { Metadata } from 'next';
import { PageHeader } from '@/components/account/PageHeader';
import { TemplatesShowcase } from '@/components/landing/TemplatesShowcase';
import { ACCOUNT, SITE } from '@/lib/i18n';
import { getFeaturedTemplates, getSettings } from '@/lib/mock';

export const metadata: Metadata = { title: ACCOUNT.ar.nav.gallery, robots: { index: false } };

/** معرض الدعوات جوا لوحة التحكم (للعميل والمنظّم). الزائر بيشوف نفس القوالب بسكشن الصفحة الرئيسية */
export default async function AccountTemplatesPage() {
  // TODO(backend): GET /api/templates (المعرض الكامل، مش المميزة بس)
  const [templates, settings] = await Promise.all([getFeaturedTemplates(), getSettings()]);
  return (
    <>
      <PageHeader title={ACCOUNT.ar.nav.gallery} lead={SITE.ar.templates.lead} />
      <TemplatesShowcase lang="ar" templates={templates} settings={settings} />
    </>
  );
}
