import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import { SITE, t } from '@/lib/i18n';
import type { Lang, Review } from '@/lib/types';
import { RatingStarIcon } from './icons';
import { SectionHeading } from './SectionHeading';

/** أقل عدد كروت بكل نسخة من الصف، عشان الشريط يعبّي العرض حتى لو الآراء قليلة */
const MIN_PER_ROW = 6;

/**
 * سكشن آراء العملاء: صفين متحركين باتجاهين معاكسين، وبيوقفوا مع مرور الماوس.
 * بس الآراء اللي وافقت عليها الإدارة. إذا ما في آراء، السكشن بيختفي.
 * مع "تقليل الحركة" الصفوف بتوقف وبتصير قابلة للسحب.
 */
export function Reviews({ lang = 'ar', reviews }: { lang?: Lang; reviews: Review[] }) {
  if (reviews.length === 0) return null;
  const s = SITE[lang].reviews;
  const avg = (reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length).toFixed(1);

  const half = Math.ceil(reviews.length / 2);
  const rows = reviews.length >= 8 ? [reviews.slice(0, half), reviews.slice(half)] : [reviews, [...reviews].reverse()];

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-6 overflow-hidden pt-4 pb-section md:pt-6">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-5 md:px-[5%]">
        <SectionHeading id="reviews-title" title={s.title} lead={s.lead} />
        <p className="inline-flex items-center gap-2 text-[13px] text-ink-3">
          <Stars value={Math.round(Number(avg))} label={s.stars(Math.round(Number(avg)))} />
          {s.average(avg, reviews.length)}
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4 md:mt-10">
        {rows.map((row, i) => (
          <Marquee key={i} reverse={i === 1} duration={`${Math.max(30, row.length * 7)}s`} label={i === 0 ? s.listLabel : undefined}>
            {fill(row).map((review, index) => (
              <ReviewCard key={`${review.id}-${index}`} review={review} lang={lang} />
            ))}
          </Marquee>
        ))}
      </div>
    </section>
  );
}

function fill(row: Review[]) {
  const out: Review[] = [];
  while (out.length < MIN_PER_ROW) out.push(...row);
  return out;
}

/** اتجاه الشريط ثابت حتى تضل حسبة الحركة صح بالعربي والإنجليزي. */
function Marquee({ children, reverse, duration, label }: { children: React.ReactNode; reverse?: boolean; duration: string; label?: string }) {
  const copy = 'flex shrink-0 gap-4 pe-4';
  return (
    <div
      dir="ltr"
      role={label ? 'region' : undefined}
      aria-label={label}
      className="group overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)] motion-reduce:overflow-x-auto"
    >
      <div
        className={cn('flex w-max animate-marquee group-hover:[animation-play-state:paused]', reverse && '[animation-direction:reverse]')}
        style={{ '--marquee-duration': duration } as CSSProperties}
      >
        <ul className={copy}>{children}</ul>
        <ul aria-hidden className={copy}>
          {children}
        </ul>
      </div>
    </div>
  );
}

function ReviewCard({ review: r, lang }: { review: Review; lang: Lang }) {
  const s = SITE[lang].reviews;
  const name = t(r.name, lang);
  const meta = [s.occasion[r.occasion], r.city && t(r.city, lang)].filter(Boolean).join(' · ');

  return (
    <li dir={lang === 'en' ? 'ltr' : 'rtl'} className="flex w-72 shrink-0 flex-col gap-3 rounded-2xl bg-white p-4.5 ring-1 ring-line transition duration-300 hover:ring-plum/15 md:w-80 md:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-tint-2 font-display text-[13px] font-bold text-plum/80 ring-1 ring-line">
            {name.trim().charAt(0)}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[13px] font-semibold text-ink">{name}</span>
            <span className="truncate text-[11px] text-ink-3">{meta}</span>
          </span>
        </div>
        <Stars value={r.stars} label={s.stars(r.stars)} />
      </div>
      <p className="line-clamp-3 text-[13px] leading-[1.8] text-ink-2 md:text-sm">{t(r.text, lang)}</p>
    </li>
  );
}

/** نجوم التقييم: المعبّاة ذهبية هادية، والباقي باهت. القارئ الصوتي بيقرا "4 من 5 نجوم" */
function Stars({ value, label }: { value: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="inline-flex shrink-0 gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <RatingStarIcon key={i} className={cn('size-3', i <= value ? 'text-gold' : 'text-ink/10')} />
      ))}
    </span>
  );
}
