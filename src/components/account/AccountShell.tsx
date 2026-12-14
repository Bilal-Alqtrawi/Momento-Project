import { PanelProvider } from './PanelState';
import { ToastProvider } from '@/components/ui/Toast';
import type { ReactNode } from 'react';
import type { Settings } from '@/lib/mock';
import type { Me } from '@/lib/types';
import { AccountSidebar } from './AccountSidebar';
import { AccountTabBar } from './AccountTabBar';
import { RouteHeader } from './RouteHeader';

export function AccountShell({ me, settings, children }: { me: Me; settings: Settings; children: ReactNode }) {
  return (
    <PanelProvider key={me.id}>
      <ToastProvider>
        <div className="account-shell flex min-h-dvh bg-tint">
          <AccountSidebar me={me} settings={settings} />
          <div className="relative isolate flex min-w-0 flex-1 flex-col">
            {/* إضاءة ناعمة أعلى المحتوى بدل خلفية مسطّحة */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 -z-1 h-80 bg-linear-to-b from-white/75 to-transparent"
            />
            <RouteHeader type={me.type} name={me.name} />
            <main className="flex min-w-0 flex-1 flex-col gap-3.5 px-4 pt-4 pb-28 lg:gap-7 lg:px-10 lg:pt-8 lg:pb-14">{children}</main>
          </div>
          <AccountTabBar type={me.type} />
        </div>
      </ToastProvider>
    </PanelProvider>
  );
}
