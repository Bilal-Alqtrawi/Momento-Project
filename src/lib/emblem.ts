/**
 * "نقش العمر": ختم هندسي بيتولّد من اسمين وتاريخ، ونفس المدخلات بتعطي نفس النقش دايماً.
 * القيمة من حساب الجُمّل: لكل حرف عربي رقم (ا=1، ب=2 … غ=1000).
 */
const ABJAD: Record<string, number> = {
  ا: 1, أ: 1, إ: 1, آ: 1, ء: 1, ب: 2, ج: 3, د: 4, ه: 5, ة: 5, و: 6, ؤ: 6, ز: 7, ح: 8, ط: 9, ي: 10, ى: 10, ئ: 10,
  ك: 20, ل: 30, م: 40, ن: 50, س: 60, ع: 70, ف: 80, ص: 90, ق: 100, ر: 200, ش: 300, ت: 400, ث: 500, خ: 600, ذ: 700, ض: 800, ظ: 900, غ: 1000,
};

/** الحروف اللاتينية بترتيبها (a=1) */
const letterValue = (ch: string) => ABJAD[ch] ?? (ch >= 'a' && ch <= 'z' ? ch.charCodeAt(0) - 96 : 0);
const letters = (name: string) => [...name.trim().toLowerCase()].map(letterValue).filter(Boolean);

export const abjad = (name: string) => letters(name).reduce((sum, v) => sum + v, 0);

/** نسبة 0–1 بتتأثر بترتيب الحروف كمان: ليان ولينا مجموعهم واحد بس نقشهم مختلف */
const orderRatio = (name: string) => (letters(name).reduce((hash, v) => (hash * 31 + v) % 9973, 7) % 997) / 997;

export interface EmblemShape {
  /** دوائر العروس المتشابكة */
  circles: { cx: number; cy: number; r: number }[];
  /** خطوط العريس: نجمة مضلّعة (ممكن تكون أكثر من مسار) */
  star: string[];
  /** بتلات الحافة، من الاسمين مع بعض */
  scallops: string;
  heart: string;
  /** حبّات بعدد يوم المناسبة */
  beads: { cx: number; cy: number }[];
}

const FOLDS = [8, 9, 10, 12, 14, 16];
const round = (v: number) => Math.round(v * 100) / 100;
const at = (r: number, turn: number): [number, number] => {
  const a = turn * Math.PI * 2 - Math.PI / 2;
  return [round(r * Math.cos(a)), round(r * Math.sin(a))];
};
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** نجمة {n/k}: كل رأس موصول باللي بعده بـ k */
function starPolygon(n: number, k: number, r: number) {
  const loops = gcd(n, k);
  return Array.from({ length: loops }, (_, start) => {
    const points = Array.from({ length: n / loops }, (_, i) => at(r, ((start + i * k) % n) / n).join(' '));
    return `M${points.join('L')}Z`;
  });
}

export function emblemShape(bride: string, groom: string, day: number): EmblemShape {
  const a = abjad(bride);
  const b = abjad(groom);
  const n = FOLDS[(a + b) % FOLDS.length];
  // مقاسات متدرّجة من قيمة الاسم نفسها، عشان اسمين مختلفين ما يطلعوا بنفس الختم
  const reach = 26 + orderRatio(bride) * 16;
  const inner = 40 + orderRatio(groom) * 24;
  const steps = Math.floor((n - 1) / 2) - 1;
  const k = 2 + (b % steps);
  const petals = 6 + ((a * 3 + b) % 5) * 2;

  const scallops = Array.from({ length: n * 2 }, (_, i) => {
    const [x0, y0] = at(80, i / (n * 2));
    const [cx, cy] = at(i % 2 ? 90 : 96, (i + 0.5) / (n * 2));
    const [x1, y1] = at(80, (i + 1) / (n * 2));
    return `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`;
  }).join('');

  const heart = Array.from({ length: petals }, (_, i) => {
    const [x, y] = at(17, i / petals);
    const [lx, ly] = at(10, (i - 0.5) / petals);
    const [rx, ry] = at(10, (i + 0.5) / petals);
    return `M0 0Q${lx} ${ly} ${x} ${y}Q${rx} ${ry} 0 0Z`;
  }).join('');

  return {
    circles: Array.from({ length: n }, (_, i) => {
      const [cx, cy] = at(reach, i / n);
      return { cx, cy, r: round(70 - reach) };
    }),
    star: [...starPolygon(n, k, 78), ...starPolygon(n, 2 + (a % steps), round(inner))],
    scallops,
    heart,
    beads: Array.from({ length: day }, (_, i) => {
      const [cx, cy] = at(101, i / day);
      return { cx, cy };
    }),
  };
}

/** يوم الشهر بتوقيت المناسبة. 14 للعيّنة لحد ما يتحدد التاريخ */
export function emblemDay(eventAt: string, timeZone: string) {
  if (!eventAt || Number.isNaN(Date.parse(eventAt))) return 14;
  return Number(new Intl.DateTimeFormat('en-US', { day: 'numeric', timeZone }).format(new Date(eventAt)));
}
