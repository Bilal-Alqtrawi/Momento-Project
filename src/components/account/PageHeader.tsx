import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * عنوان صفحة الحساب والمنظّم.
 * على الجوال العنوان وزر الإجراء بيكونوا بالهيدر، فالعنوان هون للقارئ الصوتي بس
 * (إلا إذا mobile). الـ action بضل برّا الـ sr-only عشان اللوحات اللي جوّاته ما ترث ستايله.
 */
export function PageHeader({
  title,
  lead,
  eyebrow,
  action,
  large,
  mobile,
}: {
  title: ReactNode;
  lead: ReactNode;
  /** سطر صغير فوق العنوان (تاريخ اليوم بلوحة بطاقاتي) */
  eyebrow?: ReactNode;
  action?: ReactNode;
  /** عنوان أكبر شوي (بطاقاتي) */
  large?: boolean;
  /** العنوان بيبيّن على الجوال كمان (الصفحات الفرعية) */
  mobile?: boolean;
}) {
  return (
    <header className={cn('flex flex-wrap items-center justify-between gap-4', !mobile && 'max-lg:contents')}>
      <div className={cn('flex flex-col gap-1.5', !mobile && 'max-lg:sr-only')}>
        {eyebrow && <span className="text-[13px] font-semibold text-plum">{eyebrow}</span>}
        <h1 className={cn('font-bold', large ? 'text-[32px]' : 'text-2xl lg:text-3xl')}>{title}</h1>
        <p className="text-[15px] text-ink-2">{lead}</p>
      </div>
      {action}
    </header>
  );
}
