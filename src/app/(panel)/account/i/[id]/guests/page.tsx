import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GuestsManager } from '@/components/account/guests/GuestsManager';
import { ACCOUNT } from '@/lib/i18n';
import { getInvitationForCard, getInvitationGuests, getSettings } from '@/lib/mock';

export const metadata: Metadata = { title: ACCOUNT.ar.guests.title, robots: { index: false } };

/** بيانات خاصة بالمستخدم */
export const dynamic = 'force-dynamic';

export default async function GuestsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [data, guests, settings] = await Promise.all([getInvitationForCard(id), getInvitationGuests(id), getSettings()]);
  if (!data) notFound();

  return <GuestsManager key={id} card={data.card} invitation={data.invitation} initialGuests={guests} settings={settings} />;
}
