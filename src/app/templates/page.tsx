import { redirect } from 'next/navigation';
import { ACCOUNT_GALLERY_HREF, GALLERY_HREF } from '@/components/landing/nav';
import { getSession } from '@/lib/mock';

/** الزائر بينزل على سكشن القوالب بالصفحة الرئيسية، وصاحب الحساب على المعرض جوا لوحته */
export default async function TemplatesPage() {
  const me = await getSession();
  redirect(me ? ACCOUNT_GALLERY_HREF : GALLERY_HREF);
}
