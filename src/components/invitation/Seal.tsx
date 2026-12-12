import { cn } from '@/lib/cn';

const STAR = 'M12 1c1 6 4 9 10 11-6 1.2-9 4.3-10 11-1.2-6.4-4.3-9.6-10-11 6-1.2 9-5 10-11z';

/** الختم بنص الغلاف: بينبض لحد ما الضيف يضغط، وبعدين بيكبر وبيختفي */
export function Seal({ accent, breaking, className }: { accent: string; breaking: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn('pointer-events-none absolute left-1/2 top-1/2 z-10 size-24 -translate-x-1/2 -translate-y-1/2 md:size-[126px]', className)}>
      <span className={cn('absolute inset-0', breaking && 'animate-seal-break')}>
        {!breaking && <span className="absolute inset-0 animate-seal-pulse rounded-full border-2" style={{ borderColor: accent }} />}
        <span
          className="absolute inset-0 flex items-center justify-center rounded-full"
          style={{
            background: 'radial-gradient(circle at 35% 30%, #C42A93, #820355 55%, #4E0233)',
            boxShadow: `0 10px 24px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.3), 0 0 0 3px ${accent}`,
          }}
        >
          <svg viewBox="0 0 24 24" className="size-[42%]">
            <path d={STAR} fill={accent} />
          </svg>
        </span>
      </span>
    </span>
  );
}
