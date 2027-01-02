import { TemplateArt } from '@/components/landing/TemplateArt';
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
 * إطار كرت الدعوة بالحساب: الغلاف من الحافة للحافة (FullCover) وتحته جسم أبيض.
 * مختلف بقصد عن كرت المعرض (TemplateCover) اللي كله بلون القالب: هون دعوة العميل، وهناك قالب للاختيار.
 * الغلاف رسمة حيّة بمئات العناصر: ما تحرّكوا الظل ولا تكبّروا الرسمة مع المؤشر، لأنها بتنرسم من جديد كل إطار.
 * @container/card عشان المحتوى يضغط حاله لما الكرت يضيق (كرتين على الجوال).
 */
export const COVER_CARD =
  'group @container/card relative isolate flex h-full min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-card-sm ring-1 ring-plum/10 hover:shadow-card hover:ring-plum/30 motion-safe:transition-[translate]! motion-safe:duration-300 motion-safe:ease-soft motion-safe:hover:-translate-y-1';

/** الغلاف بأعلى الكرت (3:4، أقصر من غلاف المعرض) بعرضه كله، وخط خفيف تحته عشان الأغلفة الفاتحة تنفصل عن الأبيض */
export function FullCover({ card }: { card: InvitationCard }) {
  return (
    <span className="relative block overflow-hidden">
      <CardCover card={card} pill={false} className="aspect-[3/4]!" />
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-line" />
    </span>
  );
}

/** عدّاد أسفل الكرت: الضيوف أو مشاهدات النسخة التجريبية */
export function CoverMeter({ label, shortLabel = label, text, value, max }: { label: string; /** للكرت الضيّق (الجوال) */ shortLabel?: string; text: string; value: number; max: number }) {
  const filled = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <span className="flex flex-col gap-1.5">
      <span className="flex justify-between gap-3 text-[13px] text-ink-3">
        <span className="@max-[15rem]/card:hidden">{label}</span>
        <span className="hidden @max-[15rem]/card:inline">{shortLabel}</span>
        <bdi className="shrink-0 font-semibold text-ink tabular-nums">{text}</bdi>
      </span>
      <span aria-hidden className="relative block h-1.5 overflow-hidden rounded-full bg-rose">
        <span className="absolute inset-y-0 start-0 rounded-full bg-plum" style={{ width: `${filled}%` }} />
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
