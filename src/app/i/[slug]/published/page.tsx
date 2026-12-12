import type { Metadata } from 'next';
import { PublishedScreen } from '@/components/checkout/PublishedScreen';

export const metadata: Metadata = { title: 'تم النشر', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <PublishedScreen slug={(await params).slug} trial={false} />;
}
