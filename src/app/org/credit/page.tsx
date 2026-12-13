import type { Metadata } from 'next';
import { PageHeader } from '@/components/account/PageHeader';
import { SectionCard } from '@/components/account/SectionCard';
import { CreditCard } from '@/components/org/CreditCard';
import { CreditPacks } from '@/components/org/CreditPacks';
import { money } from '@/components/org/credit';
import { Badge } from '@/components/ui';
import { formatShortDate } from '@/lib/format';
import { ACCOUNT } from '@/lib/i18n';
import { getMe, getOrgPurchases, getSettings } from '@/lib/mock';

export const metadata: Metadata = { title: ACCOUNT.ar.nav.purchases, robots: { index: false } };

/** بيانات خاصة بالمستخدم */
export const dynamic = 'force-dynamic';

/** منطقة الجدول اللي بتنحسب فيها التواريخ */
const TIME_ZONE = 'Asia/Jerusalem';

const TONE = { paid: 'success', pending: 'warning', failed: 'error' } as const;

/** الرصيد والمشتريات: الرصيد الحالي، سجل المشتريات، والباقات */
export default async function OrgCreditPage() {
  const [me, purchases, settings] = await Promise.all([getMe(), getOrgPurchases(), getSettings()]);
  const S = ACCOUNT.ar.org;
  const C = S.credit;
  const credit = me.orgCredit ?? { balance: 0, packSize: settings.orgPacks[0].count };

  return (
    <>
      <PageHeader title={C.title} lead={C.lead} />

      <div className="grid gap-3.5 lg:gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] xl:items-start">
        <CreditCard balance={credit.balance} packSize={credit.packSize} settings={settings} buyHref="#packs" />

        <SectionCard aria-labelledby="history-title" className="border border-line">
          <h2 id="history-title" className="text-lg font-semibold">
            {C.historyTitle}
          </h2>
          {purchases.length === 0 ? (
            <p className="rounded-2xl bg-surface px-4 py-8 text-center text-sm text-ink-2">{C.historyEmpty}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse text-sm">
                <thead>
                  <tr>
                    {[C.columns.date, C.columns.pack, C.columns.amount, C.columns.status].map((label) => (
                      <th key={label} scope="col" className="border-b border-line px-3 py-2.5 text-start text-xs font-semibold text-ink-3">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {purchases.map((p) => (
                    <tr key={p.id} className="*:border-b *:border-line *:px-3 *:py-3 last:*:border-0">
                      <td className="text-ink-2 tabular-nums">{formatShortDate(p.createdAt, TIME_ZONE)}</td>
                      <th scope="row" className="text-start font-bold">{S.packTitle(p.pack)}</th>
                      <td className="font-semibold tabular-nums">{money(p.amount, settings)}</td>
                      <td>
                        <Badge tone={TONE[p.status]} dot>{C.status[p.status]}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      </div>

      <CreditPacks settings={settings} />
    </>
  );
}
