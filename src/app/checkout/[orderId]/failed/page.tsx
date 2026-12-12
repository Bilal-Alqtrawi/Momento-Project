import type { Metadata } from 'next';
import { SimplePage } from '@/components/common/SimplePage';

export const metadata: Metadata = { title: 'لم يتم الدفع', robots: { index: false } };

export default async function PayFailedPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  return (
    <SimplePage title="لم يتم الدفع" href={`/checkout/${orderId}`} action="إعادة المحاولة">
      لم تكتمل العملية ولم يُخصم أي مبلغ. دعوتكم محفوظة، ويمكنكم المحاولة مجدداً أو اختيار طريقة أخرى.
    </SimplePage>
  );
}
