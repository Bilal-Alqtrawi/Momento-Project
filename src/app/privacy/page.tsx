import type { Metadata } from 'next';
import { SimplePage } from '@/components/common/SimplePage';

export const metadata: Metadata = { title: 'سياسة الخصوصية' };

export default function Page() {
  return <SimplePage title="سياسة الخصوصية">نص سياسة الخصوصية قيد الإعداد. لا نتتبّع من يفتح الدعوة من ضيوفكم.</SimplePage>;
}
