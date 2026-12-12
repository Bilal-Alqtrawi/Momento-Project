import type { Metadata } from 'next';
import { AccountExit } from '@/components/account/AccountExit';
import { NotificationPrefsCard } from '@/components/account/NotificationPrefsCard';
import { ProfileForm } from '@/components/account/ProfileForm';
import { PageHeader } from '@/components/account/PageHeader';
import { SectionCard } from '@/components/account/SectionCard';
import { Badge } from '@/components/ui';
import { ACCOUNT, t } from '@/lib/i18n';
import { getMe, getMyInvitations, getSettings } from '@/lib/mock';

export const metadata: Metadata = { title: ACCOUNT.ar.nav.account, robots: { index: false } };

/** بيانات خاصة بالمستخدم، ما بتنعمل وقت البناء */
export const dynamic = 'force-dynamic';

/** علامة مزوّد الدخول بالمربع */
const PROVIDER_MARK = { google: 'G', apple: 'A', password: '@' } as const;

export default async function AccountSettingsPage() {
  const [me, cards, settings] = await Promise.all([getMe(), getMyInvitations(), getSettings()]);
  const S = ACCOUNT.ar.settings;

  // كل دعوة رابطها شغّال هلق، وحذف الحساب بيوقفه
  const publishedTitles = cards
    .filter((c) => c.status === 'live' || c.status === 'locked' || c.status === 'memory' || c.status === 'trial')
    .map((c) => ACCOUNT.ar.card.title(c.occasion, t(c.bride, 'ar'), t(c.groom, 'ar')));

  return (
    <div className="flex max-w-[980px] flex-col gap-3.5 lg:gap-7">
      <PageHeader title={ACCOUNT.ar.nav.account} lead={S.lead} />

      <ProfileForm name={me.name} phone={me.phone} email={me.email} />

      <SectionCard aria-labelledby="login-title" className="border border-line max-lg:order-1">
        <h2 id="login-title" className="text-lg font-semibold max-lg:sr-only">
          {S.loginTitle}
        </h2>
        <div className="flex items-center gap-3.5 lg:rounded-2xl lg:border lg:border-line lg:px-4 lg:py-3.5">
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface font-extrabold max-lg:hidden">
            {PROVIDER_MARK[me.authProvider]}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <b className="text-sm">{S.linked[me.authProvider]}</b>
            <span dir="ltr" className="self-start truncate text-xs text-ink-3 max-lg:hidden">
              {me.email}
            </span>
          </span>
          <Badge tone="success">{S.active}</Badge>
        </div>
        {me.authProvider !== 'password' && (
          // TODO(backend): POST /api/me/password، وشاشتها جاية
          <a href="#password" className="self-start text-sm font-semibold text-plum hover:text-plum-deep">
            {S.addPassword}
          </a>
        )}
      </SectionCard>

      <NotificationPrefsCard initial={me.notificationPrefs} trialReminderAt={settings.trialReminderAt} />

      <AccountExit publishedTitles={publishedTitles} />
    </div>
  );
}
