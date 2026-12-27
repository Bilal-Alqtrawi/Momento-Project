import type { L10n } from './types';

/** أمثلة الحقول (placeholder). بتبدأ بـ "مثلاً" عشان ما تنفهم كأنها قيمة معبّاية */
export const EXAMPLES = {
  bride: { ar: 'مثلاً: سارة', en: 'e.g. Sarah' },
  groom: { ar: 'مثلاً: محمد', en: 'e.g. Mohammad' },
  families: { ar: 'مثلاً: آل الخطيب وآل النجار', en: 'e.g. The Khatib and Najjar families' },
  opening: { ar: 'مثلاً: وبدأت حكايتنا', en: 'e.g. And so our story begins' },
  intro: { ar: 'مثلاً: يسعدنا حضوركم ومشاركتنا فرحتنا', en: 'e.g. We would love you to celebrate with us' },
  closing: { ar: 'مثلاً: بحضوركم تكتمل فرحتنا', en: 'e.g. Your presence completes our joy' },
  note: { ar: 'مثلاً: يُرجى الحضور قبل الموعد بنصف ساعة', en: 'e.g. Please arrive 30 minutes early' },
  venue: { ar: 'مثلاً: قاعة الياسمين', en: 'e.g. Jasmine Hall' },
  address: { ar: 'مثلاً: رام الله، شارع الإرسال', en: 'e.g. Al-Irsal Street, Ramallah' },
  program: { ar: 'مثلاً: زفّة العروسين', en: 'e.g. Zaffa' },
} satisfies Record<string, L10n>;

export const EMAIL_EXAMPLE = 'name@example.com';
export const PHONE_EXAMPLE = '+970 59 123 4567';
export const MAP_EXAMPLE = 'https://maps.app.goo.gl/…';
