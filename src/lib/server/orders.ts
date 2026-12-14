/** الطلبات: إنشاؤها وتنفيذ أثرها بعد الدفع. TODO(backend): كله على الخادم الحقيقي */
import { MEMORY_ENABLED } from '@/lib/features';
import 'server-only';
import { randomUUID } from 'node:crypto';
import { mutate } from './db';
import type { Db, OrderRecord, UserRecord } from './model';
import { SETTINGS } from './settings';

function priceOf(type: OrderRecord['type'], pack?: number): number | null {
  if (type === 'invitation') return SETTINGS.invitationPrice;
  if (type === 'extraNames') {
    if (!pack || !Number.isSafeInteger(pack) || pack < 0 || pack % SETTINGS.extraNamesBlock !== 0) return null;
    const price = (pack / SETTINGS.extraNamesBlock) * SETTINGS.extraNamesPrice;
    return Number.isSafeInteger(price) ? price : null;
  }
  if (type === 'memoryExtension') return MEMORY_ENABLED ? SETTINGS.memoryExtensionPrice : null;
  if (type === 'orgPack') return SETTINGS.orgPacks.find((p) => p.count === pack)?.price ?? null;
  return null;
}

/** بيرجّع نفس الطلب المعلّق إذا موجود، عشان ما تتكرر الطلبات */
export async function openOrder(user: UserRecord, type: OrderRecord['type'], invitationId?: string, pack?: number): Promise<string | null> {
  const amount = priceOf(type, pack);
  if (amount === null) return null;
  return mutate((data) => {
    if (type === 'orgPack') {
      if (user.type !== 'organizer') return null;
    } else {
      const inv = data.invitations.find((i) => i.id === invitationId && i.ownerId === user.id);
      if (!inv || (type === 'invitation' && inv.paid)) return null;
    }

    const same = data.orders.find(
      (o) =>
        o.userId === user.id &&
        o.type === type &&
        o.invitationId === invitationId &&
        o.pack === pack &&
        o.amount === amount &&
        o.status !== 'paid',
    );
    if (same) return same.id;
    const order: OrderRecord = {
      id: randomUUID().slice(0, 8),
      userId: user.id,
      type,
      invitationId,
      pack,
      amount,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    data.orders.push(order);
    return order.id;
  });
}

export function settle(d: Db, order: OrderRecord): void {
  const user = d.users.find((u) => u.id === order.userId)!;
  const inv = d.invitations.find((i) => i.id === order.invitationId);

  if (order.type === 'orgPack') {
    user.orgCredit = { balance: (user.orgCredit?.balance ?? 0) + order.pack!, packSize: order.pack! };
  } else if (inv && order.type === 'extraNames') {
    // الطلبات القديمة بلا كمية كانت تشتري 100 اسم.
    inv.extraNames += order.pack ?? 100;
  } else if (inv && order.type === 'memoryExtension') {
    const until = new Date(Math.max(Date.now(), Date.parse(inv.memoryUntil)));
    until.setFullYear(until.getFullYear() + 1);
    inv.memoryUntil = until.toISOString();
  } else if (inv) {
    inv.paid = true;
    inv.publishedAt ??= new Date().toISOString();
    // نقطة لصاحب رابط الإحالة على الدعوة المدفوعة
    const referrer = d.users.find((u) => u.referralCode === user.referredBy && u.id !== user.id);
    if (referrer && order.method !== 'points') {
      referrer.points += 1;
      referrer.ledger.push({
        id: randomUUID(),
        initials: user.name.slice(0, 1),
        reason: 'نشر صديق دعوة مدفوعة',
        createdAt: new Date().toISOString(),
        delta: 1,
        status: 'confirmed',
      });
    }
  }
}

/** وين بيروح المستخدم بعد الدفع الناجح، حسب نوع الطلب */
export function afterPayment(order: OrderRecord, data: Db): string {
  if (order.type === 'orgPack') return '/org/credit';
  const inv = data.invitations.find((i) => i.id === order.invitationId);
  if (!inv) return '/account';
  if (order.type === 'extraNames') return `/account/i/${inv.id}/guests`;
  if (order.type === 'memoryExtension') return `/account/i/${inv.id}/memory`;
  // دعوة مدفوعة بدون رابط (من الكرت مباشرة): بيختاره من المراجعة
  return inv.slug ? `/i/${inv.slug}/published` : `/create/${inv.id}/review`;
}
