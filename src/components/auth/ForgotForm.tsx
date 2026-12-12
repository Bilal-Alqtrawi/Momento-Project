'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Button, ButtonLink, Field } from '@/components/ui';

/** TODO(backend): POST /api/auth/forgot بيرسل رابط الاستعادة. حالياً رسالة تأكيد بس */
export function ForgotForm() {
  const [sentTo, setSentTo] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSentTo(String(new FormData(event.currentTarget).get('email')));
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
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field label="البريد الإلكتروني" name="email" type="email" dir="ltr" autoComplete="email" required />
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
