import { formatNumber } from '@/lib/format';
import type { Settings } from '@/lib/mock';

export type Pack = Settings['orgPacks'][number];

export const money = (n: number, settings: Settings) => `${formatNumber(n)} ${settings.currency}`;

// TODO(backend): POST /api/orders { type: 'orgPack' }. صفحة /org/credit/checkout جاية
export const packHref = (count: number) => `/org/credit/checkout?pack=${count}`;

/** الباقة اللي بعد الحالية (أو نفسها إذا هي الأكبر)، والتوفير على كل دعوة */
export function suggestPack(packs: Pack[], currentSize: number): { pack: Pack; saving: number } | null {
  const sorted = [...packs].sort((a, b) => a.count - b.count);
  const pack = sorted.find((p) => p.count > currentSize) ?? sorted.at(-1);
  if (!pack) return null;
  const current = sorted.find((p) => p.count === currentSize);
  const saving = current ? current.price / current.count - pack.price / pack.count : 0;
  return { pack, saving: Math.max(0, saving) };
}
