import type { Metadata } from 'next';
import { SimplePage } from '@/components/common/SimplePage';

export const metadata: Metadata = { title: 'سياسة الدفع' };

export default function Page() {
  return <SimplePage title="سياسة الدفع">لا يتوفر استرجاع بعد الدفع. يمكنكم تجربة الدعوة بالنشر التجريبي المجاني قبل الدفع.</SimplePage>;
}
