import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ACCOUNT } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { Me } from '@/lib/types';
import { SidebarNav } from './SidebarNav';
import { SignOutButton } from './SignOutButton';

const s = ACCOUNT.ar;

export function AccountSidebar({ me, settings }: { me: Me; settings: Settings }) {
  const organizer = me.type === 'organizer';

  return (
    <aside className="sticky top-0 hidden h-dvh w-65 shrink-0 flex-col gap-7 overflow-y-auto bg-hero px-4.5 py-6 lg:flex">
      <Link href="/" className="self-center rounded-lg">
        <Logo tone="light" height={58} />
      </Link>


      <SidebarNav type={me.type} label={organizer ? s.nav.organizer : s.nav.account} />

      <div className="mt-auto flex flex-col gap-3">
      <div className="flex flex-col gap-2.5 rounded-[18px] border border-white/18 bg-white/10 p-4 text-white">
        <span className="flex items-center justify-between text-[13px] font-semibold">
          {s.points.title}
          <span className="font-display text-xl text-gold">
            {me.points} <span className="text-xs text-white/70">/ {settings.pointsForReward}</span>
          </span>
        </span>
        <ProgressBar value={me.points} max={settings.pointsForReward} label={s.points.title} track="on-plum" />
        <Link href="/account/points" className="self-start text-xs font-semibold text-white hover:underline">
          {s.points.share}
        </Link>
      </div>
      <div className="flex items-center gap-2 rounded-[18px] p-1.5 ps-2">
        <Link href="/account/settings" className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1.5 hover:bg-white/8">
          <span aria-hidden className="relative grid size-10 shrink-0 place-items-center rounded-full bg-white font-display text-base font-bold text-plum shadow-on-plum-sm ring-2 ring-white/25">
            {me.name.trim().charAt(0)}
            {/* علامة حساب المنظّم على الصورة بدل شارة منفصلة فوق القائمة */}
            {organizer && (
              <span className="absolute -end-1 -bottom-1 grid size-5 place-items-center rounded-full bg-orange ring-2 ring-plum-dark">
                <svg viewBox="0 0 24 24" className="size-3 fill-white">
                  <path d="M12 1c1 6 4 9 10 11-6 1.2-9 4.3-10 11-1.2-6.4-4.3-9.6-10-11 6-1.2 9-5 10-11z" />
                </svg>
              </span>
            )}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-bold text-white">{me.name}</span>
            <span className={organizer ? 'truncate text-xs font-semibold text-orange-light' : 'truncate text-xs text-white/65'}>{organizer ? s.nav.organizer : s.nav.customer}</span>
          </span>
        </Link>
        <SignOutButton variant="sidebarIcon" />
      </div>
      </div>
    </aside>
  );
}
