import { MEMORY_ENABLED } from '@/lib/features';
import type { Metadata } from 'next';
import { Badge, BrandLoader, Button, ButtonLink, CopyButton, Field, Logo, LogoMark, ProgressBar, TextArea } from '@/components/ui';
import { CheckboxDemo, SegmentedDemo, SheetDemo, StarRatingDemo, TabsDemo } from './demos';

export const metadata: Metadata = { title: 'المكونات', robots: { index: false } };

const swatches = [
  ['bg-shine', 'لمعة الموف'],
  ['bg-plum', 'plum #820355'],
  ['bg-plum-dark', 'plum-dark #4E0233'],
  ['bg-tint border border-line', 'tint #F9EEF5'],
  ['bg-orange', 'orange #F4900C'],
  ['bg-gold', 'gold #F6B04F'],
  ['bg-ink', 'ink #141014'],
  ['bg-ink-2', 'ink-2 #4A424A'],
  ['bg-ink-3', 'ink-3 #6B636B'],
  ['bg-ivory border border-line', 'ivory #FFFBF6'],
] as const;

/** صفحة للمطورين: كل المكونات والرموز بمكان واحد. مش للعملاء. */
export default function UiKitPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-12 px-6 py-12">
      <header className="flex items-center justify-between">
        <div className="flex flex-col gap-1.5">
          <Badge tone="info" className="self-start">للمطورين</Badge>
          <h1 className="text-3xl font-bold">المكونات والهوية</h1>
          <p className="text-ink-2">نفس لوح "الهوية والمكونات" على الكانفس.</p>
        </div>
        <Logo />
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">علامة الشعار (للشارات)</h2>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-tint px-3 py-1.5 text-[13px] font-semibold text-plum">
            <LogoMark className="w-5" />
            شارة على فاتح
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-plum px-3 py-1.5 text-[13px] font-semibold text-white">
            <LogoMark className="w-5" />
            شارة على موف
          </span>
          <LogoMark className="w-12 text-plum" />
          <LogoMark sparkle={false} className="w-12 text-plum" />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">الألوان</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {swatches.map(([cls, name]) => (
            <div key={name} className="flex flex-col gap-2">
              <span className={`h-16 rounded-2xl ${cls}`} />
              <span className="text-xs font-semibold text-ink-2" dir="ltr">{name}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <Badge tone="success" dot>منشورة</Badge>
          <Badge tone="warning" dot>تجريبية</Badge>
          <Badge tone="error" dot>الرابط متوقف</Badge>
          {MEMORY_ENABLED && <Badge tone="info" dot>ذكرى</Badge>}
          <Badge tone="neutral">مسودة</Badge>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">الخطوط</h2>
        <p className="font-display text-5xl font-extrabold">مبروك! دعوتكم منشورة</p>
        <p className="font-display text-3xl font-bold">راجعوا دعوتكم قبل النشر</p>
        <p className="font-display text-xl font-semibold">كيف بدكم تنشروا؟</p>
        <p className="text-[15px] leading-[1.8]">كل اشي بتكتبوه بيظهر عالدعوة فوراً، والتصميم علينا.</p>
        <p className="text-[13px] text-ink-2">بتقدروا ترجعوا للمحرر بأي وقت.</p>
        <p className="font-verse text-[21px] leading-[1.9] text-[#C27A1A]">وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا</p>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">الأزرار</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>زر رئيسي</Button>
          <Button variant="soft">زر هادئ</Button>
          <Button variant="secondary">زر ثانوي</Button>
          <Button variant="neutral">زر عادي</Button>
          <Button variant="dark">زر غامق</Button>
          <Button variant="danger">زر حذف</Button>
          <Button variant="warning">تنبيه</Button>
          <Button variant="danger-solid">حذف نهائي</Button>
          <Button disabled>معطّل</Button>
          <ButtonLink href="/" variant="ghost">رابط</ButtonLink>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">صغير</Button>
          <Button size="md">متوسط</Button>
          <Button size="lg">كبير</Button>
          <Button size="xl">كبير جداً</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-hero p-6">
          <Button variant="light">فوق الموف</Button>
          <Button variant="outline-light">إطار فوق الموف</Button>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">التبويبات</h2>
        <TabsDemo />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">شريط التقدّم</h2>
        <div className="flex max-w-sm flex-col gap-3">
          <ProgressBar label="المشاهدات" value={4} max={10} />
          <ProgressBar label="الأسماء" value={95} max={100} tone="error" />
          <ProgressBar label="الصور" value={30} max={50} tone="plum" />
          <div className="rounded-2xl bg-plum p-4">
            <ProgressBar label="النقاط" value={6} max={10} track="on-plum" />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">النسخ والتقييم والمربعات</h2>
        <div className="flex flex-wrap items-center gap-3">
          <CopyButton text="https://momento.example/i/sara-and-omar" variant="neutral">نسخ الرابط</CopyButton>
          <CopyButton text="MOM-1234" size="sm" variant="secondary">نسخ الرمز</CopyButton>
        </div>
        <StarRatingDemo />
        <CheckboxDemo />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">الحقول</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="اسم العروس" placeholder="مثلاً: سارة" />
          <Field label="سطر العائلات" optional placeholder="يتشرّف آل ... وآل ... بدعوتكم" hint="بيظهر فوق الأسماء" />
          <Field label="رابط دعوتكم" dir="ltr" defaultValue="sara mohammad" error="حروف إنجليزية صغيرة وأرقام وشَرطة بس" />
          <TextArea label="ملاحظة للضيوف" optional maxLength={200} placeholder="مثلاً: يُرجى الحضور قبل الموعد بنصف ساعة" />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">التحميل والتنقّل</h2>
        <p className="text-sm text-ink-2">
          BrandLoader بملفات loading.tsx. شريط التقدّم أعلى الصفحة (NavigationProgress) بيشتغل لحاله مع أي رابط داخلي، و ButtonLink بيبدّل نصه بمؤشر دوران لحد ما الصفحة تجهز.
        </p>
        <div className="rounded-3xl border border-line bg-white py-10">
          <BrandLoader />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">الاختيار واللوحات</h2>
        <SegmentedDemo />
        <SheetDemo />
      </section>
    </main>
  );
}
