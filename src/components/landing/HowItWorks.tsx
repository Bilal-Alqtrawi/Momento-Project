import { SITE } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { SectionHeading } from './SectionHeading';
import { StepsTrack } from './StepsTrack';

/**
 * سكشن "كيف تعمل" (S1 المعتمد): ثلاث مراحل بينها خط منحني.
 * الكمبيوتر والتابلت: صف واحد وموجة وحدة. الجوال: عمود ومنحنى نازل بين كل مرحلتين.
 * المرحلة الأخيرة معبّاة (النشر = الهدف).
 */
export function HowItWorks({ lang = 'ar', trialViews }: { lang?: Lang; trialViews: number }) {
  const s = SITE[lang].how;
  // النصوص اللي فيها أرقام من الإعدادات بتنحسب هون، والمكون التفاعلي بياخد نص جاهز
  const steps = s.steps.map((step) => ({ title: step.title, body: step.body(trialViews) }));

  return (
    <section
      id="how"
      aria-labelledby="how-title"
      className="relative isolate scroll-mt-6 overflow-hidden px-5 pt-12 pb-16 md:px-[5%] md:pt-24 md:pb-28 lg:pt-28 lg:pb-32"
    >
      {/* توهج موف خفيف ورا المراحل */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -z-1 mx-auto h-90 max-w-250 bg-[radial-gradient(closest-side,var(--color-tint-2),transparent)]" />

      <div className="mx-auto flex max-w-275 flex-col gap-10 md:gap-16 lg:gap-20">
        <SectionHeading id="how-title" title={s.title} lead={s.lead} />
        <StepsTrack steps={steps} stepLabel={s.stepLabel} />
      </div>
    </section>
  );
}
