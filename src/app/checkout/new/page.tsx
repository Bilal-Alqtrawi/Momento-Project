import { redirect } from 'next/navigation';
import { openOrder } from '@/lib/server/orders';
import { requireUser } from '@/lib/server/session';

/** بينشئ طلب (أو بيرجّع المعلّق) وبيحوّل على صفحة دفعه. TODO(backend): POST /api/orders */
export default async function NewOrderPage({ searchParams }: { searchParams: Promise<{ type?: string; invitation?: string }> }) {
  const { type, invitation = '' } = await searchParams;
  const user = await requireUser(`/checkout/new?invitation=${encodeURIComponent(invitation)}&type=${encodeURIComponent(type ?? '')}`);
  const orderId = type === 'invitation' || type === 'extraNames' || type === 'memoryExtension' ? await openOrder(user, type, invitation) : null;
  redirect(orderId ? `/checkout/${orderId}` : '/account');
}
