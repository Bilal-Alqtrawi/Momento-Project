'use server';

/** TODO(backend): POST /api/auth/*. حالياً على قاعدة البيانات الوهمية */
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db, mutate } from '../server/db';
import type { UserRecord } from '../server/model';
import { checkPassword, hashPassword } from '../server/password';
import { endSession, startSession } from '../server/session';
import { SETTINGS } from '../server/settings';
import { isEmail, isPhone, normalizePhone } from '../validate';

export interface AuthState {
  errors: Partial<Record<'name' | 'email' | 'phone' | 'password' | 'terms' | 'form', string>>;
}

const text = (form: FormData, key: string) => String(form.get(key) ?? '').trim();
const byEmail = async (email: string) => (await db()).users.find((u) => u.email.toLowerCase() === email.toLowerCase());

/** مسارات داخلية بس، عشان ?next ما يودّي لموقع برّا */
const safeNext = (value: string) => (/^\/(?![/\\])[^\s\\]*$/.test(value) ? value : null);

const home = (user: UserRecord) => (user.type === 'organizer' ? '/org' : '/account');

async function createUser(input: Pick<UserRecord, 'name' | 'email' | 'phone' | 'type' | 'authProvider' | 'passwordHash'>) {
  const referredBy = (await cookies()).get('momento_ref')?.value;
  const user: UserRecord = {
    ...input,
    id: randomUUID(),
    notificationPrefs: { trialViews: true, memoryEnding: true, newPoint: true, offers: false },
    referralCode: `m-${randomUUID().slice(0, 6)}`,
    referredBy,
    points: 0,
    freeInvites: 0,
    ledger: [],
    ...(input.type === 'organizer' && { orgCredit: { balance: 0, packSize: SETTINGS.orgPacks[0].count } }),
  };
  await mutate((d) => void d.users.push(user));
  return user;
}

export async function signUp(_state: AuthState, form: FormData): Promise<AuthState> {
  const name = text(form, 'name');
  const email = text(form, 'email').toLowerCase();
  const phone = normalizePhone(text(form, 'phone'));
  const password = String(form.get('password') ?? '');
  const type = form.get('type') === 'organizer' ? 'organizer' : 'customer';
  const errors: AuthState['errors'] = {};

  if (name.length < 2) errors.name = 'يرجى إدخال الاسم';
  if (!isEmail(email)) errors.email = 'يرجى إدخال بريد إلكتروني صحيح';
  else if (await byEmail(email)) errors.email = 'هذا البريد مسجّل مسبقاً، يمكنكم تسجيل الدخول';
  if (!isPhone(phone)) errors.phone = 'يرجى إدخال رقم واتساب صحيح';
  if (password.length < 8) errors.password = 'يجب ألا تقل كلمة المرور عن 8 أحرف';
  if (!form.get('terms')) errors.terms = 'تلزم الموافقة على الشروط للمتابعة';
  if (Object.keys(errors).length) return { errors };

  const user = await createUser({ name, email, phone, type, authProvider: 'password', passwordHash: hashPassword(password) });
  await startSession(user.id);

  const next = safeNext(text(form, 'next'));
  if (next) redirect(next);
  const pack = Number(form.get('pack'));
  if (type === 'organizer' && SETTINGS.orgPacks.some((p) => p.count === pack)) redirect(`/org/credit/checkout?pack=${pack}`);
  redirect(home(user));
}

export async function signIn(_state: AuthState, form: FormData): Promise<AuthState> {
  const email = text(form, 'email');
  const password = String(form.get('password') ?? '');
  const errors: AuthState['errors'] = {};
  if (!isEmail(email)) errors.email = 'يرجى إدخال بريد إلكتروني صحيح';
  if (!password) errors.password = 'يرجى إدخال كلمة المرور';
  if (Object.keys(errors).length) return { errors };

  const user = await byEmail(email);
  if (!user?.passwordHash || !checkPassword(password, user.passwordHash)) {
    return { errors: { form: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' } };
  }
  await startSession(user.id);
  redirect(safeNext(text(form, 'next')) ?? home(user));
}

/**
 * دخول Google / Apple التجريبي: بدل نافذة المزوّد بنطلب الاسم والبريد.
 * TODO(backend): OAuth حقيقي، وهالدالة بتنحذف.
 */
export async function signInWithProvider(_state: AuthState, form: FormData): Promise<AuthState> {
  const provider = form.get('provider') === 'apple' ? 'apple' : 'google';
  const email = text(form, 'email').toLowerCase();
  const name = text(form, 'name');
  if (!isEmail(email)) return { errors: { email: 'يرجى إدخال بريد إلكتروني صحيح' } };

  let user = await byEmail(email);
  // حساب بكلمة مرور ما بينفتح من المحاكاة
  if (user?.passwordHash) return { errors: { email: 'هذا البريد مسجّل بكلمة مرور، يرجى تسجيل الدخول بها' } };
  if (!user) {
    if (name.length < 2) return { errors: { name: 'يرجى إدخال الاسم' } };
    const type = form.get('type') === 'organizer' ? 'organizer' : 'customer';
    user = await createUser({ name, email, phone: '', type, authProvider: provider });
  }
  await startSession(user.id);
  redirect(safeNext(text(form, 'next')) ?? home(user));
}

export async function signOut(): Promise<void> {
  await endSession();
  redirect('/');
}
