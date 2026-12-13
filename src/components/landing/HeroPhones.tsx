'use client';

import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';
import { Logo } from '@/components/ui';
import { cn } from '@/lib/cn';
import { StarIcon } from './icons';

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

      {/* يسار: أبيض بسيط مع عد تنازلي */}
      <SidePhone
        tilt="[transform:rotate(9deg)_translate(40px,30px)]"
        entry="[--phone-entry-offset:5rem] [--phone-entry-tilt:-8deg] [--phone-entry-delay:80ms]"
      >
        <div className="flex h-full flex-col items-center justify-center gap-3 rounded-[30px] bg-white p-6 text-center" dir="rtl">
          <span className="text-xs text-ink-3">بكل حب ندعوكم</span>
          <span className="font-display text-2xl font-bold text-shine">رنا &amp; كريم</span>
          <div className="mt-1.5 flex gap-2">
            <CountBox value="24" unit="يوم" />
            <CountBox value="08" unit="ساعة" />
            <CountBox value="45" unit="دقيقة" />
          </div>
        </div>
      </SidePhone>

      {/* النص: الظرف الموف */}
      <div className="hero-phone-enter relative z-3 h-135 w-67.5 rounded-[42px] bg-ink p-2.5 shadow-device-lg">
        <div className="flex h-full flex-col items-center gap-3.5 overflow-hidden rounded-[33px] bg-white px-5 pt-9.5 pb-5.5 text-center" dir="rtl">
          <Logo height={40} />
          <span className="font-display text-[26px] font-bold text-ink">
            سارة <span className="text-orange">·</span> محمد
          </span>
          <div className="relative mt-2 h-42.5 w-full overflow-hidden rounded-xl bg-shine inset-shadow-2xs inset-shadow-white/30">
            <div className="absolute inset-x-0 top-0 h-24 bg-flap [clip-path:polygon(0_0,100%_0,50%_100%)]" />
            <div className="absolute inset-x-0 top-17.5 mx-auto flex size-12.5 items-center justify-center rounded-full bg-white shadow-lg">
              <StarIcon className="size-5.5" />
            </div>
            <p className="absolute inset-x-0 bottom-3 text-xs font-semibold text-white">حضرة الأستاذ أحمد وعائلته</p>
          </div>
          <span className="mt-auto w-full rounded-full bg-ink p-3 text-sm font-semibold text-white">فتح الدعوة</span>
        </div>
      </div>

      {/* يمين: أسود وبرتقالي */}
      <SidePhone
        tilt="[transform:rotate(-9deg)_translate(-40px,30px)]"
        entry="[--phone-entry-offset:-5rem] [--phone-entry-tilt:8deg] [--phone-entry-delay:160ms]"
      >
        <div className="flex h-full flex-col items-center justify-center gap-3.5 rounded-[30px] border border-white/10 bg-ink p-6 text-center" dir="rtl">
          <span lang="en" className="text-[11px] tracking-[3px] text-orange">
            SAVE THE DATE
          </span>
          <span className="font-display text-[26px] leading-[1.4] font-bold text-white">
            ليلى
            <br />و<br />
            يوسف
          </span>
          <span className="h-px w-10 bg-orange" />
          <span className="text-[13px] text-white/80">الجمعة 14 أيار</span>
        </div>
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
        <div aria-hidden className="relative flex h-full flex-col items-center justify-center gap-2 rounded-t-[27px] bg-hero">
          {/* النوتش */}
          <span className="absolute inset-x-0 top-2 mx-auto h-4.5 w-16 rounded-full bg-ink" />
          <span className="absolute inset-x-2.5 top-2.5 bottom-0 rounded-t-[20px] border border-b-0 border-gold/60" />
          <span className="text-[10px] text-white/70">إلى حضرة</span>
          <span className="font-display text-base font-bold text-white">الأستاذ أحمد وعائلته</span>
          <span className="relative mt-2.5 size-14.5 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105 motion-safe:group-active:scale-95">
            <span className="absolute inset-0 rounded-full border-2 border-gold opacity-0 motion-safe:animate-seal-pulse" />
            <span className="absolute inset-0 flex items-center justify-center rounded-full bg-seal shadow-lg ring-2 ring-gold">
              <StarIcon className="size-6 fill-gold" />
            </span>
          </span>
          <span className="mt-2 text-[11px] text-white/80">اضغطوا لفتح الدعوة</span>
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

function CountBox({ value, unit }: { value: string; unit: string }) {
  return (
    <span className="flex flex-col rounded-[10px] border border-line-strong px-2.5 py-2 text-[10px] text-ink-3">
      <b className="font-display text-lg text-ink">{value}</b>
      {unit}
    </span>
  );
}
