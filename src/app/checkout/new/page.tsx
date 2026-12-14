import { redirect } from 'next/navigation';
import { openOrder } from '@/lib/server/orders';
import { requireUser } from '@/lib/server/session';

/** بينشئ طلب (أو بيرجّع المعلّق) وبيحوّل على صفحة دفعه. TODO(backend): POST /api/orders */
export default async function NewOrderPage({ searchParams }: { searchParams: Promise<{ type?: string; invitation?: string; names?: string | string[] }> }) {
  const { type, invitation = '', names } = await searchParams;
  const pack = type === 'extraNames' ? (typeof names === 'string' && /^\d+$/.test(names) ? Number(names) : 0) : undefined;
  const user = await requireUser(`/checkout/new?invitation=${encodeURIComponent(invitation)}&type=${encodeURIComponent(type ?? '')}${pack ? `&names=${pack}` : ''}`);
  const orderId = type === 'invitation' || type === 'extraNames' || type === 'memoryExtension' ? await openOrder(user, type, invitation, pack) : null;
  redirect(orderId ? `/checkout/${orderId}` : '/account');
}
