'use client';

import { useEffect, useRef, useState } from 'react';
import { Button, CopyButton } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { ACCOUNT, UI } from '@/lib/i18n';
import { SectionCard } from './SectionCard';

const S = ACCOUNT.ar.points;

/** رابط الإحالة + نسخ وواتساب وإنستغرام ومشاركة */
export function ReferralShare({ code }: { code: string }) {
  const notify = useToast();
  const shown = `momento.app/r/${code}`;
  const url = `https://${shown}`;

  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** بدون دعم للمشاركة بننسخ الرابط، ولازم يبيّن إنه انتسخ */
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ url });
        return;
      }
      await navigator.clipboard.writeText(url);
      notify('تم نسخ رابط الإحالة');
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      notify('تعذّرت المشاركة. يمكنكم نسخ الرابط يدوياً.', true);
    }
  }

  return (
    <SectionCard aria-labelledby="referral-title">
      <h2 id="referral-title" className="text-lg font-semibold">
        {S.linkTitle}
      </h2>

      <div className="flex items-center gap-2 rounded-full bg-tint p-1.5">
        <span lang="en" dir="ltr" className="flex-1 text-start text-[15px] font-semibold ps-3.5">
          {shown}
        </span>
        <CopyButton text={url} size="sm">
          {UI.ar.copy}
        </CopyButton>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-full bg-orange px-2 py-2.5 text-[13px] font-bold text-ink transition hover:brightness-105"
        >
          {S.whatsapp}
        </a>
        <CopyButton text={url} variant="neutral" size="sm" title={S.instagramAria} copiedLabel={UI.ar.copied} className="text-[13px]">
          {S.instagram}
        </CopyButton>
        <Button variant="neutral" size="sm" onClick={share} aria-live="polite" className="text-[13px]">
          {copied ? UI.ar.copied : S.shareMore}
        </Button>
      </div>

      <p className="text-xs leading-7 text-ink-3">{S.linkNote}</p>
    </SectionCard>
  );
}
