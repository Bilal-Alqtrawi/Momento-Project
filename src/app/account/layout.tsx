import type { ReactNode } from 'react';
import { AccountShell } from '@/components/account/AccountShell';
import { getMe, getSettings } from '@/lib/mock';

export default async function AccountLayout({ children }: { children: ReactNode }) {
  // TODO(backend): GET /api/me. بدون جلسة getMe بتحوّل على /login.
  // النقاط وحسابي مشتركين مع المنظّم، فتحويل نوع الحساب بيصير بصفحة /account نفسها مش هون.
  const [me, settings] = await Promise.all([getMe(), getSettings()]);
  return (
    <AccountShell me={me} settings={settings}>
      {children}
    </AccountShell>
  );
}
