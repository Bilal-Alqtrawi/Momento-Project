import { redirect } from 'next/navigation';
import { GALLERY_HREF } from '@/components/landing/nav';

/** المعرض هو سكشن القوالب بصفحة الهبوط. هالمسار بيضل عشان الروابط القديمة */
export default function TemplatesPage() {
  redirect(GALLERY_HREF);
}
