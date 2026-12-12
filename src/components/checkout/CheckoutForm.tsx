'use client';

import { useState, useTransition } from 'react';
import { Button, Checkbox, Segmented } from '@/components/ui';
import { payOrder } from '@/lib/actions/orders';
import { cn } from '@/lib/cn';

const METHODS = [
  { id: 'card', label: 'بطاقة ائتمان', icon: 'M3 6h18v12H3zM3 10h18M6 14h4' },
  { id: 'wallet', label: 'Apple Pay', icon: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2' },
  { id: 'local', label: 'دفع محلي', icon: 'M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18' },
] as const;

export function CheckoutForm({ orderId, amount, freeInvites }: { orderId: string; amount: string; freeInvites: number }) {
  const [method, setMethod] = useState<(typeof METHODS)[number]['id']>('card');
  const [usePoints, setUsePoints] = useState(false);
  const [outcome, setOutcome] = useState<'success' | 'failure'>('success');
  const [pending, start] = useTransition();

  const pay = () => start(() => payOrder(orderId, usePoints ? 'points' : method, outcome));

  return (
    <div className="flex flex-col gap-4">
      {freeInvites > 0 && (
        <div className="rounded-2xl border-2 border-line p-4">
          <Checkbox label="استخدام دعوة من رصيدكم" description={`لديكم ${freeInvites} دعوة مجانية من النقاط`} checked={usePoints} onChange={(e) => setUsePoints(e.target.checked)} />
        </div>
      )}

      {!usePoints && (
        <>
          <div role="radiogroup" aria-label="طريقة الدفع" className="grid grid-cols-3 gap-2.5">
            {METHODS.map((m) => (
              <button key={m.id} type="button" role="radio" aria-checked={method === m.id} onClick={() => setMethod(m.id)} className={cn('flex flex-col items-center gap-2 rounded-2xl border-2 p-4 text-sm font-semibold', method === m.id ? 'border-plum bg-tint' : 'border-line')}>
                <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-plum">
                  <path d={m.icon} />
                </svg>
                {m.label}
              </button>
            ))}
          </div>

          {method === 'local' ? (
            <p className="rounded-2xl bg-warning-bg p-4 text-sm leading-7 text-warning-ink">بعد إرسال الطلب يبقى بانتظار تأكيد الدفع، ويصلكم إشعار على واتساب خلال 24 ساعة كحد أقصى.</p>
          ) : (
            <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-plum/35 p-5">
              <b className="text-sm text-plum">نموذج الدفع من مزوّد الخدمة</b>
              <p className="text-sm leading-7 text-ink-2">تظهر هنا حقول البطاقة التابعة لمزوّد الدفع المعتمد. لا تمر بيانات بطاقتكم بموقعنا.</p>
              <span className="text-xs font-semibold text-warning">وضع تجريبي: اختاروا نتيجة العملية</span>
              <Segmented
                label="نتيجة العملية التجريبية"
                value={outcome}
                onChange={setOutcome}
                options={[
                  { value: 'success', label: 'عملية ناجحة' },
                  { value: 'failure', label: 'عملية مرفوضة' },
                ]}
              />
            </div>
          )}
        </>
      )}

      <Button size="lg" onClick={pay} disabled={pending}>
        {pending ? 'جارٍ التنفيذ…' : usePoints ? 'النشر من الرصيد' : method === 'local' ? 'إرسال طلب الدفع' : `دفع ${amount}`}
      </Button>
      <p className="text-center text-xs text-ink-3">لا يتوفر استرجاع بعد الدفع.</p>
    </div>
  );
}
