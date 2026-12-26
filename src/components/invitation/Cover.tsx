'use client';

import type { CSSProperties } from 'react';
import { t, UI } from '@/lib/i18n';
import type { Invitation, Lang } from '@/lib/types';
import { cn } from '@/lib/cn';
import { findTemplate } from '@/lib/catalog';
import { EmblemCover } from './emblem/EmblemCover';
import { isLive } from './live/config';
import { LiveCover } from './live/LiveCover';
import { SceneCover } from './SceneCover';
import { sceneOf } from './scenes/Scene';
import { Seal } from './Seal';
import { VeilCover } from './veil/VeilCover';

export interface CoverProps {
  inv: Invitation;
  lang: Lang;
  /** "الأستاذ أحمد وعائلته" أو null للرابط العام */
  guestLine: string | null;
  opening: boolean;
  onOpen: () => void;
  onSkip: () => void;
  /** معاينة جوّا إطار: بيملا الأب بدل الشاشة، وبدون زر التخطي */
  embedded?: boolean;
}

/**
 * الغلاف: نصّين (فوق وتحت) بينفتحوا لما الضيف يضغط، والختم بالنص.
 * على الكمبيوتر الغلاف بطاقة 520×700 بنص الشاشة.
 */
export function Cover(props: CoverProps) {
  const { inv, lang, guestLine, opening, onOpen, onSkip, embedded = false } = props;
  const ui = UI[lang];
  const s = inv.shade;
  const photo = inv.coverMode === 'photo' && inv.cover ? inv.cover : null;
  // قوالب المشاهد إلها غلافها. إذا العميل اختار صورة، الصورة بتاخد مكان المشهد
  const { art } = findTemplate(inv.templateId);
  if (!photo && art === 'emblem') return <EmblemCover {...props} />;
  if (!photo && art === 'veil') return <VeilCover {...props} />;
  if (!photo && isLive(art)) return <LiveCover {...props} art={art} />;
  const scene = photo ? null : sceneOf(inv.templateId);
  if (scene) return <SceneCover {...props} art={scene} />;
  // فوق الصورة الكتابة دايماً فاتحة
  const main = photo ? '#FFFFFF' : s.main;
  const accent = photo ? '#F6B04F' : s.accent;
  const muted = photo ? 'rgba(255,255,255,0.8)' : s.muted;

  const half = (pos: 'top' | 'bottom'): CSSProperties =>
    photo
      ? {}
      : s.bg.includes('gradient(')
        ? { backgroundImage: s.bg, backgroundSize: '100% 200%', backgroundPosition: pos }
        : { backgroundColor: s.bg };

  const photoLayer = (pos: 'top' | 'bottom') =>
    photo && (
      <span aria-hidden className="absolute inset-x-0 h-[200%] overflow-hidden" style={{ top: pos === 'top' ? 0 : '-100%' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.src}
          alt=""
          className="size-full object-cover"
          style={{
            objectPosition: `${photo.focusX}% ${photo.focusY}%`,
            transform: `scale(${photo.zoom / 100})`,
            transformOrigin: `${photo.focusX}% ${photo.focusY}%`,
          }}
        />
        <span className="absolute inset-0 bg-black" style={{ opacity: photo.overlay / 100 }} />
      </span>
    );

  return (
    <div
      className={cn(
        'flex items-center justify-center transition-opacity duration-500',
        embedded ? 'absolute inset-0' : 'fixed inset-0 z-30 md:bg-[radial-gradient(ellipse_at_50%_40%,#6A0246,#2A0820_75%)]',
        opening && 'pointer-events-none opacity-0 delay-[350ms] md:opacity-0',
      )}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={ui.openInvite}
        className={cn(
          'relative block h-full w-full overflow-hidden text-center',
          !embedded && 'md:h-[700px] md:w-[520px] md:rounded-[34px] md:shadow-[0_40px_90px_rgba(0,0,0,0.45)]',
        )}
      >
        {/* النص الفوقاني */}
        <span
          className={cn('absolute inset-x-0 top-0 flex h-1/2 flex-col items-center justify-end gap-2 overflow-hidden px-8 pb-[72px]', opening && 'animate-split-up')}
          style={half('top')}
        >
          {photoLayer('top')}
          <span aria-hidden className="absolute inset-[14px] bottom-0 rounded-t-[30px] border border-b-0 opacity-60" style={{ borderColor: accent }} />
          {inv.coverMode === 'opening' && inv.opening && (
            <span className="relative mb-4 max-w-sm font-verse text-[19px] leading-[1.8] md:text-[22px]" style={{ color: accent }}>
              {t(inv.opening, lang)}
            </span>
          )}
          <span className="relative text-xs md:text-[15px]" style={{ color: muted }}>
            {ui.to}
          </span>
          <span className="relative font-display text-[22px] font-bold md:text-[32px]" style={{ color: main }}>
            {guestLine ?? ui.publicGuest}
          </span>
        </span>

        {/* النص التحتاني */}
        <span
          className={cn('absolute inset-x-0 bottom-0 flex h-1/2 flex-col items-center justify-start gap-1.5 overflow-hidden px-8 pt-[72px]', opening && 'animate-split-down')}
          style={half('bottom')}
        >
          {photoLayer('bottom')}
          <span aria-hidden className="absolute inset-[14px] top-0 rounded-b-[30px] border border-t-0 opacity-60" style={{ borderColor: accent }} />
          <span className="relative text-xs md:text-[15px]" style={{ color: accent }}>
            {ui.occasion[inv.occasion]}
          </span>
          <span className="relative font-display text-lg font-semibold md:text-[26px]" style={{ color: main }}>
            {t(inv.bride, lang)} &amp; {t(inv.groom, lang)}
          </span>
          <span className="absolute inset-x-0 bottom-11 flex animate-bob flex-col items-center gap-2 text-[13px] font-semibold md:bottom-14 md:text-[15px]" style={{ color: muted }}>
            <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 11V5a2 2 0 0 1 4 0v6M13 10a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v4a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.4L4.5 15a1.7 1.7 0 0 1 2.9-1.8L9 15" />
            </svg>
            {ui.tap}
          </span>
        </span>

        <Seal accent={accent} breaking={opening} />
      </button>

      {!opening && !embedded && (
        <button
          type="button"
          onClick={onSkip}
          className="absolute end-6 top-6 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur md:end-10 md:top-8"
        >
          {ui.skip}
        </button>
      )}
    </div>
  );
}
