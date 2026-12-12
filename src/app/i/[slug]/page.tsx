import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getInvitation } from '@/lib/mock';
import { InvitationView, invitationMetadata } from './shared';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const inv = await getInvitation((await params).slug);
  return inv ? invitationMetadata(inv) : { title: 'الدعوة غير موجودة', robots: { index: false } };
}

/** الرابط العام: الغلاف بيقول "إلى حضرة ضيوفنا الكرام" */
export default async function PublicInvitationPage({ params }: Props) {
  const inv = await getInvitation((await params).slug);
  if (!inv || inv.status === 'draft') notFound();
  return <InvitationView inv={inv} guestLine={null} />;
}
