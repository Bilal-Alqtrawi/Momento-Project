import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { FlowHeader } from '@/components/flow/FlowHeader';
import { Button, ButtonLink } from '@/components/ui';
import { confirmLocalPayment } from '@/lib/actions/orders';
import { db } from '@/lib/server/db';
import { afterPayment } from '@/lib/server/orders';
import { getOrder } from '@/lib/mock';

export const metadata: Metadata = { title: 'بانتظار تأكيد الدفع', robots: { index: false } };

export default async function PayPendingPage({ params }: { params: Promise<{ orderId: string }> }) {
  const data = await getOrder((await params).orderId);
  if (!data) notFound();
  if (data.order.status === 'paid') redirect(afterPayment(data.order, await db()));

  return (
    <div className="flex min-h-dvh flex-col bg-tint">
      <FlowHeader />
      <main className="flex flex-1 items-center justify-center p-5">
        <div className="flex w-full max-w-lg flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-card-sm">
          <h1 className="font-display text-2xl font-bold">بانتظار تأكيد الدفع</h1>
          <p className="leading-7 text-ink-2">
            رقم الطلب <b dir="ltr">{data.order.id}</b>. نؤكد الدفع المحلي خلال 24 ساعة كحد أقصى، ويصلكم إشعار على واتساب.
          </p>
          <ButtonLink href="/account">لوحة التحكم</ButtonLink>
          <form action={confirmLocalPayment.bind(null, data.order.id)} className="mt-3 flex flex-col items-center gap-2 border-t border-line pt-4">
            <span className="text-xs text-warning">وضع تجريبي</span>
            <Button type="submit" variant="neutral" size="sm">
              محاكاة تأكيد الإدارة
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
