import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getMe, getEditable } from '@/lib/mock';
import { createDraft } from '@/lib/actions/invitations';
import { TEMPLATES, templateShades } from '@/lib/catalog';
import { TemplateArt } from '@/components/landing/TemplateArt';
import { isLive } from '@/components/invitation/live/config';
import { isScene } from '@/components/invitation/scenes/Scene';
import { Studio } from '@/components/studio/Studio';
export const metadata = { title: 'المحرر المتقدم', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const me = await getMe();
  if (me.type !== 'organizer') redirect('/account');
  const { id } = await params;
  if (id === 'new')
    return (
      <main dir="rtl" className="min-h-dvh bg-tint-2 px-6 py-14">
        <div className="mx-auto max-w-5xl">
          <Link href="/org" className="text-plum">
            → دعوات زبائني
          </Link>
          <h1 className="mt-10 mb-3 font-display text-3xl font-bold">دعوة جديدة</h1>
          <p className="mb-8 text-ink-2">اختاروا نقطة البداية للمحرّر المتقدّم. يُخصم الرصيد عند النشر فقط.</p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[null, ...TEMPLATES].map((t) => {
              const slug = t?.slug ?? 'pure-white',
                shade = templateShades(slug)[0];
              return (
                <form key={t?.slug ?? 'blank'} action={createDraft.bind(null, slug)}>
                  <input type="hidden" name="editor" value="advanced" />
                  <input type="hidden" name="blank" value={t ? '0' : '1'} />
                  <button className="group w-full cursor-pointer rounded-3xl bg-white p-3 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                    {t && (isScene(t.art) || isLive(t.art) || t.art === 'veil') ? <TemplateArt art={t.art} className="aspect-auto h-56 overflow-hidden rounded-2xl" /> : <span
                      className="grid h-56 place-content-center rounded-2xl border border-line font-display text-2xl"
                      style={{ background: shade.bg, color: shade.main }}
                    >
                      <span style={{ color: shade.accent }}>{t ? '✦' : '＋'}</span>
                      {t ? 'سارة & محمد' : 'بطاقة فارغة'}
                    </span>}
                    <b className="block py-4">{t?.name.ar ?? 'ابدأ من الصفر'}</b>
                  </button>
                </form>
              );
            })}
          </div>
        </div>
      </main>
    );
  const data = await getEditable(id);
  if (!data) notFound();
  if (!data.editable) redirect('/org');
  if (!data.invitation.design) redirect('/create/' + id);
  return <Studio key={id} initial={data.invitation} credit={me.orgCredit?.balance ?? 0} />;
}
