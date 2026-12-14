import { useRef, useState } from 'react';
import { formatEventDate } from '@/lib/format';
import { t, UI } from '@/lib/i18n';
import type { Invitation, Lang } from '@/lib/types';

type Props = { inv: Invitation; memory: NonNullable<Invitation['memory']>; lang: Lang; guestLine: string | null };

function elapsed(days: number, lang: Lang) {
  if (lang === 'en') return `${days} ${days === 1 ? 'day' : 'days'} since our celebration`;
  if (days === 1) return 'مرّ يوم على فرحتنا';
  if (days === 2) return 'مرّ يومان على فرحتنا';
  const n = days % 100;
  return `مرّ ${days} ${n >= 3 && n <= 10 ? 'أيام' : n < 3 ? 'يوم' : 'يومًا'} على فرحتنا`;
}

export function MemoryBody({ inv, memory, lang, guestLine }: Props) {
  const ar = lang === 'ar';
  const { photos, coverIndex, days } = memory;
  const thanks = t(memory.thanks, lang).trim();
  const shade = inv.shade;
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const photoLabel = (i: number) => `${ar ? 'صورة' : 'Photo'} ${i + 1}`;
  function show(i: number) {
    setSelected(i);
    dialog.current?.showModal();
  }

  return (
    <main className="min-h-dvh px-5 py-16 text-center [overflow-wrap:anywhere] md:py-24" style={{ background: shade.bg, color: shade.main }}>
      <header className="mx-auto max-w-4xl rounded-t-[3rem] border border-b-0 px-4 pt-9" style={{ borderColor: shade.accent }}>
        <span aria-hidden style={{ color: shade.accent }}>✦</span>
        <p className="mt-3 text-sm font-semibold">{UI[lang].memoryTitle[inv.occasion]}</p>
        <h1 className="my-5 font-display text-4xl font-bold leading-tight md:text-7xl">
          {t(inv.bride, lang)} <span className="font-serif text-[0.7em] italic" style={{ color: shade.accent }}>&amp;</span> {t(inv.groom, lang)}
        </h1>
        <time dateTime={inv.eventAt} style={{ color: shade.muted }}>{formatEventDate(inv.eventAt, inv.timeZone, lang)}</time>
        <p className="mt-2 mb-8 text-lg font-semibold">{elapsed(days, lang)}</p>
      </header>
      {photos.length > 0 && (
        <section className="mx-auto max-w-4xl">
          <button type="button" className="block w-full cursor-zoom-in overflow-hidden rounded-3xl shadow-lg" onClick={() => show(coverIndex)}>
            <img src={photos[coverIndex]} alt={ar ? 'غلاف الذكرى' : 'Memory cover'} className="max-h-[68dvh] w-full object-cover" />
          </button>
          {photos.length > 1 && (
            <>
              <h2 className="mt-12 mb-6 font-display text-2xl font-bold">{ar ? 'لحظات من فرحتنا' : 'Moments from our day'}</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((src, i) => i !== coverIndex && (
                  <button type="button" key={i} onClick={() => show(i)} className="aspect-square cursor-zoom-in overflow-hidden rounded-2xl">
                    <img src={src} alt={photoLabel(i)} loading="lazy" className="size-full object-cover motion-safe:transition-transform hover:scale-105" />
                  </button>
                ))}
              </div>
            </>
          )}
          <dialog ref={dialog} onClose={() => setSelected(null)} aria-label={ar ? 'عرض الصورة' : 'Photo viewer'} className="m-auto bg-transparent text-white backdrop:bg-black/90">
            <button type="button" className="mb-3 rounded-full bg-white/15 px-5 py-2" onClick={() => dialog.current?.close()}>{ar ? 'إغلاق' : 'Close'} ×</button>
            {selected !== null && <img src={photos[selected]} alt={photoLabel(selected)} className="max-h-[75dvh] max-w-[90vw] object-contain" />}
          </dialog>
        </section>
      )}
      <footer className="mx-auto mt-12 max-w-xl">
        <span aria-hidden style={{ color: shade.accent }}>✦</span>
        {guestLine && <p className="mt-4" dir="auto">{guestLine}</p>}
        <h2 className="my-4 font-display text-3xl font-bold">{ar ? 'شكرًا من القلب' : 'With heartfelt thanks'}</h2>
        {thanks && <p dir="auto" className="text-lg leading-loose whitespace-pre-wrap">{thanks}</p>}
      </footer>
    </main>
  );
}
