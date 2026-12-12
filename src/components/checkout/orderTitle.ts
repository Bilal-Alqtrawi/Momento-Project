import type { Settings } from '@/lib/mock';
import type { OrderRecord } from '@/lib/server/model';

export function orderTitle(order: Pick<OrderRecord, 'type' | 'pack'>, settings: Settings): string {
  switch (order.type) {
    case 'invitation':
      return 'نشر دعوة واحدة';
    case 'extraNames':
      return `${settings.extraNamesBlock} اسم ضيف إضافي`;
    case 'memoryExtension':
      return 'تمديد صفحة الذكرى سنة';
    case 'orgPack':
      return `رصيد ${order.pack} دعوة`;
  }
}
