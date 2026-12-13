import { BrandLoader } from '@/components/ui/BrandLoader';

/** شاشة التحميل العامة لأي صفحة ما إلها هيكل تحميل خاص */
export default function Loading() {
  return <BrandLoader className="min-h-dvh bg-tint-2" />;
}
