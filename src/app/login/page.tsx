import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/auth/AuthShell';
import { LoginForm } from '@/components/auth/LoginForm';
import { getPendingDraft, getSession } from '@/lib/mock';
import { DEMO_PASSWORD } from '@/lib/server/seed';

export const metadata: Metadata = { title: 'تسجيل الدخول', robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = '' } = await searchParams;
  const [me, draft] = await Promise.all([getSession(), getPendingDraft()]);
  if (me) redirect(me.type === 'organizer' ? '/org' : '/account');

  const demo =
    // TODO(backend): أخفوها بالإطلاق الحقيقي بـ HIDE_DEMO=1
    process.env.HIDE_DEMO === '1'
      ? undefined
      : { password: DEMO_PASSWORD, accounts: [{ email: 'sara@email.com', label: 'حساب عميل' }, { email: 'studio@email.com', label: 'حساب منظّم' }] };

  return (
    <AuthShell draft={draft} headline="أهلاً بعودتكم" lead="دعواتكم وضيوفكم بانتظاركم.">
      <LoginForm next={next} demo={demo} />
    </AuthShell>
  );
}
