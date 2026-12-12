import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CardsDashboard } from '@/components/account/CardsDashboard';
import { DashboardHeader } from '@/components/account/DashboardHeader';
import { ReviewPrompt } from '@/components/account/ReviewPrompt';
import { ACCOUNT } from '@/lib/i18n';
import { getMe, getMyInvitations, getSettings } from '@/lib/mock';

export const metadata: Metadata = { title: ACCOUNT.ar.nav.cards, robots: { index: false } };

/** بيانات خاصة بالمستخدم ومعتمدة على الوقت، ما بتنعمل وقت البناء */
export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const [me, cards, settings] = await Promise.all([getMe(), getMyInvitations(), getSettings()]);
  if (me.type === 'organizer') redirect('/org');
  const toReview = cards.find((c) => c.status === 'memory' && !c.reviewed);

  return (
    <>
      <DashboardHeader name={me.name} />
      <CardsDashboard initialCards={cards} points={me.points} settings={settings} now={Date.now()} />
      {toReview && <ReviewPrompt card={toReview} />}
    </>
  );
}
