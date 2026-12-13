import { cn } from '@/lib/cn';
import { LogoMark } from './LogoMark';

/**
 * شاشة التحميل من علامة Momento: الحلقتين بتتنفّس، النجمة بتلمع، وقوس بيدور حواليها.
 * بتطلع بعد لحظة قصيرة (loader-in) عشان التحميل السريع ما يعمل وميض.
 * مع تقليل الحركة: العلامة ثابتة والنص بيحكي.
 */
export function BrandLoader({ label = 'جارٍ التحميل…', className }: { label?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cn('flex flex-col items-center justify-center gap-4 motion-safe:animate-loader-in', className)}>
      <span className="relative grid size-24 place-items-center">
        <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 size-full motion-safe:animate-orbit">
          <defs>
            <linearGradient id="brand-loader-arc" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="var(--color-orange)" />
              <stop offset="1" stopColor="var(--color-plum)" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="46" fill="none" strokeWidth="3" className="stroke-plum/10" />
          <circle cx="50" cy="50" r="46" fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray="72 217" stroke="url(#brand-loader-arc)" />
        </svg>
        <span className="text-plum motion-safe:animate-logo-breathe">
          <LogoMark className="w-12" sparkleClassName="origin-center [transform-box:fill-box] motion-safe:animate-logo-twinkle" />
        </span>
      </span>
      <span className="text-sm font-semibold text-ink-3">{label}</span>
    </div>
  );
}
