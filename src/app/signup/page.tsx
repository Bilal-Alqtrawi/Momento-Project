import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/auth/AuthShell';
import { SignupForm } from '@/components/auth/SignupForm';
import { getEditable, getPendingDraft, getSession, getSettings } from '@/lib/mock';

export const metadata: Metadata = { title: 'إنشاء حساب', robots: { index: false } };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string; type?: string }> }) {
  const { next = '', type } = await searchParams;
  const [me, draft, settings] = await Promise.all([getSession(), getPendingDraft(), getSettings()]);
  if (me) redirect(me.type === 'organizer' ? '/org' : '/account');
  const templateId = draft ? (await getEditable(draft.id))?.invitation.templateId : undefined;

  return (
    <AuthShell
      step={draft ? 3 : undefined}
      back={draft ? { href: `/create/${draft.id}/review`, label: 'العودة للمراجعة' } : undefined}
      draft={draft}
      templateId={templateId}
      headline={draft ? 'خطوة واحدة وتُنشر دعوتكم' : 'أهلاً بكم في Momento'}
      lead="من حسابكم تتابعون دعوتكم وضيوفكم ونقاطكم."
    >
      <SignupForm settings={settings} initialType={type === 'organizer' ? 'organizer' : 'customer'} next={next} />
    </AuthShell>
  );
}
