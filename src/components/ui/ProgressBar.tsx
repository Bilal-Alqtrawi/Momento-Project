import { cn } from '@/lib/cn';
import { UI } from '@/lib/i18n';

const fills = { orange: 'bg-orange', error: 'bg-error', plum: 'bg-plum' } as const;
const tracks = { light: 'bg-surface', 'on-plum': 'bg-white/20' } as const;

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = 'orange',
  track = 'light',
  className,
}: {
  value: number;
  max?: number;
  label: string;
  tone?: keyof typeof fills;
  track?: keyof typeof tracks;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div role="img" aria-label={`${label}: ${UI.ar.outOf(value, max)}`} className={cn('h-2 w-full overflow-hidden rounded-full', tracks[track], className)}>
      <div className={cn('h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none', fills[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}
