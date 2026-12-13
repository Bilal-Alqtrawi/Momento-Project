'use server';

/** TODO(backend): POST /api/orders/:id/pay عن طريق مزوّد الدفع. بيانات البطاقة ما بتمر من عنا */
import { redirect } from 'next/navigation';
import { db, mutate } from '../server/db';
import { afterPayment, settle } from '../server/orders';
import { requireUser } from '../server/session';

export async function payOrder(orderId: string, method: 'card' | 'wallet' | 'local' | 'points', outcome: 'success' | 'failure' = 'success'): Promise<void> {
  const user = await requireUser();
  const data = await db();
  const order = data.orders.find((o) => o.id === orderId && o.userId === user.id);
  if (!order) redirect('/account');
  if (order.status === 'paid') redirect(afterPayment(order, data));

  const usePoints = method === 'points' && order.type === 'invitation' && user.freeInvites > 0;
  const status = method === 'local' ? 'pending' : method === 'points' ? (usePoints ? 'paid' : 'failed') : outcome === 'success' ? 'paid' : 'failed';

  await mutate((d) => {
    const target = d.orders.find((o) => o.id === orderId)!;
    Object.assign(target, { method, status });
    if (usePoints) d.users.find((u) => u.id === user.id)!.freeInvites -= 1;
    if (status === 'paid') settle(d, target);
  });

  if (status === 'failed') redirect(`/checkout/${orderId}/failed`);
  if (status === 'pending') redirect(`/checkout/${orderId}/pending`);
  redirect(afterPayment(order, await db()));
}

/** وضع التجربة: بيأكّد الدفع المحلي بدل ما تأكده الإدارة */
export async function confirmLocalPayment(orderId: string): Promise<void> {
  const user = await requireUser();
  const next = await mutate((d) => {
    const order = d.orders.find((o) => o.id === orderId && o.userId === user.id && o.status === 'pending' && o.method === 'local');
    if (!order) return '/account';
    order.status = 'paid';
    settle(d, order);
    return afterPayment(order, d);
  });
  redirect(next);
}
