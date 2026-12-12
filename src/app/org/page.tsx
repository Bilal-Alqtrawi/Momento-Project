import type { Metadata } from 'next';
import { PageHeader } from '@/components/account/PageHeader';
import { CreditCard } from '@/components/org/CreditCard';
import { CreditPacks } from '@/components/org/CreditPacks';
import { NewInviteSheet } from '@/components/org/NewInviteSheet';
import { OrgInvitations } from '@/components/org/OrgInvitations';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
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
    { label: S.stats.published, value: cards.filter((c) => c.status !== 'draft').length, color: 'text-plum' },
    { label: S.stats.drafts, value: cards.filter((c) => c.status === 'draft').length, color: 'text-warning' },
    { label: S.stats.views, value: cards.reduce((sum, c) => sum + c.viewsTotal, 0), color: 'text-ink' },
  ];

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

      <div className="grid gap-4 lg:grid-cols-3 xl:grid-cols-[2fr_1fr_1fr_1fr]">
        <CreditCard balance={credit.balance} packSize={credit.packSize} settings={settings} />
        {stats.map((s) => (
          <dl key={s.label} className="flex flex-col justify-center gap-1 rounded-3xl bg-white p-5 max-lg:hidden">
            <dt className="text-[13px] text-ink-3">{s.label}</dt>
            <dd className={cn('font-display text-[34px] font-bold', s.color)}>{formatNumber(s.value)}</dd>
          </dl>
        ))}
      </div>

      <OrgInvitations cards={cards} settings={settings} now={Date.now()} />
      <CreditPacks settings={settings} />
    </>
  );
}
