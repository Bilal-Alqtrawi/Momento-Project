import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { cardTitle } from '@/components/account/cardState';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { orderTitle } from '@/components/checkout/orderTitle';
import { FlowHeader } from '@/components/flow/FlowHeader';
import { ButtonLink } from '@/components/ui';
import { findTemplate } from '@/lib/catalog';
import { formatNumber, formatShortDate } from '@/lib/format';
import { t } from '@/lib/i18n';
import { db } from '@/lib/server/db';
import { afterPayment } from '@/lib/server/orders';
import { getOrder, getSettings } from '@/lib/mock';

export const metadata: Metadata = { title: 'الدفع', robots: { index: false } };

/** الدفع (لوح Checkout، والجوال M-Checkout) */
export default async function CheckoutPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const [data, settings] = await Promise.all([getOrder(orderId), getSettings()]);
  if (!data) notFound();
  const { order, card, templateId, userName, freeInvites } = data;
  if (order.status === 'paid') redirect(afterPayment(order, await db()));

  const amount = `${formatNumber(order.amount)} ${settings.currency}`;
  const back = order.type === 'orgPack' ? '/org' : order.type === 'invitation' ? `/create/${order.invitationId}/review` : '/account';

  return (
    <div className="min-h-dvh bg-tint">
      <FlowHeader step={order.type === 'invitation' ? 3 : undefined} action={<span className="text-sm font-semibold">{userName}</span>} />
      <main className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-6 px-4 py-8 lg:grid-cols-[1.6fr_1fr]">
        <section className="flex flex-col gap-5 rounded-3xl bg-white p-5 md:p-8">
          <div>
            <h1 className="font-display text-[28px] font-bold">الدفع</h1>
            <p className="text-ink-2">أهلاً {userName}، اختاروا طريقة الدفع.</p>
          </div>
          <CheckoutForm orderId={order.id} amount={amount} freeInvites={order.type === 'invitation' ? freeInvites : 0} />
        </section>

        <aside className="flex flex-col gap-4 rounded-3xl bg-white p-6 max-lg:order-first">
          <h2 className="text-lg font-bold">ملخص الطلب</h2>
          {card && (
            <div className="flex items-center gap-3 border-b border-line pb-4">
              <span className="h-20 w-15 shrink-0 rounded-xl border border-gold/60" style={{ background: card.shade.bg }} />
              <span className="flex flex-col">
                <b>{cardTitle(card)}</b>
                <span className="text-[13px] text-ink-3">
                  قالب {t(findTemplate(templateId ?? '').name, 'ar')} · {formatShortDate(card.eventAt, card.timeZone)}
                </span>
              </span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span>{orderTitle(order, settings)}</span>
            <b>{amount}</b>
          </div>
          <div className="flex items-baseline justify-between border-t border-dashed border-line-strong pt-3">
            <b>المجموع</b>
            <b className="font-display text-3xl text-plum">{amount}</b>
          </div>
          <ButtonLink href={back} variant="ghost" size="sm" className="self-start">
            رجوع
          </ButtonLink>
        </aside>
      </main>
    </div>
  );
}
