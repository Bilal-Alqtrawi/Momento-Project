import type { ReactNode } from 'react';
import { coverPhoneOf, isLive, LIVE, liveVars, UNIT_VAR } from '@/components/invitation/live/config';
import { findTemplate, templateShades } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { UI } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { CARDS_VERSION } from './TemplateArt';

/**
 * غلاف قالب حيّ بشاشة جوال كاملة (زخرفة): صورة المشهد، الختم، اسم الضيف، وزر الفتح.
 * القالب لازم تكون إله صورة بـ public/templates/phone (540×1124). الأب بيحدد المقاس، والنسبة قريبة من 0.48.
 */
export function PhoneCover({ slug, guest, guestLarge = false, lang = 'ar', tapUnderSeal = false, lazy = false, className }: { slug: string; guest?: ReactNode; /** اسم الضيف هو بطل الصورة (سكشن الدعوة الخاصة) */ guestLarge?: boolean; lang?: Lang; /** الجوال المقصوص من تحت: الزر تحت الختم عشان يضل باين */ tapUnderSeal?: boolean; /** تحت أول شاشة: الصور ما بتزاحم صور الهيرو */ lazy?: boolean; className?: string }) {
  const { art } = findTemplate(slug);
  const shade = templateShades(slug)[0];
  if (!isLive(art)) return null;
  const tap = (
    <span className="rounded-full px-[calc(var(--u)*0.065)] py-[calc(var(--u)*0.03)] text-[length:calc(var(--u)*0.046)] leading-tight font-bold whitespace-nowrap shadow-on-plum-sm" style={{ background: shade.btnBg, color: shade.btnFg }}>
      {UI[lang].tap}
    </span>
  );
  return (
    <div dir={lang === 'en' ? 'ltr' : 'rtl'} className={cn('@container-size relative overflow-hidden text-center', className)} style={{ ...liveVars(shade), background: shade.bg }}>
      <div className={cn('absolute inset-0', UNIT_VAR)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={coverPhoneOf(shade)} alt="" width={540} height={1124} loading={lazy ? 'lazy' : undefined} decoding="async" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-x-0 flex flex-col items-center gap-[calc(var(--u)*0.045)]" style={{ top: LIVE[art].sealTop }}>
          {/* الختم صورة جاهزة (npm run cards) بهامش 20% للظل */}
          <span className="relative block aspect-square" style={{ width: LIVE[art].sealSize }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/templates/seals/${art}.webp?v=${CARDS_VERSION}`} alt="" width={420} height={420} loading={lazy ? 'lazy' : undefined} decoding="async" className="absolute -inset-[20%] size-[140%] max-w-none" />
          </span>
          {guest && (
            <span className="flex max-w-[86%] min-w-1/2 flex-col rounded-xl border border-(--lv-line) bg-(--lv-card) px-[calc(var(--u)*0.06)] py-[calc(var(--u)*0.02)]">
              <span className="text-[length:calc(var(--u)*0.034)]" style={{ color: shade.muted }}>{UI[lang].to}</span>
              <span className={cn('font-display leading-snug font-bold', guestLarge ? 'text-[length:calc(var(--u)*0.068)]' : 'text-[length:calc(var(--u)*0.046)]')} style={{ color: shade.main }}>{guest}</span>
            </span>
          )}
          {tapUnderSeal && tap}
        </div>
        {!tapUnderSeal && <div className="absolute inset-x-0 bottom-[6%] flex justify-center">{tap}</div>}
      </div>
    </div>
  );
}
