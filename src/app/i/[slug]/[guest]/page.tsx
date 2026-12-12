import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getGuest, getInvitation } from '@/lib/mock';
import { InvitationView, invitationMetadata } from '../shared';

type Props = { params: Promise<{ slug: string; guest: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const inv = await getInvitation((await params).slug);
  // نفس معاينة الرابط العام — بدون اسم الضيف
  return inv ? invitationMetadata(inv) : { title: 'الدعوة غير موجودة', robots: { index: false } };
}

/** رابط خاص لكل ضيف: الغلاف بيقول "إلى حضرة الأستاذ أحمد وعائلته" */
export default async function GuestInvitationPage({ params }: Props) {
  const { slug, guest: guestSlug } = await params;
  const inv = await getInvitation(slug);
  if (!inv || inv.status === 'draft') notFound();
  const guest = await getGuest(inv, guestSlug);
  if (!guest) notFound();
  const guestLine = [guest.title, guest.name].filter(Boolean).join(' ');
  return <InvitationView inv={inv} guestLine={guestLine} />;
}
