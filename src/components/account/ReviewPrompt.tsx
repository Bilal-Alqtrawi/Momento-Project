'use client';

import { useId, useState, type FormEvent } from 'react';
import { useToast } from '@/components/ui/Toast';
import { Button, Checkbox, inputBase, StarRating } from '@/components/ui';
import { cn } from '@/lib/cn';
import { ACCOUNT } from '@/lib/i18n';
import { submitReview } from '@/lib/actions/account';
import type { InvitationCard } from '@/lib/types';
import { cardTitle } from './cardState';

/** طلب تقييم بعد الفرح. بيطلع لكرت بحالة ذكرى لسا ما تقيّم */
export function ReviewPrompt({ card }: { card: InvitationCard }) {
  const notify = useToast();
  const s = ACCOUNT.ar.review;
  const errorId = useId();
  const [stars, setStars] = useState(0);
  const [text, setText] = useState('');
  const [consent, setConsent] = useState(true);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function send(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (stars === 0) {
      setError(s.needStars);
      return;
    }
    setBusy(true);
    setError('');
    try {
      await submitReview({ invitationId: card.id, stars, text: text.trim(), consent });
      setSent(true);
      notify(s.thanks);
    } catch {
      setError(s.sendError);
      notify(s.sendError, true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label={s.sectionLabel} className="flex flex-wrap items-start gap-6 rounded-3xl bg-white p-6">
      <div className="flex flex-[1_1_260px] flex-col gap-1.5">
        <h2 className="text-xl font-bold">{s.title}</h2>
        <p className="text-sm leading-[1.7] text-ink-2">{s.body(card.occasion, cardTitle(card))}</p>
      </div>

      {/* الحاوية موجودة من الأول عشان القارئ الصوتي يعلن رسالة الشكر */}
      <div role="status" className={sent ? 'flex-[2_1_420px]' : 'sr-only'}>
        {sent && <p className="rounded-2xl bg-success-bg p-4.5 text-[15px] font-semibold text-success">{s.thanks}</p>}
      </div>

      {!sent && (
        <form onSubmit={send} aria-describedby={error ? errorId : undefined} className="flex min-w-0 flex-[2_1_420px] flex-col gap-3 max-lg:basis-full">
          <StarRating
            label={s.starsLabel}
            value={stars}
            onChange={(v) => {
              setStars(v);
              setError('');
            }}
          />
          <label className="flex flex-col gap-1.5 text-[13px] font-semibold">
            {s.textLabel}
            <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={s.placeholder} className={cn(inputBase, 'resize-y border-line-strong font-normal')} />
          </label>
          <Checkbox checked={consent} onChange={(e) => setConsent(e.target.checked)} label={<span className="text-[13px] font-normal text-ink-2">{s.consent}</span>} />
          {error && (
            <p id={errorId} role="alert" className="text-[13px] font-semibold text-error">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy} className="self-start">
            {s.submit}
          </Button>
        </form>
      )}
    </section>
  );
}
