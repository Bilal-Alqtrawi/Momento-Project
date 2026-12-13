import { redirect } from 'next/navigation';
import { openOrder } from '@/lib/server/orders';
import { requireUser } from '@/lib/server/session';

export default async function OrgCreditPage({ searchParams }: { searchParams: Promise<{ pack?: string }> }) {
  const pack = Number((await searchParams).pack);
  const user = await requireUser(`/org/credit/checkout?pack=${pack}`);
  const orderId = await openOrder(user, 'orgPack', undefined, pack);
  redirect(orderId ? `/checkout/${orderId}` : '/org/credit');
}
