'use client';

import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';
import { useReveal } from './useReveal';

/**
 * غلاف للسكاشن السيرفرية: بيحط data-reveal على الأب عشان الأبناء يدخلوا ورا بعض
 * بـ reveal-up / reveal-pop و --reveal-delay (شوف globals.css). مرة وحدة بس، وبدون JS المحتوى ظاهر عادي.
 */
export function Reveal({ threshold = 0.2, className, ...rest }: ComponentProps<'div'> & { threshold?: number }) {
  const { ref, state } = useReveal<HTMLDivElement>(threshold);
  return <div ref={ref} data-reveal={state} className={cn('group', className)} {...rest} />;
}
