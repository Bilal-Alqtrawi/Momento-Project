
import type { OrderRecord } from '@/lib/server/model';

export function orderTitle(order: Pick<OrderRecord, 'type' | 'pack'>): string {
  switch (order.type) {
    case 'invitation':
      return 'نشر دعوة واحدة';
    case 'extraNames':
      return `${order.pack ?? 100} دعوة إضافية بالأسماء`;
    case 'memoryExtension':
      return 'تمديد صفحة الذكرى سنة';
    case 'orgPack':
      return `رصيد ${order.pack} دعوة`;
  }
}
