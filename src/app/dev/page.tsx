import Link from 'next/link';
import { Badge, Logo } from '@/components/ui';
import { DEMO_LINKS } from '@/lib/mock';

/**
 * مؤقتاً: صفحة للمطورين فيها روابط الأمثلة.
 * صفحة الهبوط صارت على /، وهاي الصفحة على /dev.
 */
export const metadata = { title: 'نسخة تطوير', robots: { index: false } };

export default function DevHome() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-8 px-6 py-16">
      <div className="flex items-center justify-between">
        <Logo />
        <Badge tone="warning">نسخة تطوير</Badge>
      </div>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Momento · الواجهة</h1>
        <p className="leading-relaxed text-ink-2">جاهز هلق: الهوية والمكونات وصفحة الضيف. البيانات تجريبية من src/lib/mock.ts.</p>
      </div>
      <ul className="flex flex-col gap-2">
        {DEMO_LINKS.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="flex items-center justify-between rounded-2xl border border-line bg-white px-5 py-4 font-semibold transition hover:border-plum hover:bg-tint-2"
            >
              {l.label}
              <span dir="ltr" className="text-xs font-normal text-ink-3">
                {l.href}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
