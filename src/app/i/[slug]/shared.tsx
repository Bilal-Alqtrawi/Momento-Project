import type { Metadata } from 'next';
import { ExpiredState, StoppedState } from '@/components/invitation/States';
import { GuestTour } from '@/components/invitation/GuestTour';
import { InvitationExperience } from '@/components/invitation/InvitationExperience';
import { formatEventDate } from '@/lib/format';
import { t, UI } from '@/lib/i18n';
import type { Invitation } from '@/lib/types';

/**
 * عنوان ومعاينة الرابط (واتساب وغيره).
 * ما بنحط اسم الضيف هون أبداً، حتى بالروابط الخاصة.
 */
export function invitationMetadata(inv: Invitation): Metadata {
  const title = `${(inv.memory ? UI.ar.memoryTitle : UI.ar.occasion)[inv.occasion]} ${t(inv.bride, 'ar')} & ${t(inv.groom, 'ar')}`;
  const description = inv.memory ? 'شاركونا ذكريات فرحتنا' : `${formatEventDate(inv.eventAt, inv.timeZone, 'ar')} · ${t(inv.venue, 'ar')} · افتحوا الدعوة`;
  return {
    title: { absolute: title },
    description,
    // الدعوات خاصة: ما بدنا محركات البحث تفهرسها
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'ar',
      siteName: 'Momento',
      // TODO(backend): صورة 1200×630 بتنعمل وقت النشر من الغلاف وبتنحفظ، وبيرجع رابطها مع الدعوة.
      // ImageResponse تبع Next ما بيدعم تشكيل الحروف العربية منيح، عشان هيك منولّدها على الخادم.
      // images: [{ url: inv.ogImageUrl, width: 1200, height: 630 }],
    },
  };
}

/** بيقرر شو بيشوف الضيف حسب حالة الدعوة */
export function InvitationView({ inv, guestLine }: { inv: Invitation; guestLine: string | null }) {
  if (inv.status === 'stopped') return <StoppedState />;
  if (inv.status === 'expired') return <ExpiredState inv={inv} />;
  // صفحة الذكرى ما إلها غلاف، والضيف بيتصفح صورها على مهله
  if (inv.status !== 'memory') return <GuestTour inv={inv} guestLine={guestLine} />;
  return <InvitationExperience inv={inv} guestLine={guestLine} />;
}
