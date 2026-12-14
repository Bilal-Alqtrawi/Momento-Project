'use server';

/** TODO(backend): POST /api/orders/:id/pay عن طريق مزوّد الدفع. بيانات البطاقة ما بتمر من عنا */
import { MEMORY_ENABLED } from '@/lib/features';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { mutate } from '../server/db';
import { afterPayment, settle } from '../server/orders';
import { requireUser } from '../server/session';

export async function payOrder(
  orderId: string,
  method: 'card' | 'wallet' | 'local' | 'points',
  outcome: 'success' | 'failure' = 'success',
): Promise<void> {
  const user = await requireUser();
  const next = await mutate((data) => {
    const order = data.orders.find((o) => o.id === orderId && o.userId === user.id);
    const payer = data.users.find((u) => u.id === user.id);
    if (!order || !payer || (!MEMORY_ENABLED && order.type === 'memoryExtension')) return '/account';
    if (order.status === 'paid') return afterPayment(order, data);
    if (order.type === 'invitation' && data.invitations.some((i) => i.id === order.invitationId && i.paid))
      return afterPayment(order, data);

    const usePoints = method === 'points' && order.type === 'invitation' && payer.freeInvites > 0;
    order.method = method;
    order.status = method === 'local' ? 'pending' : (method === 'points' ? usePoints : outcome === 'success') ? 'paid' : 'failed';
    if (order.status !== 'paid') return `/checkout/${order.id}/${order.status}`;
    if (usePoints) payer.freeInvites -= 1;
    settle(data, order);
    return afterPayment(order, data);
  });
  revalidatePath('/account', 'layout');
  revalidatePath('/org', 'layout');
  redirect(next);
}

/** وضع التجربة: بيأكّد الدفع المحلي بدل ما تأكده الإدارة */
export async function confirmLocalPayment(orderId: string): Promise<void> {
  const user = await requireUser();
  const next = await mutate((d) => {
    const order = d.orders.find((o) => o.id === orderId && o.userId === user.id && o.status === 'pending' && o.method === 'local');
    if (!order || (!MEMORY_ENABLED && order.type === 'memoryExtension')) return '/account';
    if (order.type === 'invitation' && d.invitations.some((i) => i.id === order.invitationId && i.paid)) return afterPayment(order, d);
    order.status = 'paid';
    settle(d, order);
    return afterPayment(order, d);
  });
  revalidatePath('/account', 'layout');
  revalidatePath('/org', 'layout');
  redirect(next);
}
