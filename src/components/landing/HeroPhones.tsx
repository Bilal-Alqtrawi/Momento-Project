'use client';

import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { PhoneCover } from './PhoneCover';

/*
  رسمة الجوالات تحت الهيرو. زخرفة بس (aria-hidden)، والنصوص فيها أمثلة ثابتة.
  الترتيب والميلان فيزيائي (dir="ltr") عشان الرسمة ما تنقلب لما الصفحة تصير إنجليزي.
*/

function usePhoneEntrance() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry || entry.intersectionRatio < 0.25) return;
      stage.dataset.phoneEntrance = 'playing';
      observer.disconnect();
    }, { threshold: 0.25 });

    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return stageRef;
}

/** الكمبيوتر والتابلت الكبير: ثلاث جوالات، النص فوق والجنبين مايلين */
export function HeroPhonesDesktop({ className }: { className?: string }) {
  const stageRef = usePhoneEntrance();

  return (
    <div
      ref={stageRef}
      aria-hidden
      dir="ltr"
      className={cn('relative mx-auto mt-hero-phones -mb-42.5 h-130 max-w-250 items-end justify-center', className)}
    >
      <div className="absolute inset-x-0 -bottom-30 mx-auto h-95 w-190 rounded-full bg-glow" />

      {/* يسار: غروب على البحر */}
      <SidePhone
        tilt="[transform:rotate(9deg)_translate(10px,14px)]"
        entry="[--phone-entry-offset:5rem] [--phone-entry-tilt:-8deg] [--phone-entry-delay:80ms]"
      >
        <PhoneCover slug="sea-sunset" className="h-full rounded-[30px]" />
      </SidePhone>

      {/* النص: حرير ولؤلؤ، وهو نفسه اللي بتفتحه "تجربة دعوة حقيقية" */}
      <div className="hero-phone-enter relative z-3 h-135 w-67.5 rounded-[42px] bg-ink p-2.5 shadow-device-lg">
        <PhoneCover slug="silk-pearls" guest="الأستاذ أحمد وعائلته" className="h-full rounded-[33px]" />
      </div>

      {/* يمين: ريش الطاووس */}
      <SidePhone
        tilt="[transform:rotate(-9deg)_translate(-10px,14px)]"
        entry="[--phone-entry-offset:-5rem] [--phone-entry-tilt:8deg] [--phone-entry-delay:160ms]"
      >
        <PhoneCover slug="peacock" className="h-full rounded-[30px]" />
      </SidePhone>
    </div>
  );
}

/**
 * الجوال: جهاز واحد بيتلاشى من تحت جوا الخلفية البيضا، عليه غلاف الدعوة والختم.
 * الجهاز نفسه رابط للدعوة التجريبية، لأنه مكتوب عليه "اضغطوا لفتح الدعوة".
 */
export function HeroPhoneMobile({ className, href, label }: { className?: string; href: string; label: string }) {
  const stageRef = usePhoneEntrance();

  return (
    <div ref={stageRef} className={cn('hero-phone-enter relative z-2 mt-3 -mb-15', className)}>
      <Link
        href={href}
        aria-label={label}
        className="group block h-75 w-55 rounded-t-[34px] bg-ink px-2 pt-2 shadow-device-plum [mask-image:linear-gradient(to_bottom,black_72%,transparent)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-soft motion-safe:active:scale-[0.98]"
      >
        <div aria-hidden className="relative h-full overflow-hidden rounded-t-[27px]">
          {/* الجوال مقصوص من تحت، فالغلاف بطوله الكامل وباين الجزء الفوقاني */}
          <PhoneCover slug="silk-pearls" tapUnderSeal className="-mt-9 h-106 w-full" />
          {/* النوتش */}
          <span className="absolute inset-x-0 top-2 mx-auto h-4.5 w-16 rounded-full bg-ink" />
        </div>
      </Link>
    </div>
  );
}

/** حركة الدخول على الغلاف الخارجي عشان يضل ميلان الجهاز ثابت بعد ما تستقر الحركة. */
function SidePhone({ tilt, entry, children }: { tilt: string; entry: string; children: ReactNode }) {
  return (
    <div className={cn('hero-phone-enter relative z-1', entry)}>
      <div className={cn('h-117.5 w-59 rounded-[38px] bg-ink p-2.25 shadow-device', tilt)}>{children}</div>
    </div>
  );
}
