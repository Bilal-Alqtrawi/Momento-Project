import { InvitationCard } from '@/components/account/InvitationCard';
import { TEMPLATES, templateShades } from '@/lib/catalog';
import { getMyInvitations, getSettings } from '@/lib/mock';
import { sampleNames } from '@/lib/samples';
import type { InvitationCard as Card } from '@/lib/types';

/** مؤقتاً: مراجعة كروت الدعوة بكل حالاتها وبالشكلين. */
export const metadata = { title: 'كروت الدعوة · تطوير', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function DevCards() {
  const [mine, settings] = await Promise.all([getMyInvitations(), getSettings()]);
  const now = Date.now();
  // الحالة الثامنة (منتهية) مش موجودة بالداتا التجريبية
  const sample = mine[mine.length - 1];
  const expired: Card = { ...sample, id: 'dev-expired', status: 'expired', memoryUntil: new Date(now - 30 * 86_400_000).toISOString() };
  const cards = [...mine, expired];

  // غلاف كل قالب بدرجته الأولى
  const covers = TEMPLATES.map((tpl): Card => {
    const [bride, groom] = sampleNames(tpl.art);
    return { ...sample, id: `dev-${tpl.slug}`, status: 'live', named: true, templateId: tpl.slug, shade: templateShades(tpl.slug)[0], bride: { ar: bride }, groom: { ar: groom } };
  });

  return (
    <main className="min-h-dvh bg-tint px-4 py-8 md:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <section className="flex flex-col gap-4">
          <h1 className="text-2xl font-bold">كروت الكمبيوتر</h1>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
            {cards.map((c) => (
              <InvitationCard key={c.id} card={c} settings={settings} now={now} />
            ))}
          </div>
        </section>
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold">أغلفة القوالب</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
            {covers.map((c) => (
              <InvitationCard key={c.id} card={c} settings={settings} now={now} />
            ))}
          </div>
        </section>
        <section className="flex w-full max-w-[390px] flex-col gap-3.5">
          <h2 className="text-2xl font-bold">كروت الجوال</h2>
          {cards.map((c) => (
            <InvitationCard key={c.id} card={c} settings={settings} now={now} layout="row" />
          ))}
        </section>
      </div>
    </main>
  );
}
