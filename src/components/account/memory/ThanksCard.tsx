'use client';

import { useState, type FormEvent } from 'react';
import { useToast } from '@/components/ui/Toast';
import { Button, inputBase } from '@/components/ui';
import { cn } from '@/lib/cn';
import { ACCOUNT } from '@/lib/i18n';
import { setMemoryThanks } from '@/lib/actions/guests';
import { SectionCard } from '../SectionCard';

const S = ACCOUNT.ar.memory;

export function ThanksCard({ invitationId, initial }: { invitationId: string; initial: string }) {
  const notify = useToast();
  const [text, setText] = useState(initial);
  const [state, setState] = useState<'idle' | 'busy' | 'saved' | 'error'>('idle');

  async function save(e: FormEvent) {
    e.preventDefault();
    setState('busy');
    try {
      await setMemoryThanks(invitationId, text.trim());
      setState('saved');
      notify('تم حفظ التغييرات');
    } catch {
      setState('error');
      notify('تعذّر الحفظ. حاولوا مجدداً.', true);
    }
  }

  return (
    <SectionCard as="form" onSubmit={save} className="border border-line">
      <h2 id="thanks-title" className="text-lg font-semibold">
        {S.thanksTitle}
      </h2>
      <textarea
        rows={4}
        placeholder={S.thanksPlaceholder}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setState('idle');
        }}
        aria-labelledby="thanks-title"
        aria-describedby="thanks-hint"
        className={cn(inputBase, 'resize-none border-line-strong leading-7')}
      />
      <span id="thanks-hint" className="text-xs text-ink-3">
        {S.thanksHint}
      </span>
      <Button type="submit" disabled={state === 'busy'} className="self-start">
        {state === 'saved' ? S.saved : S.save}
      </Button>
      <p role="status" className="sr-only">
        {state === 'saved' ? S.saved : ''}
      </p>
      {state === 'error' && (
        <p role="alert" className="text-sm text-error">
          {S.errorAction}
        </p>
      )}
    </SectionCard>
  );
}
