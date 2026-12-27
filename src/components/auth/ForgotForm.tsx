'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Button, ButtonLink, Field } from '@/components/ui';
import { EMAIL_EXAMPLE } from '@/lib/placeholders';
import { isEmail } from '@/lib/validate';

/** TODO(backend): POST /api/auth/forgot بيرسل رابط الاستعادة. حالياً رسالة تأكيد بس */
export function ForgotForm() {
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get('email')).trim();
    if (isEmail(email)) return setSentTo(email);
    setError('يرجى إدخال بريد إلكتروني صحيح');
    event.currentTarget.querySelector('input')?.focus();
  }

  if (sentTo) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-2xl font-bold">تحققوا من بريدكم</h1>
        <p className="leading-7 text-ink-2">
          إن كان <b dir="ltr">{sentTo}</b> مسجلاً لدينا، فسيصلكم رابط تعيين كلمة مرور جديدة.
        </p>
        <p className="text-xs text-ink-3">وضع تجريبي: لا تُرسل رسائل فعلية قبل ربط الخادم.</p>
        <ButtonLink href="/login">العودة لتسجيل الدخول</ButtonLink>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[28px] font-bold">استعادة كلمة المرور</h1>
        <p className="leading-7 text-ink-2">أدخلوا بريدكم الإلكتروني لنرسل إليكم رابط التعيين.</p>
      </div>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <Field label="البريد الإلكتروني" name="email" type="email" dir="ltr" autoComplete="email" placeholder={EMAIL_EXAMPLE} hint="البريد المستخدم عند إنشاء الحساب" error={error} onChange={() => setError('')} />
        <Button type="submit" size="lg">
          إرسال الرابط
        </Button>
      </form>
      <Link href="/login" className="self-center text-sm font-bold text-plum">
        العودة لتسجيل الدخول
      </Link>
    </>
  );
}
