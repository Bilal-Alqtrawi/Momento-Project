'use server';

/** TODO(backend): /api/invitations/:id/guests و /memory. الخادم بيتحقق من الملكية والحدود */
import { MEMORY_ENABLED } from '@/lib/features';
import { revalidatePath } from 'next/cache';
import { randomUUID } from 'node:crypto';
import { parseCsv } from '../csv';
import { GUEST_CSV_HEADER, type GuestInput } from '../guests';
import { mutate } from '../server/db';
import { findOwned, guestLimit } from '../server/invitations';
import type { InvitationRecord } from '../server/model';
import { SETTINGS } from '../server/settings';
import { saveUpload } from '../server/uploads';
import { slugify } from '../slug';
import type { Guest } from '../types';

async function change<T>(id: string, apply: (inv: InvitationRecord) => T): Promise<T> {
  const owned = await findOwned(id);
  if (!owned) throw new Error('not found');
  const result = await mutate((d) => {
    const inv = d.invitations.find((i) => i.id === id && i.ownerId === owned.ownerId);
    if (!inv) throw new Error('not found');
    return apply(inv);
  });
  revalidatePath('/account/i/' + id + '/guests');
  revalidatePath('/account');
  revalidatePath('/org');
  return result;
}

/** محجوزة لأنها صفحات تحت /i/:slug */
const RESERVED = ['published', 'trial'];

/** slug من الاسم، وبيضل فريد جوّا الدعوة */
function guestSlug(name: string, taken: Guest[]): string {
  const root = slugify(name, 'guest');
  let slug = root;
  for (let n = 2; RESERVED.includes(slug) || taken.some((g) => g.slug === slug); n++) slug = root + '-' + n;
  return slug;
}

function insert(inv: InvitationRecord, input: GuestInput): Guest {
  const name = String(input.name).trim().slice(0, 80);
  const guest: Guest = {
    slug: guestSlug(name, inv.guests),
    title: input.title || undefined,
    name,
    partySize: Math.min(50, Math.max(1, Math.round(input.partySize) || 1)),
  };
  inv.guests.unshift(guest);
  return guest;
}

export async function addGuest(id: string, input: GuestInput): Promise<Guest> {
  return change(id, (inv) => {
    if (!String(input.name).trim() || inv.guests.length >= guestLimit(inv)) throw new Error('limit');
    return insert(inv, input);
  });
}

export async function removeGuest(id: string, slug: string): Promise<void> {
  await change(id, (inv) => {
    inv.guests = inv.guests.filter((g) => g.slug !== slug);
  });
}

/** رفع قائمة CSV: اللقب، الاسم، عدد الأشخاص. بيوقف عند الحد. TODO(backend): xlsx */
export async function importGuests(id: string, csv: string): Promise<{ firstSlug?: string; added: number; invalid: number; overLimit: number }> {
  const rows = parseCsv(csv);
  if (rows[0]?.[1]?.trim() === GUEST_CSV_HEADER[1]) rows.shift();
  const valid: GuestInput[] = [];
  let invalid = 0;
  for (const [title = '', name = '', seats = ''] of rows) {
    const western = seats.trim().replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    const partySize = western ? Number(western) : 1;
    if (!name.trim() || !Number.isInteger(partySize) || partySize < 1) invalid++;
    else valid.push({ title: title.trim() === 'بدون' ? '' : title.trim(), name, partySize });
  }
  return change(id, (inv) => {
    const room = Math.max(0, guestLimit(inv) - inv.guests.length);
    // من آخر الملف لأوله، عشان تطلع القائمة بنفس ترتيب الملف
    const taken = valid.slice(0, room).reverse();
    taken.forEach((input) => insert(inv, input));
    return { firstSlug: taken.length ? inv.guests[0].slug : undefined, added: taken.length, invalid, overLimit: Math.max(0, valid.length - room) };
  });
}

export async function uploadMemoryPhoto(id: string, file: File): Promise<{ id: string; src: string }> {
  if (!MEMORY_ENABLED) throw new Error('not found');
  const inv = await findOwned(id);
  if (!inv || inv.album.photos.length >= SETTINGS.maxMemoryPhotos) throw new Error('limit');
  const photo = { id: randomUUID(), src: await saveUpload(file, 'image') };
  await change(id, (i) => {
    i.album = { ...i.album, photos: [...i.album.photos, photo], coverId: i.album.coverId ?? photo.id };
  });
  return photo;
}

export async function removeMemoryPhoto(id: string, photoId: string): Promise<void> {
  if (!MEMORY_ENABLED) throw new Error('not found');
  await change(id, (inv) => {
    const photos = inv.album.photos.filter((p) => p.id !== photoId);
    inv.album = { ...inv.album, photos, coverId: inv.album.coverId === photoId ? (photos[0]?.id ?? null) : inv.album.coverId };
  });
}

export async function setMemoryCover(id: string, photoId: string): Promise<void> {
  if (!MEMORY_ENABLED) throw new Error('not found');
  await change(id, (inv) => {
    inv.album = { ...inv.album, coverId: photoId };
  });
}

export async function setMemoryThanks(id: string, thanks: string): Promise<void> {
  if (!MEMORY_ENABLED) throw new Error('not found');
  await change(id, (inv) => {
    inv.album = { ...inv.album, thanks: String(thanks).slice(0, 600) };
  });
}
