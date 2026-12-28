/** ثوابت ودوال الضيوف اللي بتشتغل بالمتصفح (بدون أي وصول لبيانات الخادم) */
import { toCsv } from './csv';
import type { Guest } from './types';

export const GUEST_TITLES = ['الأستاذ', 'السيدة', 'الآنسة', 'الدكتور', 'عائلة'] as const;

export interface GuestInput {
  title?: string;
  name: string;
}

export const GUEST_CSV_HEADER = ['اللقب', 'الاسم'];

/**
 * ملف كل الروابط. بدون ضيوف بيرجع النموذج الفاضي (العناوين بس).
 * TODO(backend): GET /api/invitations/:id/guests/export بصيغة xlsx. مؤقتاً CSV.
 */
export async function exportGuestLinks(guests: Guest[], linkBase: string): Promise<string> {
  if (!guests.length) return toCsv([GUEST_CSV_HEADER]);
  return toCsv([
    [...GUEST_CSV_HEADER, 'الرابط'],
    ...guests.map((g) => [g.title ?? '', g.name, `${linkBase}/${g.slug}`]),
  ]);
}
