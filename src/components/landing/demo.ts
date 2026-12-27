import type { SampleNames } from '@/lib/samples';

export const DEMO_MESSAGE = 'momento:demo';
export const DEMO_READY = 'momento:demo-ready';
/** أول لقطة انرسمت كاملة (الخطوط والمشهد)، فالدعوة بتاخد مكان الصورة */
export const DEMO_PAINTED = 'momento:demo-painted';
/** Escape جوّا الـ iframe ما بيوصل للنافذة لحاله */
export const DEMO_ESCAPE = 'momento:demo-escape';

export interface DemoData {
  shadeId: string;
  names: SampleNames;
  /** بيزيد مع كل "إعادة"، فالدعوة بترجع للغلاف */
  run: number;
}
