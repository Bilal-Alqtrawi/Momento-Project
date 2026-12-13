import type { Metadata } from 'next';
import { Badge, ProgressBar } from '@/components/ui';
import { PageHeader } from '@/components/account/PageHeader';
import { ReferralShare } from '@/components/account/ReferralShare';
import { RewardPicker } from '@/components/account/RewardPicker';
import { SectionCard } from '@/components/account/SectionCard';
import { cn } from '@/lib/cn';
import { formatDay, formatNumber } from '@/lib/format';
import { ACCOUNT } from '@/lib/i18n';
import { getMe, getPointsLedger, getSettings } from '@/lib/mock';

export const metadata: Metadata = { title: ACCOUNT.ar.nav.points, robots: { index: false } };

/** بيانات خاصة بالمستخدم، ما بتنعمل وقت البناء */
export const dynamic = 'force-dynamic';

/** منطقة الجدول اللي بتنحسب فيها التواريخ */
const TIME_ZONE = 'Asia/Jerusalem';

export default async function PointsPage() {
  // TODO(backend): GET /api/me (من الجلسة، عشان المنظّم يشوف نقاطه بإطاره) و GET /api/me/points/ledger
  const [me, settings, ledger] = await Promise.all([getMe(), getSettings(), getPointsLedger()]);
  const S = ACCOUNT.ar.points;
  const threshold = settings.pointsForReward;
  const left = Math.max(0, threshold - me.points);

  return (
    <>
      <PageHeader title={ACCOUNT.ar.nav.points} lead={S.pageLead(threshold)} />

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="relative isolate flex flex-col gap-4 overflow-hidden rounded-[28px] bg-shine p-7 text-white">
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-32 -start-20 -z-10 size-[400px] rounded-full border border-white/10" />
          <span className="text-sm font-semibold text-white/80">{S.title}</span>
          <span className="flex items-baseline gap-2">
            <span className="font-display text-[64px] leading-none font-extrabold">{formatNumber(me.points)}</span>
            <span className="text-[22px] text-white/70">/ {formatNumber(threshold)}</span>
          </span>
          <ProgressBar value={me.points} max={threshold} label={S.progressLabel} track="on-plum" />
          <span className="text-sm text-white/85">{left > 0 ? S.left(left) : S.reached}</span>
        </section>

        <ReferralShare code={me.referralCode} />
      </div>

      <RewardPicker points={me.points} threshold={threshold} cashLabel={`${settings.rewardCash} ${settings.currency}`} />

      <SectionCard aria-labelledby="ledger-title">
        <h2 id="ledger-title" className="text-lg font-semibold">
          {S.historyTitle}
        </h2>
        <ul className="flex flex-col">
          {ledger.map((e) => (
            <li key={e.id} className="flex items-center gap-3.5 border-b border-line py-3 last:border-0">
              <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-tint text-xs font-bold text-plum">
                {e.initials}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-semibold">{e.reason}</span>
                <time dateTime={e.createdAt} className="text-xs text-ink-3">
                  {formatDay(e.createdAt, TIME_ZONE)}
                </time>
              </span>
              <Badge tone={e.status === 'confirmed' ? 'success' : 'warning'}>{e.status === 'confirmed' ? S.confirmed : S.pending}</Badge>
              <b className={cn('min-w-8 text-start font-display text-base', e.delta > 0 ? 'text-plum' : 'text-ink-3')}>
                {e.delta > 0 ? `+${e.delta}` : e.delta}
              </b>
            </li>
          ))}
        </ul>
      </SectionCard>
    </>
  );
}
