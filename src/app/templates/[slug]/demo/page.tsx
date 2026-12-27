import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DemoStage } from '@/components/landing/DemoStage';
import { TEMPLATES } from '@/lib/catalog';
import { sampleEventAt } from '@/lib/samples';

export const metadata: Metadata = { title: 'تجربة القالب', robots: { index: false, follow: false } };

/** محتوى الـ iframe بنافذة المعاينة: تجربة الضيف كاملة على دعوة تجريبية. ?shade= الدرجة الأولى */
export default async function TemplateDemoPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ shade?: string }> }) {
  const { slug } = await params;
  if (!TEMPLATES.some((tpl) => tpl.slug === slug)) notFound();
  return <DemoStage slug={slug} shadeId={(await searchParams).shade} eventAt={sampleEventAt()} />;
}
