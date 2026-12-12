import { notFound, redirect } from 'next/navigation';
import { headers } from 'next/headers';
import Link from 'next/link';
import QRCode from 'qrcode';
import { ButtonLink, Logo } from '@/components/ui';
import { formatEventTime, formatShortDate, formatWeekday } from '@/lib/format';
import { UI } from '@/lib/i18n';
import { getInvitation, getMe, getMyInvitations, getSettings } from '@/lib/mock';
import { SharePanel } from './SharePanel';

/** "تم النشر" المدفوع والتجريبي (لوحا Success و Success-Trial). لصاحب الدعوة بس */
export async function PublishedScreen({ slug, trial }: { slug: string; trial: boolean }) {
  const [me, cards, inv, settings, head] = await Promise.all([getMe(), getMyInvitations(), getInvitation(slug), getSettings(), headers()]);
  const card = cards.find((c) => c.slug === slug);
  if (!inv || !card) notFound();
  const isTrial = inv.status === 'trial' || inv.status === 'stopped';
  if (isTrial !== trial) redirect(`/i/${slug}/${isTrial ? 'trial' : 'published'}`);

  const url = `${head.get('x-forwarded-proto') ?? 'http'}://${head.get('host')}/i/${slug}`;
  const qr = await QRCode.toDataURL(url, { margin: 1, width: 560 });
  const couple = `${inv.bride.ar} و${inv.groom.ar}`;
  const day = `${formatWeekday(inv.eventAt, inv.timeZone, 'ar')} ${formatShortDate(inv.eventAt, inv.timeZone)}`;
  const occasion = UI.ar.occasion[inv.occasion].replace('دعوة ', '');
  const messages = [
    { id: 'formal', label: 'رسمي', text: `بكل الحب، يسعدنا دعوتكم لحضور حفل ${occasion} ${couple} يوم ${day} ${formatEventTime(inv.eventAt, inv.timeZone, 'ar')} في ${inv.venue.ar}.\nتفاصيل الدعوة: ${url}` },
    { id: 'friendly', label: 'ودّي', text: `فرحتنا لا تكتمل إلا بكم ✨ ${couple} يدعونكم إلى حفل ${occasion} يوم ${day}.\n${url}` },
    { id: 'short', label: 'قصير', text: `دعوة ${occasion} ${couple}: ${url}` },
  ];
  const home = me.type === 'organizer' ? '/org' : '/account';

  return (
    <div className="flex min-h-dvh flex-col bg-hero text-white">
      <header className="flex items-center justify-between px-4 py-4 md:px-[4%]">
        <Link href="/">
          <Logo tone="light" height={44} />
        </Link>
        <ButtonLink href={home} variant="outline-light" size="sm">
          لوحة التحكم
        </ButtonLink>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-4 pb-14 text-center">
        <h1 className="mt-4 font-display text-3xl font-bold md:text-[44px]">{trial ? 'دعوتكم في وضع التجربة' : 'مبارك! دعوتكم منشورة'}</h1>
        <p className="text-white/80">
          {trial
            ? `يعمل الرابط حتى ${settings.trialViews} مشاهدات (استُخدم منها ${inv.viewsTotal})، ومشاهداتكم لا تُحتسب.`
            : 'أرسلوا الرابط لأحبابكم، أو ابدؤوا بإضافة أسماء ضيوفكم.'}
        </p>
        <div className="w-full">
          <SharePanel url={url} qr={qr} messages={messages} />
        </div>
        {trial && (
          <ButtonLink href={`/checkout/new?invitation=${card.id}&type=invitation`} variant="light" size="lg">
            الدفع لتفعيل الرابط الدائم
          </ButtonLink>
        )}
        <div className="grid w-full gap-3.5 text-start sm:grid-cols-2">
          <Link href={`/account/i/${card.id}/guests`} className="rounded-3xl border border-white/25 bg-white/10 p-5 hover:bg-white/15">
            <b>إضافة أسماء الضيوف</b>
            <p className="mt-1 text-[13px] leading-6 text-white/75">لكل ضيف رابط خاص واسمه على الغلاف.</p>
          </Link>
          <Link href="/account/points" className="rounded-3xl border border-white/25 bg-white/10 p-5 hover:bg-white/15">
            <b>
              <span className="text-gold">{settings.pointsForReward} نقطة</span> = دعوة مجانية
            </b>
            <p className="mt-1 text-[13px] leading-6 text-white/75">شاركوا رابط الإحالة واجمعوا النقاط.</p>
          </Link>
        </div>
        <span className="text-sm text-white/75">التعديل متاح حتى يوم المناسبة ({day})</span>
      </main>
    </div>
  );
}
