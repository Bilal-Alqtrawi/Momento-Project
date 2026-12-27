import { cn } from '@/lib/cn';
import type { Lang, LiveKey, Shade } from '@/lib/types';
import { isDark, LIVE } from './config';

/** الاسمين فوق المشهد: ذهب على المشاهد الغامقة، وحبر على الفاتحة. الحجم بيصغر مع الاسم الطويل */
export function LiveNames({ art, shade, names, lang = 'ar', as: Tag = 'span' }: { art: LiveKey; shade: Shade; names: [string, string]; lang?: Lang; as?: 'h1' | 'span' }) {
  // الحروف اللاتينية أعرض
  const longest = Math.max(...names.map((name) => name.length)) * (lang === 'en' ? 1.25 : 1);
  const { font, nameScale = 1 } = LIVE[art];
  const size = 0.149 * nameScale * Math.min(1, 6.6 / longest);
  const name = cn('wrap-anywhere', isDark(shade) && 'live-gild');
  return (
    <Tag className={cn('flex flex-col items-center font-bold', font, font === 'font-gulzar' ? 'leading-[1.5]' : 'leading-[1.25]')} style={{ fontSize: `calc(var(--u) * ${size.toFixed(4)})`, color: shade.main }}>
      <span className={name}>{names[0]}</span>
      <span className="text-[.42em] leading-[1.35]" style={{ color: shade.accent }}>
        {lang === 'ar' ? 'و' : '&'}
      </span>
      <span className={name}>{names[1]}</span>
    </Tag>
  );
}
