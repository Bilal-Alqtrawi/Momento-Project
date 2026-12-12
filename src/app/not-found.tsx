import { ButtonLink, Logo } from '@/components/ui';

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-ivory px-8 text-center">
      <Logo height={50} />
      <h1 className="mt-4 text-2xl font-bold">الصفحة غير موجودة</h1>
      <p className="text-ink-2">ربما تغيّر الرابط أو كُتب بشكل غير صحيح.</p>
      <ButtonLink href="/" className="mt-2">
        العودة إلى الرئيسية
      </ButtonLink>
    </main>
  );
}
