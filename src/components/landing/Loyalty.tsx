import { LogoMark } from '@/components/ui';
import { formatNumber } from '@/lib/format';
import { SITE } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { Lang } from '@/lib/types';
import { CashIcon, GiftIcon, InfoIcon } from './icons';
import { PointsCard } from './PointsCard';

/**
 * سكشن النقاط والإحالة (L3 المعتمد).
 * الزائر لسا ما إله رابط، فبنشرح الفكرة ببطاقة توضيحية.
 * الأرقام (عدد النقاط، قيمة المكافأة) من الإعدادات.
 */
export function Loyalty({ lang = 'ar', settings }: { lang?: Lang; settings: Settings }) {
  const s = SITE[lang].loyalty;
  const cash = `${formatNumber(settings.rewardCash)} ${settings.currency}`;
  const [free, money] = s.rewards;

  const stats = [
    { value: '1', label: s.stats.one, tone: 'text-shine' },
    { value: String(settings.pointsForReward), label: s.stats.reward, tone: 'text-shine' },
    { value: '∞', label: s.stats.unlimited, tone: 'text-orange' },
  ];

  return (
    <section id="loyalty" aria-labelledby="loyalty-title" className="scroll-mt-6 px-4 py-section md:px-[5%]">
      <div className="relative isolate mx-auto flex max-w-5xl flex-col gap-8 overflow-hidden rounded-[28px] bg-tint p-[clamp(1.5rem,0.75rem+3vw,3.5rem)] md:gap-10 md:rounded-[36px]">
        <span aria-hidden className="absolute -end-32 -top-32 -z-1 size-96 bg-[radial-gradient(closest-side,rgb(255_255_255/0.8),transparent)]" />

        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
          {/* النص */}
          <div className="flex flex-col gap-5">
            <span className="inline-flex items-center gap-2 self-start rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-plum shadow-sm ring-1 ring-line md:text-[13px]">
              <LogoMark className="w-5.5" />
              {s.badge}
            </span>
            <div className="section-scroll-reveal flex flex-col gap-3">
              <h2 id="loyalty-title" className="text-section font-bold tracking-tight text-balance">
                {s.title}
              </h2>
              <p className="text-[15px] leading-[1.8] text-pretty text-ink-2 md:text-base">{s.body(settings.pointsForReward, cash)}</p>
              <p className="flex items-start gap-1.5 text-xs leading-relaxed text-ink-3">
                <InfoIcon className="mt-0.5 size-3.5 shrink-0 text-plum" />
                {s.sources}
              </p>
            </div>

            {/* المكافأتين */}
            <div className="flex flex-col gap-2.5">
              <span className="text-[13px] font-semibold">{s.rewardsLabel}</span>
              <ul className="grid grid-cols-2 gap-3">
                <Reward icon={<GiftIcon className="size-5" />} title={free.title} sub={free.sub} />
                <Reward icon={<CashIcon className="size-5" />} title={money.title(cash)} sub={money.sub} />
              </ul>
              <p className="text-xs leading-relaxed text-ink-3">{s.ctaNote}</p>
            </div>

          </div>

          {/* بطاقة النقاط التوضيحية */}
          <PointsCard lang={lang} total={settings.pointsForReward} />
        </div>

        {/* الأرقام */}
        <dl className="grid grid-cols-3 border-t border-plum/10 pt-6 text-center">
          {stats.map((st, i) => (
            <div key={st.label} className={`flex flex-col-reverse items-center gap-1 px-2 ${i > 0 ? 'border-s border-plum/10' : ''}`}>
              <dt className="text-xs leading-snug text-ink-2 md:text-sm">{st.label}</dt>
              <dd className={`font-display text-2xl font-bold md:text-[1.75rem] ${st.tone}`}>{st.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Reward({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return (
    <li className="flex flex-col gap-2 rounded-2xl bg-white p-3.5 ring-1 ring-line md:flex-row md:items-center md:gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-tint text-plum">{icon}</span>
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-bold">{title}</span>
        <span className="text-[11px] leading-snug text-ink-3">{sub}</span>
      </span>
    </li>
  );
}
