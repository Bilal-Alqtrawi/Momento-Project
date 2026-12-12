import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PreviewStage } from '@/components/create/PreviewStage';
import { InvitationExperience } from '@/components/invitation/InvitationExperience';
import { withPlaceholders } from '@/lib/draft';
import { getEditable } from '@/lib/mock';

export const metadata: Metadata = { title: 'معاينة', robots: { index: false, follow: false } };

/** معاينة خاصة بصاحب الدعوة: ?full=1 تجربة الضيف كاملة (بدون احتساب مشاهدة) */
export default async function PreviewPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ full?: string }> }) {
  const data = await getEditable((await params).id);
  if (!data) notFound();
  const invitation = withPlaceholders({ ...data.invitation, status: 'draft' as const });
  if ((await searchParams).full) return <InvitationExperience inv={invitation} guestLine={null} preview />;
  return <PreviewStage initial={invitation} />;
}
