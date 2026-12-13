'use client';

import { useState, type FormEvent } from 'react';
import { useToast } from '@/components/ui/Toast';
import { Button, Field } from '@/components/ui';
import { ACCOUNT } from '@/lib/i18n';
import { updateMe } from '@/lib/actions/account';
import { SectionCard } from './SectionCard';

const S = ACCOUNT.ar.settings;

export function ProfileForm({ name, phone, email }: { name: string; phone: string; email: string }) {
  const notify = useToast();
  const [values, setValues] = useState({ name, phone, email });
  const [state, setState] = useState<'idle' | 'busy' | 'saved' | 'error'>('idle');

  function set(key: keyof typeof values, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setState('idle');
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setState('busy');
    try {
      await updateMe(values);
      setState('saved');
      notify('تم حفظ التغييرات');
    } catch {
      setState('error');
      notify('تعذّر الحفظ. حاولوا مجدداً.', true);
    }
  }

  return (
    <SectionCard as="form" onSubmit={save} aria-labelledby="profile-title" className="border border-line">
      <h2 id="profile-title" className="text-[15px] font-semibold lg:text-lg">
        {S.profileTitle}
      </h2>
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-x-4 lg:gap-y-5">
        <Field label={S.name} value={values.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" required />
        <Field
          label={S.phone}
          type="tel"
          inputMode="tel"
          dir="ltr"
          value={values.phone}
          onChange={(e) => set('phone', e.target.value)}
          autoComplete="tel"
          required
        />
        <Field
          label={S.email}
          type="email"
          dir="ltr"
          value={values.email}
          onChange={(e) => set('email', e.target.value)}
          autoComplete="email"
          className="lg:col-span-2"
          required
        />
      </div>
      <div className="flex border-line lg:mt-1 lg:border-t lg:pt-5">
      <Button type="submit" disabled={state === 'busy'} className="max-lg:w-full">
        {state === 'saved' ? (
          S.saved
        ) : (
          <>
            <span className="lg:hidden">{S.saveShort}</span>
            <span className="max-lg:hidden">{S.save}</span>
          </>
        )}
      </Button>
      </div>
      <p role="status" className="sr-only">
        {state === 'saved' ? S.saved : ''}
      </p>
      {state === 'error' && (
        <p role="alert" className="text-sm text-error">
          {S.saveError}
        </p>
      )}
    </SectionCard>
  );
}
