/** حساب حالة الدعوة وتحويل السجل لأشكال العرض. TODO(backend): الخادم بيرجّعها جاهزة */
import { MEMORY_ENABLED } from '@/lib/features';
import 'server-only';
import type { Invitation, InvitationCard, InvitationStatus } from '../types';
import { db } from './db';
import type { InvitationRecord } from './model';
import { ownerIds } from './session';
import { SETTINGS } from './settings';

const dayIn = (date: Date, timeZone: string) => new Intl.DateTimeFormat('en-CA', { timeZone }).format(date);

export function statusOf(inv: InvitationRecord): InvitationStatus {
  if (!inv.publishedAt) return 'draft';
  if (!inv.paid) return inv.views >= SETTINGS.trialViews ? 'stopped' : 'trial';
  const today = dayIn(new Date(), inv.timeZone);
  const eventDay = dayIn(new Date(inv.eventAt), inv.timeZone);
  if (today < eventDay) return 'live';
  if (today === eventDay) return 'locked';
  return Date.now() <= new Date(inv.memoryUntil).getTime() ? 'memory' : 'expired';
}

export const canEdit = (inv: InvitationRecord) => ['draft', 'trial', 'stopped', 'live'].includes(statusOf(inv));
export const guestLimit = (inv: InvitationRecord) => SETTINGS.includedNames + inv.extraNames;

export function toInvitation(inv: InvitationRecord): Invitation {
  const { ownerId: _o, paid: _p, publishedAt: _pa, views, createdAt: _c, updatedAt: _u, reviewed: _r, extraNames: _e, guests: _g, album, ...rest } = inv;
  const status = statusOf(inv);
  return {
    ...rest,
    status,
    viewsTotal: views,
    trialLimit: SETTINGS.trialViews,
    ...(MEMORY_ENABLED && status === 'memory' ? {
      memory: {
        photos: album.photos.map((p) => p.src),
        coverIndex: Math.max(0, album.photos.findIndex((p) => p.id === album.coverId)),
        days: (Date.parse(dayIn(new Date(), inv.timeZone)) - Date.parse(dayIn(new Date(inv.eventAt), inv.timeZone))) / 86_400_000,
        thanks: { ar: album.thanks },
      },
    } : {}),
  };
}

export function toCard(inv: InvitationRecord): InvitationCard {
  return {
    id: inv.id,
    slug: inv.slug,
    status: statusOf(inv),
    occasion: inv.occasion,
    bride: inv.bride.ar ? inv.bride : { ar: 'العروس' },
    groom: inv.groom.ar ? inv.groom : { ar: 'العريس' },
    named: Boolean(inv.bride.ar || inv.groom.ar),
    templateId: inv.templateId,
    shade: inv.shade,
    // المسودة ممكن تكون بدون تاريخ لسا
    eventAt: inv.eventAt,
    timeZone: inv.timeZone,
    viewsTotal: inv.views,
    trialLimit: SETTINGS.trialViews,
    memoryUntil: inv.memoryUntil || inv.createdAt,
    updatedAt: inv.updatedAt,
    reviewed: inv.reviewed,
    guestsCount: inv.guests.length,
    guestsLimit: guestLimit(inv),
  };
}

/** الدعوة إذا كانت ملك المستخدم (أو الزائر) الحالي، وإلا null */
export async function findOwned(id: string): Promise<InvitationRecord | null> {
  const owners = await ownerIds();
  return (await db()).invitations.find((i) => i.id === id && owners.includes(i.ownerId)) ?? null;
}
