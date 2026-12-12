'use client';

import { useState } from 'react';
import { Button, ButtonLink, CopyButton, inputBase } from '@/components/ui';
import { cn } from '@/lib/cn';

export interface ShareMessage {
  id: string;
  label: string;
  text: string;
}

/** الرابط + QR + رسالة واتساب قابلة للتعديل بثلاثة أساليب (لوح Success) */
export function SharePanel({ url, qr, messages }: { url: string; qr: string; messages: ShareMessage[] }) {
  const [style, setStyle] = useState(messages[0].id);
  const [text, setText] = useState(messages[0].text);

  return (
    <div className="grid grid-cols-1 gap-6 rounded-3xl bg-white p-5 text-ink shadow-on-plum md:grid-cols-[minmax(0,1fr)_190px] md:p-7">
      <div className="flex min-w-0 flex-col gap-3 text-start">
        <b className="text-sm">رابط الدعوة العام</b>
        <div className="flex items-center gap-2 rounded-full bg-tint p-1.5">
          <span dir="ltr" className="min-w-0 flex-1 truncate px-3 text-sm font-semibold">
            {url}
          </span>
          <CopyButton text={url} copiedLabel="تم النسخ ✓" size="sm">
            نسخ الرابط
          </CopyButton>
        </div>
        <label htmlFor="wa" className="text-sm font-bold">
          رسالة واتساب
        </label>
        <textarea id="wa" rows={4} value={text} onChange={(e) => setText(e.target.value)} className={cn(inputBase, 'border-line-strong text-sm leading-7')} />
        <div role="radiogroup" aria-label="أسلوب الرسالة" className="flex gap-2">
          {messages.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={style === m.id}
              onClick={() => {
                setStyle(m.id);
                setText(m.text);
              }}
              className="rounded-full border border-line-strong px-3 py-1.5 text-xs font-semibold aria-checked:border-plum aria-checked:bg-tint aria-checked:text-plum"
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <ButtonLink href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" variant="dark">
            الإرسال عبر واتساب
          </ButtonLink>
          <ButtonLink href={url} target="_blank" variant="neutral">
            فتح الدعوة
          </ButtonLink>
        </div>
      </div>
      <div className="flex flex-col items-center gap-2.5 rounded-2xl bg-tint p-4">
        <b className="text-sm">رمز QR</b>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt="رمز QR لرابط الدعوة" className="size-36 rounded-lg bg-white" />
        <span className="text-center text-xs text-ink-3">للبطاقات المطبوعة أو شاشة القاعة</span>
        <a href={qr} download="momento-qr.png" className="inline-flex">
          <Button variant="neutral" size="sm" tabIndex={-1}>
            تنزيل الصورة
          </Button>
        </a>
      </div>
    </div>
  );
}
