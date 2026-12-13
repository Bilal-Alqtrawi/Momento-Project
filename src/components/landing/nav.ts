import type { AccountType, Lang } from '@/lib/types';

/** روابط القائمة: كل وحدة بتنزل على سكشن بصفحة الهبوط */
export const NAV_ITEMS = [
  { key: 'templates', id: 'templates' },
  { key: 'how', id: 'how' },
  { key: 'named', id: 'named' },
  { key: 'pricing', id: 'pricing' },
  { key: 'custom', id: 'custom' },
  { key: 'loyalty', id: 'loyalty' },
] as const;

/** رابط الصفحة الرئيسية باللغة المختارة (الإنجليزي بـ ?lang=en) */
export function homeHref(lang: Lang, hash?: string) {
  return `${lang === 'en' ? '/?lang=en' : '/'}${hash ? `#${hash}` : ''}`;
}

// TODO(backend): وصّل الزر بمسار المعرض لما تجهز رحلة اختيار القالب.
export const START_HREF = '#templates';

/** معرض القوالب للزائر = سكشن القوالب بصفحة الهبوط */
export const GALLERY_HREF = '/#templates';

/** معرض القوالب لصاحب الحساب (عميل أو منظّم) = صفحة جوا لوحة التحكم */
export const ACCOUNT_GALLERY_HREF = '/account/templates';

// TODO(backend): صفحة التسجيل (/signup) لسا مش مبنية. نوع الحساب بيوصل كـ type=organizer.
export const ORG_SIGNUP_HREF = '/signup?type=organizer';

/** رابط الهيدر: تسجيل الدخول للزائر، ولوحة التحكم لصاحب الحساب */
export function accountLink(lang: Lang, account?: AccountType) {
  if (!account) return { href: '/login', label: lang === 'en' ? 'Log in' : 'تسجيل الدخول' };
  return { href: account === 'organizer' ? '/org' : '/account', label: lang === 'en' ? 'Dashboard' : 'لوحة التحكم' };
}
