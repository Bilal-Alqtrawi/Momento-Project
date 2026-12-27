import type { CSSProperties, ReactNode } from 'react';

/**
 * سكشن تحت أول شاشة: المتصفح ما بيحسبه ولا بيرسمه إلا لما يقرب، فأول فتحة أسرع بكتير على الأجهزة الضعيفة.
 * المحتوى موجود بالـ HTML عادي (بحث المتصفح، الروابط، وقارئ الشاشة).
 * tall: الارتفاع التقريبي بالبكسل [جوال 390، كمبيوتر 1440]، لحد ما ينحسب الحقيقي. حدّثوه إذا تغيّر السكشن كتير.
 */
export function Deferred({ tall: [phone, desktop], children }: { tall: [number, number]; children: ReactNode }) {
  return (
    <div data-deferred className="defer-render" style={{ '--defer-phone': `${phone}px`, '--defer-desktop': `${desktop}px` } as CSSProperties}>
      {children}
    </div>
  );
}
