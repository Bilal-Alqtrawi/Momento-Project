import { BrandLoader } from '@/components/ui/BrandLoader';

/** تنقّل بين /account و /org: القائمة ثابتة والتحميل جوا المحتوى */
export default function PanelLoading() {
  return <BrandLoader className="min-h-[60dvh] flex-1" />;
}
