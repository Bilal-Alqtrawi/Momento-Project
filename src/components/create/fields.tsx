'use client';

import type { ReactNode } from 'react';
import { Field, TextArea } from '@/components/ui';
import type { L10n } from '@/lib/types';

/** حقل بلغتين: الإنجليزي بيظهر بس إذا الدعوة عربي + English */
export function L10nField({
  label,
  value,
  onChange,
  bilingual,
  multiline,
  optional,
  placeholder,
  hint,
  maxLength = 120,
}: {
  label: string;
  value: L10n | undefined;
  onChange: (value: L10n) => void;
  bilingual: boolean;
  multiline?: boolean;
  optional?: boolean;
  /** مثال لكل لغة (EXAMPLES) */
  placeholder?: L10n;
  hint?: string;
  maxLength?: number;
}) {
  const set = (lang: 'ar' | 'en', text: string) => onChange({ ar: value?.ar ?? '', en: value?.en, [lang]: text });
  const input = (lang: 'ar' | 'en', title: string) =>
    multiline ? (
      <TextArea
        label={title}
        optional={optional && lang === 'ar'}
        hint={lang === 'ar' ? hint : undefined}
        placeholder={placeholder?.[lang]}
        rows={2}
        dir={lang === 'en' ? 'ltr' : 'rtl'}
        maxLength={maxLength}
        value={value?.[lang] ?? ''}
        onChange={(e) => set(lang, e.target.value)}
      />
    ) : (
      <Field
        label={title}
        optional={optional && lang === 'ar'}
        hint={lang === 'ar' ? hint : undefined}
        placeholder={placeholder?.[lang]}
        autoComplete="off"
        dir={lang === 'en' ? 'ltr' : 'rtl'}
        maxLength={maxLength}
        value={value?.[lang] ?? ''}
        onChange={(e) => set(lang, e.target.value)}
      />
    );

  return (
    <div className="flex flex-col gap-2">
      {input('ar', label)}
      {bilingual && input('en', `${label} (English)`)}
    </div>
  );
}

/** نصوص جاهزة: ضغطة بتعبّي الحقل */
export function ReadyChips({ options, onPick }: { options: L10n[]; onPick: (value: L10n) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button key={o.ar} type="button" onClick={() => onPick(o)} className="rounded-full border border-line-strong bg-white px-3 py-1.5 text-xs text-ink-2 hover:border-plum hover:text-plum">
          {o.ar}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-semibold">
      {label}
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-[18px] accent-plum" />
    </label>
  );
}

export function Range({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-semibold text-ink-2">
      <span className="flex justify-between">
        {label}
        <span className="text-ink-3">{value}%</span>
      </span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="accent-plum" />
    </label>
  );
}
