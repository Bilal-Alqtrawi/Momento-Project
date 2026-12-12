import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Review } from '@/components/create/Review';
import { FlowHeader } from '@/components/flow/FlowHeader';
import { ButtonLink } from '@/components/ui';
import { getEditable, getSession, getSettings, suggestSlug } from '@/lib/mock';

export const metadata: Metadata = { title: 'المراجعة والنشر', robots: { index: false } };

/** مراجعة ونشر (لوح Package، والجوال M-Review) */
export default async function ReviewPage({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = await params;
  const [data, me, settings] = await Promise.all([getEditable(draftId), getSession(), getSettings()]);
  if (!data) notFound();
  if (!data.editable) redirect(`/create/${draftId}`);

  return (
    <div className="min-h-dvh bg-tint">
      <FlowHeader
        step={2}
        action={
          <ButtonLink href={`/create/${draftId}`} variant="neutral" size="sm">
            العودة للمحرر
          </ButtonLink>
        }
      />
      <Review
        invitation={data.invitation}
        published={data.published}
        paid={data.paid}
        suggestedSlug={data.published ? data.invitation.slug : await suggestSlug(data.invitation)}
        settings={settings}
        me={me ? { type: me.type, credit: me.orgCredit?.balance ?? 0 } : null}
      />
    </div>
  );
}
