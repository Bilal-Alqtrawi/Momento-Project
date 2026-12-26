import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { EmblemPattern } from './Emblem';

interface DoorsProps {
  bride: string;
  groom: string;
  day: number;
  opening?: boolean;
  /** اللي محفور عالبوابة: بينرسم مرتين وكل ضلفة بتبيّن نصها، فبينشق مع الفتح */
  children?: ReactNode;
}

/** بوابة قصر بضلفتين. physical left/right مقصودين: البوابة متناظرة ومش إلها علاقة باتجاه اللغة */
export function Doors({ bride, groom, day, opening = false, children }: DoorsProps) {
  return (
    <span aria-hidden dir="ltr" className="absolute inset-0 block perspective-[1400px]">
      {(['left', 'right'] as const).map((side) => (
        <span
          key={side}
          className={cn(
            'absolute inset-y-0 block w-1/2 overflow-hidden',
            side === 'left' ? 'left-0 origin-left' : 'right-0 origin-right',
            opening && (side === 'left' ? 'animate-door-left' : 'animate-door-right'),
          )}
        >
          <span className={cn('emblem-door absolute inset-y-0 block w-[200%]', side === 'left' ? 'left-0' : 'right-0')}>
            <EmblemPattern bride={bride} groom={groom} day={day} />
            <span className="absolute inset-[3.5%] block rounded-t-[8rem] rounded-b-2xl border border-(--em-gold) opacity-55" />
            <span className="absolute inset-[5%] block rounded-t-[7.5rem] rounded-b-xl border border-(--em-gold) opacity-25" />
            {children}
          </span>
          {/* حافة الضلفة عند الشق */}
          <span className={cn('absolute inset-y-0 block w-3 from-(--em-shadow) to-transparent', side === 'left' ? 'right-0 bg-linear-to-l' : 'left-0 bg-linear-to-r opacity-40')} />
        </span>
      ))}
      {opening && <span className="absolute inset-y-0 left-1/2 block w-1 -translate-x-1/2 animate-door-light bg-(--em-light)" />}
    </span>
  );
}
