import type { Metadata } from 'next';
import { SimplePage } from '@/components/common/SimplePage';

export const metadata: Metadata = { title: 'الشروط والأحكام' };

export default function Page() {
  return <SimplePage title="الشروط والأحكام">نص الشروط والأحكام قيد الإعداد، وسيُنشر قبل الإطلاق.</SimplePage>;
}
