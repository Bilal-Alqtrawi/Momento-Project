import { ButtonLink } from '@/components/ui';
import { ACCOUNT_GALLERY_HREF } from '@/components/landing/nav';

/** TODO: المحرر المتقدم للمنظّم (لوحا Editor و EditorBlank) لسا مش مبني */
export default function AdvancedEditorPage() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center">
      <h1 className="font-display text-xl font-bold">المحرر المتقدم قيد الإعداد</h1>
      <p className="text-[15px] text-ink-2">يمكنكم حالياً إنشاء دعوة زبونكم من المحرر السهل.</p>
      <ButtonLink href={ACCOUNT_GALLERY_HREF}>اختيار قالب</ButtonLink>
    </div>
  );
}
