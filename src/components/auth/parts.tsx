'use client';

import { startTransition, useActionState, useEffect, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from 'react';
import { Button, Field, Sheet } from '@/components/ui';
import { signInWithProvider, type AuthState } from '@/lib/actions/auth';
import { EMAIL_EXAMPLE } from '@/lib/placeholders';

const EMPTY: AuthState = { errors: {} };

/**
 * مثل useActionState بس بدون ما React يفضّي الحقول بعد الإرسال
 * (لازم تضل القيم لما يرجع خطأ تحقق).
 * الخطأ بيختفي أول ما يتعدّل حقله، وبعد الإرسال التركيز بيروح لأول حقل فيه خطأ.
 */
export function useAuthForm(action: (state: AuthState, form: FormData) => Promise<AuthState>) {
  const [state, dispatch, pending] = useActionState(action, EMPTY);
  const form = useRef<HTMLFormElement>(null);
  const [edited, setEdited] = useState<string[]>([]);

  useEffect(() => {
    const first = Object.keys(state.errors).find((key) => key !== 'form');
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    form.current = event.currentTarget;
    setEdited([]);
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  };
  const onInput = (event: FormEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement;
    if (name && !edited.includes(name)) setEdited([...edited, name]);
  };
  const errors: AuthState['errors'] = Object.fromEntries(Object.entries(state.errors).filter(([key]) => (key === 'form' ? !edited.length : !edited.includes(key))));
  return { errors, pending, formProps: { onSubmit, onInput, noValidate: true } };
}

export function PasswordField(props: Omit<ComponentProps<typeof Field>, 'type'>) {
  const [shown, setShown] = useState(false);
  return (
    <Field
      {...props}
      type={shown ? 'text' : 'password'}
      autoCapitalize="none"
      spellCheck={false}
      action={
        <button type="button" aria-label="إظهار كلمة المرور" aria-pressed={shown} onClick={() => setShown(!shown)} className="grid size-10 place-items-center rounded-lg text-ink-3 hover:text-plum aria-pressed:text-plum">
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="size-5">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
            {!shown && <path d="M4 4l16 16" />}
          </svg>
        </button>
      }
    />
  );
}

export function FormError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-xl bg-error-bg px-4 py-3 text-sm font-semibold text-error">
      {children}
    </p>
  );
}

export function Divider({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-[13px] text-ink-3">
      <span className="h-px flex-1 bg-line-strong" />
      {children}
      <span className="h-px flex-1 bg-line-strong" />
    </div>
  );
}

const PROVIDERS = {
  google: {
    name: 'Google',
    variant: 'neutral' as const,
    icon: (
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" />
        <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" />
        <path fill="#FBBC05" d="M6.4 14a6 6 0 0 1 0-3.9V7.5H3.1a10 10 0 0 0 0 9z" />
        <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.5L6.4 10c.8-2.3 3-4 5.6-4z" />
      </svg>
    ),
  },
  apple: {
    name: 'Apple',
    variant: 'dark' as const,
    icon: (
      <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16.4 12.6c0-2.4 2-3.5 2-3.6a4.4 4.4 0 0 0-3.4-1.9c-1.5-.1-2.8.9-3.5.9s-1.8-.9-3-.8a4.5 4.5 0 0 0-3.8 2.3c-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3a10 10 0 0 0 1.3-2.6c-.1 0-2.5-1-2.5-3.6zM14.1 5.4A4.2 4.2 0 0 0 15 2.3a4.3 4.3 0 0 0-2.8 1.5 4 4 0 0 0-1 3c1.1.1 2.2-.6 2.9-1.4z" />
      </svg>
    ),
  },
};

/** أزرار Google و Apple. بوضع التجربة بنطلب الاسم والبريد بدل نافذة المزوّد */
export function SocialButtons({ type, next }: { type: string; next: string }) {
  const [provider, setProvider] = useState<keyof typeof PROVIDERS | null>(null);
  const { errors, pending, formProps } = useAuthForm(signInWithProvider);

  return (
    <div className="flex flex-col gap-2.5">
      {(['google', 'apple'] as const).map((key) => (
        <Button key={key} variant={PROVIDERS[key].variant} size="lg" className="w-full text-[15px]" icon={PROVIDERS[key].icon} onClick={() => setProvider(key)}>
          المتابعة باستخدام {PROVIDERS[key].name}
        </Button>
      ))}

      <Sheet open={provider !== null} onClose={() => setProvider(null)} title="تسجيل دخول تجريبي">
        {provider && (
          <form {...formProps} className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">المتابعة باستخدام {PROVIDERS[provider].name}</h2>
            <p className="rounded-xl bg-warning-bg px-3.5 py-2.5 text-[13px] leading-6 text-warning-ink">
              وضع تجريبي: ستحل نافذة {PROVIDERS[provider].name} الرسمية محل هذه الخطوة عند ربط الخادم.
            </p>
            <input type="hidden" name="provider" value={provider} />
            <input type="hidden" name="type" value={type} />
            <input type="hidden" name="next" value={next} />
            <Field label="الاسم" name="name" autoComplete="name" placeholder="مثلاً: سارة الخطيب" error={errors.name} />
            <Field label="البريد الإلكتروني" name="email" type="email" dir="ltr" autoComplete="email" placeholder={EMAIL_EXAMPLE} error={errors.email} />
            <Button type="submit" size="lg" disabled={pending}>
              متابعة
            </Button>
          </form>
        )}
      </Sheet>
    </div>
  );
}
