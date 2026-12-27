'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button, Field } from '@/components/ui';
import { signIn } from '@/lib/actions/auth';
import { EMAIL_EXAMPLE } from '@/lib/placeholders';
import { Divider, FormError, PasswordField, SocialButtons, useAuthForm } from './parts';

export function LoginForm({ next, demo }: { next: string; demo?: { password: string; accounts: { email: string; label: string }[] } }) {
  const { errors, pending, formProps } = useAuthForm(signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[28px] font-bold md:text-[32px]">تسجيل الدخول</h1>
        <p className="leading-7 text-ink-2">تابعوا دعوتكم وضيوفكم ونقاطكم من حسابكم.</p>
      </div>

      <SocialButtons type="customer" next={next} />
      <Divider>أو بالبريد الإلكتروني</Divider>

      <form {...formProps} className="flex flex-col gap-4">
        <input type="hidden" name="next" value={next} />
        <FormError>{errors.form}</FormError>
        <Field
          label="البريد الإلكتروني"
          name="email"
          type="email"
          dir="ltr"
          autoComplete="email"
          placeholder={EMAIL_EXAMPLE}
          error={errors.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <PasswordField
          label="كلمة المرور"
          name="password"
          autoComplete="current-password"
          placeholder="أدخلوا كلمة المرور"
          error={errors.password}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Link href="/forgot-password" className="-mt-1.5 self-start text-[13px] font-semibold text-plum">
          نسيتم كلمة المرور؟
        </Link>
        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {pending ? 'جارٍ الدخول…' : 'تسجيل الدخول'}
        </Button>
      </form>

      <p className="text-center text-sm text-ink-2">
        ليس لديكم حساب؟{' '}
        <Link href={next ? `/signup?next=${encodeURIComponent(next)}` : '/signup'} className="font-bold text-plum">
          إنشاء حساب
        </Link>
      </p>

      {demo && (
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-dashed border-plum/30 p-3.5 text-xs text-ink-3">
          <span className="w-full text-center">حسابات تجريبية</span>
          {demo.accounts.map((a) => (
            <Button
              key={a.email}
              variant="neutral"
              size="sm"
              onClick={() => {
                setEmail(a.email);
                setPassword(demo.password);
              }}
            >
              {a.label}
            </Button>
          ))}
        </div>
      )}
    </>
  );
}
