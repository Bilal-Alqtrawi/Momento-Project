import type { ReactNode } from 'react';
import { AccountShell } from '@/components/account/AccountShell';
import { getMe, getSettings } from '@/lib/mock';

/**
 * إطار واحد للوحة العميل والمنظّم (/account و /org).
 * المنظّم بيتنقّل بين الاثنين (دعوات العملاء ← حسابي)، فالقائمة الجانبية لازم تضل ثابتة
 * والتحميل يصير جوا المحتوى بس. المجموعة (panel) ما بتغيّر الروابط.
 */
export default async function PanelLayout({ children }: { children: ReactNode }) {
  // TODO(backend): GET /api/me. بدون جلسة getMe بتحوّل على /login
  const [me, settings] = await Promise.all([getMe(), getSettings()]);
  return (
    <AccountShell me={me} settings={settings}>
      {children}
    </AccountShell>
  );
}
