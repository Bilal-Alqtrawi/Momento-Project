import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';
import { SimplePage } from '@/components/common/SimplePage';
import { Editor } from '@/components/create/Editor';
import { getEditable, getSession } from '@/lib/mock';

export const metadata: Metadata = { title: 'المحرر', robots: { index: false } };

/** المحرر السهل (لوح SimpleEditor، والجوال M-Editor) */
export default async function EditorPage({ params }: { params: Promise<{ draftId: string }> }) {
  const [data, me] = await Promise.all([getEditable((await params).draftId), getSession()]);
  if (!data) notFound();
  if (data.invitation.design && data.editable) redirect(`/org/editor/${data.invitation.id}`);
  if (!data.editable) {
    return (
      <SimplePage title="التعديل مقفل" href="/account" action="بطاقاتي">
        يُقفل التعديل يوم المناسبة وبعدها، وتبقى الدعوة منشورة كما هي.
      </SimplePage>
    );
  }
  return (
    <Suspense>
      <Editor invitation={data.invitation} published={data.published} dashboardHref={me ? (me.type === 'organizer' ? '/org' : '/account') : null} />
    </Suspense>
  );
}
