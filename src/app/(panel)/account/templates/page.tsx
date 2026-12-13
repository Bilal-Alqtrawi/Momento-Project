import type { Metadata } from 'next';
import { AccountGallery } from '@/components/account/gallery/AccountGallery';
import { PageHeader } from '@/components/account/PageHeader';
import { ACCOUNT } from '@/lib/i18n';
import { getFeaturedTemplates, getSettings } from '@/lib/mock';

export const metadata: Metadata = { title: ACCOUNT.ar.nav.gallery, robots: { index: false } };

/** معرض الدعوات جوا لوحة التحكم (للعميل والمنظّم). الزائر بيشوف القوالب بسكشن الصفحة الرئيسية */
export default async function AccountTemplatesPage() {
  // TODO(backend): GET /api/templates (المعرض الكامل، مش المميزة بس)
  const [templates, settings] = await Promise.all([getFeaturedTemplates(), getSettings()]);
  return (
    <>
      <PageHeader title={ACCOUNT.ar.nav.gallery} lead={ACCOUNT.ar.gallery.lead} />
      <AccountGallery templates={templates} settings={settings} />
    </>
  );
}
