'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { formatEventDate, formatEventTime } from '@/lib/format';
import { findTemplate } from '@/lib/catalog';
import { recordView } from '@/lib/actions/invitations';
import { t, UI } from '@/lib/i18n';
import type { Invitation, Lang } from '@/lib/types';
import { cn } from '@/lib/cn';
import { CalendarSheet } from './CalendarSheet';
import { DesignedInvite } from '@/components/studio/Artboard';
import { MemoryBody } from './MemoryBody';
import { Cover } from './Cover';
import { InvitationBody } from './InvitationBody';
import { isLive } from './live/config';

type Phase = 'cover' | 'opening' | 'open';

/** مدة فتح الغلاف قبل ما يختفي (انقسام 0.9 ث) */
const OPEN_MS = 950;
/** نقش العمر: الذهب بيسيل (1.7 ث) وبعدها البوابة بتنفتح */
const EMBLEM_OPEN_MS = 3300;
/** الطرحة بترتفع بالكامل */
const VEIL_OPEN_MS = 1950;

/**
 * تجربة الضيف كاملة: الغلاف ← حركة الفتح ← الأقسام بتطلع وحدة ورا الثانية.
 * الموسيقى بتبدأ مع ضغطة الغلاف (المتصفحات بتمنع التشغيل التلقائي قبل أي ضغطة).
 */
export function InvitationExperience({ inv, guestLine, preview = false }: { inv: Invitation; guestLine: string | null; preview?: boolean }) {
  const counted = useRef(false);
  const [phase, setPhase] = useState<Phase>(inv.memory ? 'open' : 'cover');
  const [lang, setLang] = useState<Lang>('ar');
  const [muted, setMuted] = useState(Boolean(inv.memory));
  // المتصفح منع الصوت لأن الغلاف انفتح بدون ضغطة من الضيف
  const [blocked, setBlocked] = useState(false);
  const [calOpen, setCalOpen] = useState(false);
  const [bodyDelay, setBodyDelay] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const musicButton = useRef<HTMLButtonElement>(null);
  const silent = muted || blocked;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const ui = UI[lang];
  const dir = lang === 'en' ? 'ltr' : 'rtl';
  const bilingual = inv.lang === 'both';
  const { art } = findTemplate(inv.templateId);
  // المشهد الحي واحد للغلاف والدعوة، فالدعوة موجودة من الأول تحت الختم
  const live = isLive(art);

  useEffect(() => () => clearTimeout(timer.current), []);

  // عدّاد المشاهدات: مرة وحدة لكل فتحة صفحة، بدون أي معلومات عن الضيف
  useEffect(() => {
    if (preview || counted.current) return;
    counted.current = true;
    recordView(inv.slug).catch(() => {});
  }, [inv.slug, preview]);

  const startMusic = useCallback(() => {
    if (!inv.music || muted) return;
    audio.current?.play().then(
      () => setBlocked(false),
      (e: DOMException) => {
        if (e.name === 'NotAllowedError') setBlocked(true);
      },
    );
  }, [inv.music, muted]);

  // أول ضغطة بأي مكان بتشغّلها. زر الموسيقى إله منطقه
  useEffect(() => {
    if (!blocked || muted) return;
    const resume = (e: Event) => {
      if (!musicButton.current?.contains(e.target as Node)) startMusic();
    };
    window.addEventListener('click', resume);
    return () => window.removeEventListener('click', resume);
  }, [blocked, muted, startMusic]);

  const open = () => {
    if (phase !== 'cover') return;
    const moving = inv.coverMode === 'opening' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doors = moving && art === 'emblem';
    const veil = moving && art === 'veil';
    if (doors) setBodyDelay(2);
    if (veil) setBodyDelay(1);
    setPhase('opening');
    startMusic();
    timer.current = setTimeout(() => setPhase('open'), doors ? EMBLEM_OPEN_MS : veil ? VEIL_OPEN_MS : OPEN_MS);
  };

  const skip = () => {
    clearTimeout(timer.current);
    setSkipped(true);
    setPhase('open');
    startMusic();
  };

  const toggleMute = () => {
    const next = !silent;
    setMuted(next);
    setBlocked(false);
    if (!audio.current) return;
    if (next) audio.current.pause();
    else audio.current.play().catch(() => {});
  };

  const couple = `${t(inv.bride, lang)} & ${t(inv.groom, lang)}`;
  const calendarEvent = {
    title: `${ui.occasion[inv.occasion]} · ${couple}`,
    location: [t(inv.venue, lang), t(inv.address, lang)].filter(Boolean).join('، '),
    start: inv.eventAt,
    url: typeof window !== 'undefined' ? window.location.href : undefined,
  };

  return (
    <div dir={dir} lang={lang} className="relative">
      {inv.status === 'memory' && inv.memory ? (
        <MemoryBody inv={inv} memory={inv.memory} lang={lang} guestLine={guestLine} />
      ) : inv.design ? <DesignedInvite inv={inv} lang={lang} guest={guestLine} open={skip} /> : (phase !== 'cover' || live) && (
        <InvitationBody inv={inv} lang={lang} animate delay={bodyDelay} closed={phase === 'cover'} skipped={skipped} onAddToCalendar={() => setCalOpen(true)} />
      )}

      {!inv.design && phase !== 'open' && (
        <Cover inv={inv} lang={lang} guestLine={guestLine} opening={phase === 'opening'} onOpen={open} onSkip={skip} />
      )}

      {/* أزرار ثابتة: اللغة (جهة البداية) والموسيقى (جهة النهاية) */}
      {bilingual && (
        <button
          type="button"
          onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          lang={lang === 'ar' ? 'en' : 'ar'}
          className="fixed start-5 top-5 z-40 rounded-full border border-white/30 bg-ink/60 px-3.5 py-1.5 text-xs font-bold text-white md:start-10 md:top-8"
        >
          {ui.switchLang}
        </button>
      )}
      {inv.music && phase !== 'cover' && (
        <button
          ref={musicButton}
          data-keep-tour
          type="button"
          onClick={toggleMute}
          aria-pressed={silent}
          aria-label={silent ? ui.unmuteLabel : ui.muteLabel}
          className={cn(
            'fixed end-5 top-5 z-40 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-ink/60 px-3 py-1.5 text-xs font-semibold text-white md:end-10 md:top-8',
          )}
        >
          <svg aria-hidden width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5 6 9H3v6h3l5 4V5z" />
            <path d={silent ? 'M22 9l-6 6M16 9l6 6' : 'M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13'} />
          </svg>
          {silent ? ui.musicOff : ui.musicOn}
        </button>
      )}
      {inv.music && <audio ref={audio} src={inv.music.src} loop preload="none" />}

      {!inv.memory && !inv.design && <CalendarSheet
        open={calOpen}
        onClose={() => setCalOpen(false)}
        ui={ui}
        event={calendarEvent}
        summary={`${formatEventDate(inv.eventAt, inv.timeZone, lang)} · ${formatEventTime(inv.eventAt, inv.timeZone, lang)} · ${t(inv.venue, lang)}`}
        uid={inv.id}
        dir={dir}
      />}
    </div>
  );
}
