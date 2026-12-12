'use client';

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Button, inputBase } from '@/components/ui';
import { cn } from '@/lib/cn';
import { SITE } from '@/lib/i18n';
import { submitCustomRequest } from '@/lib/actions/account';

type CustomRequestInput = Parameters<typeof submitCustomRequest>[0];
import type { Lang } from '@/lib/types';
import { CheckIcon, CloseIcon, UploadIcon } from './icons';

type Occasion = CustomRequestInput['occasion'];
type Errors = Partial<Record<'name' | 'phone' | 'date' | 'idea' | 'files' | 'form', string>>;

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const OCCASIONS: Occasion[] = ['wedding', 'engagement', 'katb'];

/**
 * فورم طلب التصميم الخاص. التحقق بالمتصفح قبل الإرسال، والإرسال للـ mock لحد ما يجهز الـ API.
 * بعد الإرسال بيطلع تأكيد مكان الفورم.
 */
export function CustomRequestForm({ lang, maxUploadMb }: { lang: Lang; maxUploadMb: number }) {
  const f = SITE[lang].custom.form;
  const uid = useId();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [occasion, setOccasion] = useState<Occasion>('wedding');
  const [date, setDate] = useState('');
  const [idea, setIdea] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [today, setToday] = useState<string>();
  useEffect(() => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    setToday(`${now.getFullYear()}-${month}-${day}`);
  }, []);

  const clear = (key: keyof Errors) => setErrors((e) => (e[key] || e.form ? { ...e, [key]: undefined, form: undefined } : e));

  const pickFiles = (list: FileList | null) => {
    const picked = Array.from(list ?? []);
    const invalidType = picked.some((file) => !IMAGE_TYPES.includes(file.type));
    const tooLarge = picked.some((file) => file.size > maxUploadMb * 1024 * 1024);
    if (invalidType || tooLarge) {
      setFiles([]);
      if (fileRef.current) fileRef.current.value = '';
      setErrors((e) => ({ ...e, files: invalidType ? f.errors.fileType : f.errors.fileSize(maxUploadMb) }));
      return;
    }
    clear('files');
    setFiles(picked);
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!name.trim()) e.name = f.errors.required;
    const number = normalizePhone(phone);
    const digits = number.replace(/\D/g, '');
    if (!digits) e.phone = f.errors.required;
    else if (digits.length < 8 || digits.length > 15 || /[^\d\s+()-]/.test(number)) e.phone = f.errors.phone;
    if (!date) e.date = f.errors.required;
    else if (today && date < today) e.date = f.errors.date;
    if (!idea.trim()) e.idea = f.errors.required;
    return e;
  };

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      ev.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus('sending');
    try {
      await submitCustomRequest({ name: name.trim(), phone: normalizePhone(phone).trim(), occasion, date, idea: idea.trim(), files });
      setStatus('sent');
    } catch {
      setStatus('idle');
      setErrors({ form: f.errors.send });
    }
  };

  const reset = () => {
    setName('');
    setPhone('');
    setOccasion('wedding');
    setDate('');
    setIdea('');
    setFiles([]);
    setErrors({});
    setStatus('idle');
  };

  const card = 'rounded-3xl bg-white p-5 shadow-card ring-1 ring-line md:p-7';

  if (status === 'sent') {
    return (
      <div role="status" className={cn(card, 'flex min-h-80 flex-col items-center justify-center gap-3 text-center')}>
        <span className="flex size-14 items-center justify-center rounded-full bg-success-bg text-success">
          <CheckIcon className="size-6" />
        </span>
        <h3 className="text-lg font-semibold">{f.success.title}</h3>
        <p className="max-w-xs text-sm leading-relaxed text-ink-2">{f.success.body}</p>
        <Button variant="neutral" size="sm" onClick={reset} className="mt-2">
          {f.success.again}
        </Button>
      </div>
    );
  }

  const id = (k: string) => `${uid}-${k}`;
  const field = (k: keyof Errors) => cn(inputBase, 'h-12', errors[k] ? 'border-[1.5px] border-error' : 'border-line-strong');

  return (
    <form noValidate onSubmit={onSubmit} aria-labelledby={id('title')} className={cn(card, 'grid gap-4 sm:grid-cols-2')}>
      <div className="flex flex-col gap-1 border-b border-line pb-4 sm:col-span-2">
        <h3 id={id('title')} className="text-lg font-bold">
          {f.title}
        </h3>
        <p className="text-[13px] leading-relaxed text-ink-3">{f.lead}</p>
      </div>
      <Row label={f.name} htmlFor={id('name')} error={errors.name} errorId={id('name-err')}>
        <input
          id={id('name')}
          name="name"
          type="text"
          autoComplete="name"
          placeholder={f.namePh}
          value={name}
          onChange={(e) => (setName(e.target.value), clear('name'))}
          aria-invalid={!!errors.name || undefined}
          aria-describedby={errors.name ? id('name-err') : undefined}
          className={field('name')}
        />
      </Row>

      <Row label={f.phone} htmlFor={id('phone')} error={errors.phone} errorId={id('phone-err')}>
        <input
          id={id('phone')}
          name="phone"
          type="tel"
          dir="ltr"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+970 5X XXX XXXX"
          value={phone}
          onChange={(e) => (setPhone(e.target.value), clear('phone'))}
          aria-invalid={!!errors.phone || undefined}
          aria-describedby={errors.phone ? id('phone-err') : undefined}
          className={cn(field('phone'), 'text-start rtl:text-right')}
        />
      </Row>

      <Row label={f.occasion} htmlFor={id('occasion')}>
        <select id={id('occasion')} name="occasion" value={occasion} onChange={(e) => setOccasion(e.target.value as Occasion)} className={cn(inputBase, 'h-12 border-line-strong')}>
          {OCCASIONS.map((o) => (
            <option key={o} value={o}>
              {f.occasions[o]}
            </option>
          ))}
        </select>
      </Row>

      <Row label={f.date} htmlFor={id('date')} error={errors.date} errorId={id('date-err')}>
        <input
          id={id('date')}
          name="date"
          type="date"
          min={today}
          value={date}
          onChange={(e) => (setDate(e.target.value), clear('date'))}
          aria-invalid={!!errors.date || undefined}
          aria-describedby={errors.date ? id('date-err') : undefined}
          className={field('date')}
        />
      </Row>

      <Row label={f.idea} htmlFor={id('idea')} error={errors.idea} errorId={id('idea-err')} wide>
        <textarea
          id={id('idea')}
          name="idea"
          rows={4}
          maxLength={1500}
          placeholder={f.ideaPh}
          value={idea}
          onChange={(e) => (setIdea(e.target.value), clear('idea'))}
          aria-invalid={!!errors.idea || undefined}
          aria-describedby={errors.idea ? id('idea-err') : undefined}
          className={cn(inputBase, 'resize-y leading-relaxed', errors.idea ? 'border-[1.5px] border-error' : 'border-line-strong')}
        />
      </Row>

      {/* صور مرجعية (اختياري) */}
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <label
          htmlFor={id('files')}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-[1.5px] border-dashed px-4 py-4 text-center transition hover:border-plum/50 hover:bg-tint-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-orange',
            errors.files ? 'border-error' : 'border-line-strong',
          )}
        >
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
            <UploadIcon className="size-4.5 text-plum" />
            {f.upload}
            <span className="font-normal text-ink-3">({f.optional})</span>
          </span>
          <span className="text-[11px] text-ink-3">{f.uploadHint(maxUploadMb)}</span>
          <input
            ref={fileRef}
            id={id('files')}
            name="files"
            type="file"
            accept={IMAGE_TYPES.join(',')}
            multiple
            onChange={(e) => pickFiles(e.target.files)}
            aria-describedby={errors.files ? id('files-err') : undefined}
            className="sr-only"
          />
        </label>
        {files.length > 0 && (
          <span className="inline-flex items-center gap-2 self-start rounded-full bg-tint px-3 py-1 text-xs font-semibold text-plum">
            {f.filesChosen(files.length)}
            <button
              type="button"
              aria-label={f.clearFiles}
              onClick={() => {
                setFiles([]);
                if (fileRef.current) fileRef.current.value = '';
              }}
              className="rounded-full p-0.5 transition hover:bg-plum/10"
            >
              <CloseIcon className="size-3.5" />
            </button>
          </span>
        )}
        {errors.files && (
          <span id={id('files-err')} className="text-xs text-error">
            {errors.files}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:col-span-2">
        {errors.form && (
          <p role="alert" className="rounded-xl bg-error-bg px-3.5 py-2.5 text-sm text-error">
            {errors.form}
          </p>
        )}
        <Button type="submit" disabled={status === 'sending'} className="h-12 w-full text-[15px]">
          {status === 'sending' ? f.sending : f.submit}
        </Button>
        <p className="text-center text-xs text-ink-3">{f.demoNote}</p>
      </div>
    </form>
  );
}

function normalizePhone(value: string) {
  const localizedDigits = '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹';
  return value.replace(/[٠-٩۰-۹]/g, (digit) => String(localizedDigits.indexOf(digit) % 10));
}

function Row({ label, htmlFor, error, errorId, wide, children }: { label: string; htmlFor: string; error?: string; errorId?: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={cn('flex flex-col gap-1.5', wide && 'sm:col-span-2')}>
      <label htmlFor={htmlFor} className={cn('text-xs font-semibold', error ? 'text-error' : 'text-ink-2')}>
        {label}
      </label>
      {children}
      {error && (
        <span id={errorId} className="text-xs text-error">
          {error}
        </span>
      )}
    </div>
  );
}
