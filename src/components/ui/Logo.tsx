import Image from 'next/image';
import { cn } from '@/lib/cn';

/** الشعار: plum على الخلفيات الفاتحة، light على الموف والغامق */
export function Logo({ tone = 'plum', height = 44, className }: { tone?: 'plum' | 'light'; height?: number; className?: string }) {
  // نسبة الشعار الأصلية 800 × 730
  const width = Math.round((height * 800) / 730);
  return (
    <Image
      src={tone === 'plum' ? '/brand/logo-plum.svg' : '/brand/logo-light.svg'}
      alt="Momento"
      width={width}
      height={height}
      priority
      unoptimized
      className={cn('h-auto', className)}
    />
  );
}
