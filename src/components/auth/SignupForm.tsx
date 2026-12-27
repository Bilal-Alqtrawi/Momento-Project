'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button, Checkbox, Field } from '@/components/ui';
import { signUp } from '@/lib/actions/auth';
import { cn } from '@/lib/cn';
import { EMAIL_EXAMPLE, PHONE_EXAMPLE } from '@/lib/placeholders';
import { formatNumber } from '@/lib/format';
import type { Settings } from '@/lib/mock';
import type { AccountType } from '@/lib/types';
import { Divider, FormError, PasswordField, SocialButtons, useAuthForm } from './parts';

export function SignupForm({ settings, initialType, next }: { settings: Settings; initialType: AccountType; next: string }) {
  const [type, setType] = useState<AccountType>(initialType);
  const [pack, setPack] = useState(settings.orgPacks[0].count);
  const { errors, pending, formProps } = useAuthForm(signUp);
  const money = (n: number) => `${formatNumber(n)} ${settings.currency}`;

  const types = [
    { value: 'customer', title: 'لدعوتي الخاصة', desc: `دعوة واحدة · ${money(settings.invitationPrice)}` },
    { value: 'organizer', title: 'أصمّم لزبائني', desc: 'رصيد دعوات بسعر أقل' },
  ] as const;

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[28px] font-bold md:text-[32px]">إنشاء حساب</h1>
        <p className="leading-7 text-ink-2">لتُحفظ دعوتكم باسمكم، وتتمكنوا من تعديلها وإضافة الضيوف بعد النشر.</p>
      </div>

      <div role="radiogroup" aria-label="نوع الحساب" className="grid grid-cols-2 gap-2.5">
        {types.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={type === o.value}
            onClick={() => setType(o.value)}
            className={cn('flex flex-col gap-1 rounded-2xl border-2 px-4 py-3.5 text-start transition', type === o.value ? 'border-plum bg-tint-2' : 'border-line hover:border-plum/35')}
          >
            <span className="text-[15px] font-bold">{o.title}</span>
            <span className="text-xs text-ink-3">{o.desc}</span>
          </button>
        ))}
      </div>

      {type === 'organizer' && (
        <fieldset className="flex flex-col gap-2 rounded-2xl bg-tint-2 p-3.5">
          <legend className="sr-only">رصيد الدعوات</legend>
          <span aria-hidden className="text-[13px] font-bold">
            اختاروا رصيد الدعوات
          </span>
          {settings.orgPacks.map((p) => (
            <label key={p.count} className={cn('flex cursor-pointer items-center gap-3 rounded-xl border-[1.5px] bg-white px-3.5 py-2.5', pack === p.count ? 'border-plum' : 'border-line-strong')}>
              <input type="radio" name="pack-choice" checked={pack === p.count} onChange={() => setPack(p.count)} className="size-4 accent-plum" />
              <span className="flex-1 text-sm font-semibold">
                {p.count} دعوة <span className="text-xs font-normal text-ink-3">· {money(p.price / p.count)} للدعوة</span>
              </span>
              <span className="font-display font-bold">{money(p.price)}</span>
            </label>
          ))}
        </fieldset>
      )}

      <SocialButtons type={type} next={next} />
      <Divider>أو بالبريد الإلكتروني</Divider>

      <form {...formProps} className="flex flex-col gap-4">
        <input type="hidden" name="type" value={type} />
        <input type="hidden" name="pack" value={pack} />
        <input type="hidden" name="next" value={next} />
        <Field label="الاسم" name="name" autoComplete="name" placeholder="مثلاً: سارة الخطيب" error={errors.name} />
        <Field label="البريد الإلكتروني" name="email" type="email" dir="ltr" autoComplete="email" placeholder={EMAIL_EXAMPLE} error={errors.email} />
        <Field label="رقم الواتساب" name="phone" type="tel" dir="ltr" autoComplete="tel" placeholder={PHONE_EXAMPLE} hint="مع رمز الدولة، لإرسال رابط دعوتكم إليه" error={errors.phone} />
        <PasswordField label="كلمة المرور" name="password" autoComplete="new-password" placeholder="اختاروا كلمة مرور" hint="8 أحرف على الأقل" error={errors.password} />
        <div className="flex flex-col gap-1">
          <Checkbox
            name="terms"
            label={
              <span className="font-normal text-ink-2">
                أوافق على{' '}
                <Link href="/terms" target="_blank" className="font-semibold text-plum">
                  الشروط والأحكام
                </Link>{' '}
                و
                <Link href="/privacy" target="_blank" className="font-semibold text-plum">
                  سياسة الخصوصية
                </Link>
              </span>
            }
          />
          {errors.terms && <span className="text-xs text-error">{errors.terms}</span>}
        </div>
        <FormError>{errors.form}</FormError>
        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {pending ? 'جارٍ إنشاء الحساب…' : 'إنشاء الحساب والمتابعة'}
        </Button>
      </form>

      <p className="text-center text-sm text-ink-2">
        لديكم حساب؟{' '}
        <Link href={next ? `/login?next=${encodeURIComponent(next)}` : '/login'} className="font-bold text-plum">
          تسجيل الدخول
        </Link>
      </p>
    </>
  );
}
