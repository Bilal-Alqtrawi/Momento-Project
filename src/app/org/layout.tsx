import type { ReactNode } from 'react';
import { AccountShell } from '@/components/account/AccountShell';
import { redirect } from 'next/navigation';
import { getMe, getSettings } from '@/lib/mock';

export default async function OrgLayout({ children }: { children: ReactNode }) {
  // TODO(backend): GET /api/me. بدون جلسة getMe بتحوّل على /login
  const [me, settings] = await Promise.all([getMe(), getSettings()]);
  if (me.type !== 'organizer') redirect('/account');
  return (
    <AccountShell me={me} settings={settings}>
      {children}
    </AccountShell>
  );
}
