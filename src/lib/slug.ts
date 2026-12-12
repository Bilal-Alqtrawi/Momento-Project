/** تحويل الاسم العربي لحروف لاتينية للروابط */
const LATIN: Record<string, string> = {
  ا: 'a', أ: 'a', إ: 'e', آ: 'a', ء: '', ئ: 'e', ؤ: 'o', ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'h', خ: 'kh', د: 'd', ذ: 'th',
  ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 's', ض: 'd', ط: 't', ظ: 'z', ع: 'a', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm',
  ن: 'n', ه: 'h', ة: 'a', و: 'w', ي: 'y', ى: 'a',
};

export function slugify(name: string, fallback: string): string {
  return (
    Array.from(name.toLowerCase(), (ch) => LATIN[ch] ?? (/[\u064B-\u065F\u0640]/.test(ch) ? '' : ch))
      .join('')
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 30)
      .replace(/^-+|-+$/g, '') || fallback
  );
}
