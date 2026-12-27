import { cn } from '@/lib/cn';
import type { LiveKey } from '@/lib/types';
import { Emblem } from '../emblem/Emblem';
import { LIVE } from './config';

interface LiveSealProps {
  art: LiveKey;
  /** النقش دايماً من الأسماء العربية */
  engraved: { bride: string; groom: string; day: number };
  /** الأسماء المكتوبة بقرص الوسط */
  names: [string, string];
  and: string;
  latin?: boolean;
  /** النقش بيلف ببطء (على الغلاف بس، مش بكروت المعرض) */
  turning?: boolean;
  pressed?: boolean;
}

/** ختم العروسين على غلاف المشاهد الحيّة. الأب لازم يعرّف --u (UNIT_VAR) وألوان liveVars */
export function LiveSeal({ art, engraved, names, and, latin = false, turning = false, pressed = false }: LiveSealProps) {
  const { font, sealSize } = LIVE[art];
  const longest = Math.max(...names.map((name) => name.length)) * (latin ? 1.25 : 1);
  // الأسماء الطويلة: قرص الوسط بيوسع على حساب النقش، عشان الخط يضل مقروء
  const roomy = longest > 9;
  const nameSize = roomy ? Math.min(0.05, 0.57 / longest) : Math.min(0.056, 0.336 / longest);

  return (
    <span className={cn('live-seal relative block aspect-square rounded-full', pressed && 'live-press')} style={{ width: sealSize }}>
      <Emblem {...engraved} still={!turning} className={cn('absolute! inset-[3%]', turning && 'emblem-turn')} />
      <span
        className={cn('absolute flex flex-col items-center justify-center rounded-full bg-(--lv-seal-out) leading-tight font-bold text-(--lv-light) ring-1 ring-(--lv-gold)', roomy ? 'inset-[17%]' : 'inset-[27%]', font)}
        style={{ fontSize: `calc(var(--u) * ${nameSize.toFixed(4)})` }}
      >
        <span className="whitespace-nowrap">{names[0]}</span>
        <span className="text-[.6em] leading-none text-(--lv-gold)">{and}</span>
        <span className="whitespace-nowrap">{names[1]}</span>
      </span>
    </span>
  );
}
