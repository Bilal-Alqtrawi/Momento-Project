/** الجلسة بالـ cookie. TODO(backend): بتتبدّل بجلسة الخادم الحقيقي */
import 'server-only';
import { randomBytes, randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db, mutate } from './db';
import type { UserRecord } from './model';

export const SESSION_COOKIE = 'momento_session';
const VISITOR_COOKIE = 'momento_visitor';

const options = (days: number) => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: days * 86_400,
});

export async function currentUser(): Promise<UserRecord | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const data = await db();
  const id = data.sessions[token];
  return data.users.find((u) => u.id === id) ?? null;
}

export async function requireUser(next?: string): Promise<UserRecord> {
  const user = await currentUser();
  if (!user) redirect(next ? `/login?next=${encodeURIComponent(next)}` : '/login');
  return user;
}

/** المالك الحالي: المستخدم، أو الزائر صاحب المسودات على هالجهاز */
export async function ownerIds(): Promise<string[]> {
  const user = await currentUser();
  const visitor = (await cookies()).get(VISITOR_COOKIE)?.value;
  return [user?.id, visitor && `v:${visitor}`].filter((x): x is string => Boolean(x));
}

/** من Server Action بس (بيكتب cookie) */
export async function ensureOwnerId(): Promise<string> {
  const [existing] = await ownerIds();
  if (existing) return existing;
  const visitor = randomUUID();
  (await cookies()).set(VISITOR_COOKIE, visitor, options(90));
  return `v:${visitor}`;
}

/** بيفتح جلسة وبينقل مسودات الزائر للحساب */
export async function startSession(userId: string): Promise<void> {
  const jar = await cookies();
  const visitor = jar.get(VISITOR_COOKIE)?.value;
  const token = randomBytes(24).toString('base64url');
  await mutate((d) => {
    d.sessions[token] = userId;
    const user = d.users.find((u) => u.id === userId);
    if (visitor && user) {
      for (const inv of d.invitations) {
        if (inv.ownerId === `v:${visitor}`) Object.assign(inv, { ownerId: userId, ownerReferral: user.referralCode });
      }
    }
  });
  jar.set(SESSION_COOKIE, token, options(30));
  jar.delete(VISITOR_COOKIE);
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await mutate((d) => void delete d.sessions[token]);
  jar.delete(SESSION_COOKIE);
}
