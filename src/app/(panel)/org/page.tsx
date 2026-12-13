import type { Metadata } from 'next';
import { PageHeader } from '@/components/account/PageHeader';
import { CreditCard } from '@/components/org/CreditCard';
import { NewInviteSheet } from '@/components/org/NewInviteSheet';
import { OrgInvitations } from '@/components/org/OrgInvitations';
import { StatTile } from '@/components/account/StatTile';
import { ACCOUNT } from '@/lib/i18n';
import { getMe, getOrgInvitations, getSettings } from '@/lib/mock';

export const metadata: Metadata = { title: ACCOUNT.ar.nav.customers, robots: { index: false } };

/** بيانات خاصة بالمستخدم ومعتمدة على الوقت */
export const dynamic = 'force-dynamic';

export default async function OrgPage() {
  const [me, cards, settings] = await Promise.all([getMe(), getOrgInvitations(), getSettings()]);
  const S = ACCOUNT.ar.org;
  const credit = me.orgCredit ?? { balance: 0, packSize: settings.orgPacks[0].count };

  const stats = [
    { key: 'published', value: cards.filter((c) => c.status !== 'draft').length, icon: 'M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z', chip: 'bg-tint text-plum', color: 'text-plum' },
    { key: 'drafts', value: cards.filter((c) => c.status === 'draft').length, icon: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4', chip: 'bg-warning-bg text-warning', color: 'text-warning' },
    { key: 'views', value: cards.reduce((sum, c) => sum + c.viewsTotal, 0), icon: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', chip: 'bg-surface text-ink', color: 'text-ink' },
    { key: 'names', value: cards.reduce((sum, c) => sum + c.guestsCount, 0), icon: 'M9 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5', chip: 'bg-success-bg text-success', color: 'text-ink' },
  ] as const;

  return (
    <>
      <PageHeader
        title={
          <>
            {ACCOUNT.ar.hello}، {me.name}
          </>
        }
        lead={S.lead}
        action={<NewInviteSheet />}
      />

      {/* الرصيد هو الأهم عند المنظّم، والأرقام الأربعة جنبه بشبكة 2×2 بدل كروت طويلة فاضية */}
      <div className="grid gap-3.5 lg:gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <CreditCard balance={credit.balance} packSize={credit.packSize} settings={settings} />
        <dl className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3.5 xl:grid-cols-2">
          {stats.map((s) => (
            <StatTile key={s.key} label={S.stats[s.key]} hint={S.statHints[s.key]} value={s.value} icon={s.icon} chip={s.chip} color={s.color} />
          ))}
        </dl>
      </div>

      <OrgInvitations cards={cards} settings={settings} now={Date.now()} />
    </>
  );
}
