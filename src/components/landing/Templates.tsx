import { SITE } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { Lang, TemplateSummary } from '@/lib/types';
import { SectionHeading } from './SectionHeading';
import { TemplatesShowcase } from './TemplatesShowcase';

export function Templates({ lang = 'ar', templates, settings }: { lang?: Lang; templates: TemplateSummary[]; settings: Settings }) {
  const s = SITE[lang].templates;
  return (
    <section id="templates" aria-labelledby="templates-title" className="scroll-mt-6 bg-linear-to-b from-tint-2 to-white px-4 py-section sm:px-6 md:px-[5%]">
      <div className="flex flex-col items-center gap-7 md:gap-10">
        <SectionHeading id="templates-title" title={s.title} lead={s.lead} />
        <TemplatesShowcase lang={lang} templates={templates} settings={settings} />
      </div>
    </section>
  );
}
