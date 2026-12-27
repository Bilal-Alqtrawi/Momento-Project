'use server';

/** TODO(backend): PATCH/DELETE /api/me، المكافآت، التقييم، طلب التصميم الخاص */
import { revalidatePath } from 'next/cache';
import { db, mutate } from '../server/db';
import { findOwned } from '../server/invitations';
import { endSession, requireUser } from '../server/session';
import { SETTINGS } from '../server/settings';
import { saveUpload } from '../server/uploads';
import type { Me } from '../types';

type MePatch = Partial<Pick<Me, 'name' | 'phone' | 'email'>> & { notificationPrefs?: Partial<Me['notificationPrefs']> };

export async function updateMe(patch: MePatch): Promise<{ ok: boolean; emailTaken?: boolean }> {
  const user = await requireUser();
  const email = patch.email?.trim().toLowerCase();
  const { users } = await db();
  if (email && users.some((u) => u.id !== user.id && u.email.toLowerCase() === email)) return { ok: false, emailTaken: true };
  await mutate((d) => {
    const me = d.users.find((u) => u.id === user.id)!;
    if (patch.name?.trim()) me.name = patch.name.trim();
    if (patch.phone !== undefined) me.phone = patch.phone.trim();
    if (email) me.email = email;
    if (patch.notificationPrefs) me.notificationPrefs = { ...me.notificationPrefs, ...patch.notificationPrefs };
  });
  revalidatePath('/account', 'layout');
  revalidatePath('/org', 'layout');
  return { ok: true };
}

export async function deleteAccount(): Promise<void> {
  const user = await requireUser();
  await endSession();
  await mutate((d) => {
    d.users = d.users.filter((u) => u.id !== user.id);
    d.invitations = d.invitations.filter((i) => i.ownerId !== user.id);
  });
}

export async function requestReward(kind: 'freeInvitation' | 'cash'): Promise<{ ok: true }> {
  const user = await requireUser();
  await mutate((d) => {
    const me = d.users.find((u) => u.id === user.id)!;
    if (me.points < SETTINGS.pointsForReward) throw new Error('not enough points');
    me.points -= SETTINGS.pointsForReward;
    if (kind === 'freeInvitation') me.freeInvites += 1;
  });
  revalidatePath('/account', 'layout');
  return { ok: true };
}

export async function submitReview(input: { invitationId: string; stars: number; text: string; consent: boolean }): Promise<{ ok: true }> {
  const inv = await findOwned(input.invitationId);
  if (!inv) throw new Error('not found');
  const stars = Math.min(5, Math.max(1, Math.round(input.stars)));
  await mutate((d) => {
    d.reviews.push({ invitationId: inv.id, stars, text: String(input.text).slice(0, 600), consent: Boolean(input.consent), createdAt: new Date().toISOString() });
    d.invitations.find((i) => i.id === inv.id)!.reviewed = true;
  });
  return { ok: true };
}

export async function submitCustomRequest(input: {
  name: string;
  phone: string;
  occasion: 'wedding' | 'engagement' | 'katb';
  date: string;
  idea: string;
  files: File[];
}): Promise<{ ok: true }> {
  const files = await Promise.all(input.files.filter((f) => f.type.startsWith('image/')).slice(0, 5).map((f) => saveUpload(f, 'image')));
  await mutate((d) => {
    d.customRequests.push({
      name: String(input.name).slice(0, 80),
      phone: String(input.phone).slice(0, 30),
      occasion: input.occasion,
      date: String(input.date).slice(0, 20),
      idea: String(input.idea).slice(0, 2000),
      files,
      createdAt: new Date().toISOString(),
    });
  });
  return { ok: true };
}
