import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { getMe } from '@/lib/mock';

/** صفحات /org للمنظّم بس. الإطار نفسه من (panel)/layout */
export default async function OrgLayout({ children }: { children: ReactNode }) {
  // TODO(backend): GET /api/me
  const me = await getMe();
  if (me.type !== 'organizer') redirect('/account');
  return children;
}
