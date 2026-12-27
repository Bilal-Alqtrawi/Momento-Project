'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button, Field, Sheet } from '@/components/ui';
import { ACCOUNT } from '@/lib/i18n';
import { deleteAccount } from '@/lib/actions/account';
import { signOut } from '@/lib/actions/auth';
import { SectionCard } from './SectionCard';

const S = ACCOUNT.ar.settings;

/** تسجيل الخروج وحذف الحساب */
export function AccountExit({ publishedTitles }: { publishedTitles: string[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const confirmed = text.trim() === S.confirmWord;

  async function leave() {
    await signOut();
    router.push('/');
    router.refresh();
  }

  function close() {
    setOpen(false);
    setText('');
    setFailed(false);
  }

  async function remove(e: FormEvent) {
    e.preventDefault();
    if (!confirmed || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await deleteAccount();
      router.push('/');
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  return (
    <>
      <SectionCard className="border border-line max-lg:order-2 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
        <div className="flex flex-col gap-0.5 max-lg:hidden">
          <b className="text-[15px]">{S.signOut}</b>
          <span className="text-[13px] text-ink-3">{S.signOutNote}</span>
        </div>
        <Button variant="neutral" onClick={leave}>
          {S.signOut}
        </Button>
      </SectionCard>

      <SectionCard className="border border-error/25 max-lg:hidden">
        <div className="flex flex-col gap-1">
          <b className="text-[15px] text-error">{S.deleteTitle}</b>
          <span className="text-[13px] leading-7 text-ink-2">{S.deleteNote}</span>
        </div>
        <Button variant="danger" onClick={() => setOpen(true)} className="self-start">
          {S.deleteTitle}
        </Button>
      </SectionCard>

      <button type="button" onClick={() => setOpen(true)} className="rounded-full p-1.5 text-[13px] font-bold text-error max-lg:order-2 lg:hidden">
        {S.deleteTitle}
      </button>

      <Sheet open={open} onClose={close} title={S.deleteTitle}>
        <h2 className="text-lg font-semibold text-error">{S.deleteTitle}</h2>
        <p className="text-[13px] leading-7 text-ink-2">{S.deleteNote}</p>
        <form onSubmit={remove} className="flex flex-col gap-3 rounded-2xl bg-error-bg p-4">
          <b className="text-sm text-error">{S.deleteWarning(publishedTitles)}</b>
          <Field label={S.confirmLabel} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" placeholder={S.confirmPlaceholder} />
          <div className="flex flex-wrap gap-2.5">
            <Button type="submit" variant="danger-solid" disabled={!confirmed || busy}>
              {S.deleteConfirm}
            </Button>
            <Button variant="neutral" onClick={close}>
              {S.cancel}
            </Button>
          </div>
          {failed && (
            <p role="alert" className="text-sm text-error">
              {S.deleteError}
            </p>
          )}
        </form>
      </Sheet>
    </>
  );
}
