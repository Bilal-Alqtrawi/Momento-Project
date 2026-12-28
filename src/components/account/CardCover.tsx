import type { CSSProperties } from 'react';
import { isLive } from '@/components/invitation/live/config';
import { TemplateArt } from '@/components/landing/TemplateArt';
import { baseOf } from '@/components/landing/TemplateCover';
import { findTemplate } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { emblemDay } from '@/lib/emblem';
import type { InvitationCard } from '@/lib/types';

/** غلاف الدعوة نفسها (2:3) بأي عرض: قالبها ودرجتها وأسماؤها. زخرفة، والاسم بينكتب جنبها */
export function CardCover({ card, pill, className }: { card: InvitationCard; pill?: boolean; className?: string }) {
  return (
    <TemplateArt
      art={findTemplate(card.templateId).art}
      shade={card.shade}
      pill={pill}
      names={[card.bride.ar, card.groom.ar]}
      day={emblemDay(card.eventAt, card.timeZone)}
      className={cn('relative isolate overflow-hidden', className)}
    />
  );
}

/**
 * إطار كرت الدعوة بستايل المعرض (TemplateCover). لازم معه coverVars.
 * الغلاف رسمة حيّة بمئات العناصر: ما تحرّكوا الظل ولا تكبّروا الرسمة مع المؤشر، لأنها بتنرسم من جديد كل إطار.
 * @container/card عشان المحتوى يضغط حاله لما الكرت يضيق (كرتين على الجوال).
 */
export const COVER_CARD =
  'group @container/card relative isolate flex h-full min-w-0 flex-col overflow-hidden rounded-2xl bg-(--card-base) shadow-card-sm ring-1 ring-ink/8 hover:shadow-phone motion-safe:transition-[translate]! motion-safe:duration-300 motion-safe:ease-soft motion-safe:hover:-translate-y-1';

/** ألوان الكرت من درجة الدعوة نفسها */
export function coverVars({ templateId, shade }: InvitationCard) {
  return { '--card-base': baseOf(findTemplate(templateId).art, shade), '--card-ink': shade.main, '--card-muted': shade.muted } as CSSProperties;
}

/** الغلاف بأعلى الكرت (3:4، أقصر من غلاف المعرض)، وأسفله بيذوب بلون القالب */
export function FadingCover({ card }: { card: InvitationCard }) {
  return (
    // النص بيغطي آخر 2px من الصورة، عشان ما يبيّن خط من حافتها
    <span className="relative -mb-0.5 block overflow-hidden">
      <CardCover card={card} pill={false} className="aspect-[3/4]!" />
      <span aria-hidden className={cn('absolute inset-x-0 -bottom-px bg-linear-to-t from-(--card-base) from-[3px] to-transparent', isLive(findTemplate(card.templateId).art) ? 'h-[12%]' : 'h-[3%]')} />
    </span>
  );
}

/** عدّاد بلون الكرت: الضيوف أو مشاهدات النسخة التجريبية */
export function CoverMeter({ label, text, value, max }: { label: string; text: string; value: number; max: number }) {
  const filled = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <span className="flex flex-col gap-1.5">
      <span className="flex justify-between gap-3 text-[13px] text-(--card-muted)">
        <span>{label}</span>
        <bdi className="font-semibold text-(--card-ink) tabular-nums">{text}</bdi>
      </span>
      <span aria-hidden className="relative block h-1.5 overflow-hidden rounded-full">
        <span className="absolute inset-0 bg-(--card-ink) opacity-20" />
        <span className="absolute inset-y-0 start-0 rounded-full bg-(--card-ink)" style={{ width: `${filled}%` }} />
      </span>
    </span>
  );
}

/** مصغّرة الغلاف للجداول والقوائم. العرض على الإطار، لأن الرسمة دايماً بتعبّي عرض الأب */
export function CardMini({ card }: { card: InvitationCard }) {
  return (
    <span aria-hidden className="block w-12 flex-none overflow-hidden rounded-lg shadow-card-sm ring-1 ring-ink/10">
      <CardCover card={card} />
    </span>
  );
}
