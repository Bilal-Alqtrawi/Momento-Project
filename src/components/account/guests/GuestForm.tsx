'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui';
import { inputBase } from '@/components/ui/Field';
import { cn } from '@/lib/cn';
import { ACCOUNT } from '@/lib/i18n';
import { GUEST_TITLES, type GuestInput } from '@/lib/guests';

const s = ACCOUNT.ar.guests;

export function GuestForm({
  disabled,
  atLimit,
  onAdd,
}: {
  disabled: boolean;
  atLimit: boolean;
  onAdd: (input: GuestInput) => Promise<boolean>;
}) {
  const [title, setTitle] = useState<string>(GUEST_TITLES[0]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);
  const id = useId();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (disabled || atLimit) return;
    if (!name.trim()) {
      setError(s.needName);
      return nameRef.current?.focus();
    }
    if (await onAdd({ title, name })) {
      setName('');
      nameRef.current?.focus();
    }
  }

  const label = 'flex flex-col gap-1.5 text-xs font-semibold text-ink-2';
  const input = cn(inputBase, 'border-line-strong py-2 aria-invalid:border-error');

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-2 rounded-2xl bg-tint-2 p-3.5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2.5 lg:grid-cols-[130px_minmax(0,1fr)_auto]">
        <label className={label}>
          {s.titleLabel}
          <select className={cn(input, 'h-12')} value={title} onChange={(e) => setTitle(e.target.value)}>
            <option value="">{s.noTitle}</option>
            {GUEST_TITLES.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label className={cn(label, 'max-lg:order-first max-lg:col-span-2')}>
          {s.nameLabel}
          <input
            ref={nameRef}
            className={input}
            value={name}
            maxLength={60}
            autoComplete="off"
            enterKeyHint="done"
            placeholder={s.namePlaceholder}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-name` : undefined}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
          />
        </label>
        <Button type="submit" size="sm" disabled={disabled || atLimit} className="h-12 px-5!">
          {s.add}
        </Button>
      </div>
      {error && (
        <p id={`${id}-name`} role="alert" className="text-xs text-error">
          {error}
        </p>
      )}
    </form>
  );
}
