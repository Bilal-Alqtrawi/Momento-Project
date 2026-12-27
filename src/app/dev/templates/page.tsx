import { InvitationExperience } from '@/components/invitation/InvitationExperience';
import { TemplateArt } from '@/components/landing/TemplateArt';
import { TEMPLATES, templateShades } from '@/lib/catalog';
import { t } from '@/lib/i18n';
import { getInvitation } from '@/lib/mock';
import { initialDesign } from '@/lib/studio';

/** للمطورين: كل القوالب بدرجاتها. ?t=slug&s=0 بيفتح تجربة الضيف كاملة على القالب، ومع advanced=1 تصميم المحرر المتقدم */
export const metadata = { title: 'القوالب · تطوير', robots: { index: false } };
const SAMPLE_PROGRAM = [
  { time: '20:00', label: { ar: 'استقبال الضيوف', en: 'Welcome' } },
  { time: '20:30', label: { ar: 'زفّة العروسين', en: 'Zaffa' } },
  { time: '21:30', label: { ar: 'العشاء', en: 'Dinner' } },
  { time: '22:30', label: { ar: 'قطع الكعكة', en: 'Cake cutting' } },
];

export const dynamic = 'force-dynamic';

export default async function DevTemplates({ searchParams }: { searchParams: Promise<{ t?: string; s?: string; advanced?: string }> }) {
  const { t: slug, s, advanced } = await searchParams;
  const sample = slug ? await getInvitation('sara-mohammad') : null;
  if (slug && sample) {
    return <InvitationExperience preview guestLine={null} inv={{ ...sample, program: SAMPLE_PROGRAM, families: { ar: 'آل الخطيب وآل النجار', en: 'Al-Khatib & Al-Najjar' }, templateId: slug, shade: templateShades(slug)[Number(s) || 0], design: advanced ? initialDesign(false, slug) : undefined }} />;
  }

  return (
    <main className="flex min-h-dvh flex-col gap-8 bg-tint px-4 py-8 md:px-10">
      {TEMPLATES.map((tpl) => (
        <section key={tpl.slug} data-slug={tpl.slug} data-art={tpl.art} className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">{t(tpl.name, 'ar')}</h2>
          <div className="grid max-w-5xl grid-cols-4 gap-4">
            {templateShades(tpl.slug).map((shade, i) => (
              <a key={shade.id} href={`/dev/templates?t=${tpl.slug}&s=${i}`} aria-label={shade.name} className="overflow-hidden rounded-2xl shadow-card">
                <TemplateArt art={tpl.art} shade={shade} />
              </a>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
