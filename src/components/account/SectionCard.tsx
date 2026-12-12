import type { FormHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/** كرت قسم أبيض بصفحات الحساب والمنظّم. الإطار (إذا بدو) بينضاف من برّا بـ className */
export function SectionCard({ as: Tag = 'section', className, ...props }: { as?: 'section' | 'form' } & FormHTMLAttributes<HTMLElement>) {
  return <Tag className={cn('flex flex-col gap-3 rounded-[20px] bg-white p-4 lg:gap-4 lg:rounded-3xl lg:p-6', className)} {...props} />;
}
