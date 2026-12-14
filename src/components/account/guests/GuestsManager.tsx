'use client';

import Link from 'next/link';
import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useToast } from '@/components/ui/Toast';
import { Button, ButtonLink, ProgressBar, Sheet } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { ACCOUNT } from '@/lib/i18n';
import { addGuest, importGuests, removeGuest } from '@/lib/actions/guests';
import { exportGuestLinks, type GuestInput } from '@/lib/guests';
import type { Settings } from '@/lib/mock';
import type { Guest, Invitation, InvitationCard } from '@/lib/types';
import { cardTitle } from '../cardState';
import { GuestForm } from './GuestForm';
import { GuestPreview } from './GuestPreview';
import { GuestRow, fullName } from './GuestRow';
import { Icon, ICONS } from './icons';

const s = ACCOUNT.ar.guests;

export function GuestsManager({
  card,
  invitation,
  initialGuests,
  settings,
}: {
  card: InvitationCard;
  invitation: Invitation;
  initialGuests: Guest[];
  settings: Settings;
}) {
  const notify = useToast();
  const guests = initialGuests;
  const [selected, setSelected] = useState(initialGuests[0]?.slug);
  const [removing, setRemoving] = useState<Guest | null>(null);
  const [busy, setBusy] = useState(false);
  const [buying, setBuying] = useState(false);
  const [blocks, setBlocks] = useState(1);
  const names = blocks * settings.extraNamesBlock;
  const price = blocks * settings.extraNamesPrice;
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  const limit = card.guestsLimit || settings.includedNames;
  const used = guests.length;
  const left = Math.max(0, limit - used);
  const atLimit = left <= 0;
  const nearLimit = !atLimit && left <= 10;
  const people = useMemo(() => guests.reduce((sum, g) => sum + g.partySize, 0), [guests]);
  const current = guests.find((g) => g.slug === selected) ?? guests[0];
  const title = cardTitle(card, 'ar');
  const displayBase = `momento.app/i/${card.slug}`;

  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await task();
      return true;
    } catch {
      setError(s.actionError);
      notify(s.actionError, true);
      return false;
    } finally {
      setBusy(false);
    }
  }

  function add(input: GuestInput) {
    return run(async () => {
      const guest = await addGuest(card.id, input);
      setSelected(guest.slug);
      notify('تمت إضافة الضيف');
    });
  }

  async function confirmRemove() {
    if (!removing) return;
    const { slug } = removing;
    const ok = await run(async () => {
      await removeGuest(card.id, slug);
    });
    if (ok) notify('تم حذف الضيف');
    setRemoving(null);
    // الزر اللي فتح النافذة انحذف مع الصف
    if (ok) requestAnimationFrame(() => listRef.current?.focus({ preventScroll: true }));
  }

  async function download(list: Guest[], filename: string) {
    const csv = await exportGuestLinks(list, `${window.location.origin}/i/${card.slug}`);
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setNotice('');
      setError(s.importType);
      return;
    }
    await run(async () => {
      const result = await importGuests(card.id, decodeCsv(await file.arrayBuffer()));
      if (result.firstSlug) setSelected(result.firstSlug);
      setNotice(s.imported(result.added, result.invalid, result.overLimit));
    });
  }

  const counter = (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-bold lg:text-sm">
          {s.count(used)} <span className="font-medium text-ink-3">{s.ofLimit(limit)}</span>
        </p>
        <p className="text-[13px] text-ink-3">
          <span className="lg:hidden">{s.expectedShort(people)}</span>
          <span className="max-lg:hidden">{s.expected(people)}</span>
        </p>
      </div>
      <ProgressBar value={used} max={limit} label={s.barLabel} tone={atLimit ? 'error' : nearLimit ? 'orange' : 'plum'} />
    </div>
  );

  const action = 'flex cursor-pointer items-center justify-center gap-2 rounded-xl border bg-white p-3 text-[13px] transition hover:bg-surface lg:rounded-full lg:px-4.5 lg:py-2.5 lg:text-sm';

  return (
    <>
      <nav aria-label={s.crumbsLabel} className="flex gap-2 text-[13px] text-ink-3 max-lg:hidden">
        <Link href="/account" className="hover:text-plum">
          {ACCOUNT.ar.nav.cards}
        </Link>
        <span aria-hidden>‹</span>
        {/* TODO: رابط صفحة الدعوة لما تنبني */}
        <span>{title}</span>
        <span aria-hidden>‹</span>
        <span aria-current="page" className="font-semibold text-ink">
          {s.crumb}
        </span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 max-lg:sr-only">
          <span aria-hidden className="h-20 w-14 shrink-0 rounded-[10px] border border-gold/60" style={{ background: invitation.shade.bg }} />
          <div className="flex flex-col gap-1">
            <h1 className="text-[28px] font-bold">{s.title}</h1>
            <p className="text-sm text-ink-2">{s.subtitle}</p>
          </div>
        </div>

        <div className="w-full lg:hidden">{counter}</div>

        <div className="grid w-full grid-cols-2 gap-2 lg:flex lg:w-auto lg:gap-2.5">
          <button
            type="button"
            disabled={!used}
            onClick={() => download(guests, s.linksFile(card.slug))}
            className={cn(action, 'order-last col-span-2 border-plum/30 font-bold text-plum disabled:pointer-events-none disabled:opacity-45 lg:order-first')}
          >
            <Icon d={ICONS.download} />
            <span className="lg:hidden">{s.exportAllShort}</span>
            <span className="max-lg:hidden">{s.exportAll}</span>
          </button>
          <button type="button" onClick={() => download([], s.templateFile)} className={cn(action, 'border-line-strong font-semibold lg:order-2')}>
            <Icon d={ICONS.download} className="max-lg:hidden" />
            {s.template}
          </button>
          {/* TODO(backend): POST /api/invitations/:id/guests/import يقبل .xlsx */}
          <label
            className={cn(
              action,
              'order-first border-line-strong font-semibold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-orange lg:order-last lg:border-ink lg:bg-ink lg:text-white lg:hover:bg-black',
              busy && 'pointer-events-none opacity-45',
            )}
          >
            <Icon d={ICONS.upload} className="max-lg:hidden" />
            <span className="lg:hidden">{s.uploadShort}</span>
            <span className="max-lg:hidden">{s.upload}</span>
            <input type="file" accept=".csv,text/csv" className="sr-only" disabled={busy} onChange={upload} />
          </label>
        </div>
      </div>

      <p role="status" className={cn('text-[13px] font-semibold text-success', !notice && 'sr-only')}>
        {notice}
      </p>
      {error && (
        <p role="alert" className="text-[13px] font-semibold text-error">
          {error}
        </p>
      )}

      <div className="flex items-start gap-6">
        <section className="flex min-w-0 flex-1 flex-col gap-4 rounded-3xl bg-white p-3.5 lg:p-5.5">
          <GuestForm disabled={busy} atLimit={atLimit} onAdd={add} />
          <div className="max-lg:hidden">{counter}</div>

          {nearLimit && (
            <p className="flex items-center gap-2.5 rounded-[14px] border border-orange/40 bg-warning-bg px-3.5 py-3 text-[13px]">
              <Icon d={ICONS.alert} className="size-4.5 text-warning" />
              {s.nearLimit(left)}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-tint px-4 py-3">
            <div className="flex flex-col gap-1">
              <p className="text-sm font-bold text-plum">
                {atLimit ? s.atLimitTitle(limit) : `المتبقي من الدعوات المخصصة بالأسماء: ${left}`}
              </p>
              <p className="text-[13px] text-ink-2">
                أول {settings.includedNames} اسم مجانًا، وكل {settings.extraNamesBlock} أسماء إضافية مقابل {settings.extraNamesPrice} {settings.currency}
              </p>
            </div>
            <Button size="sm" disabled={busy} onClick={() => setBuying(true)}>شراء دعوات إضافية</Button>
          </div>

          <div ref={listRef} tabIndex={-1} className="border-t border-line">
            {used ? (
              <ul aria-label={s.listLabel}>
                {guests.map((g) => (
                  <GuestRow
                    key={g.slug}
                    guest={g}
                    path={`/i/${card.slug}/${g.slug}`}
                    displayLink={`${displayBase}/${g.slug}`}
                    selected={g.slug === current?.slug}
                    onSelect={setSelected}
                    onRemove={setRemoving}
                  />
                ))}
              </ul>
            ) : (
              <p className="py-8 text-center text-sm text-ink-3">{s.empty}</p>
            )}
          </div>
          <p className="text-xs leading-relaxed text-ink-3">{s.note}</p>
        </section>

        <GuestPreview invitation={invitation} guest={current} />
      </div>

      <Sheet open={buying} onClose={() => setBuying(false)} title="شراء دعوات إضافية">
        <h2 className="text-lg font-bold">شراء دعوات إضافية بالأسماء</h2>
        <p className="text-sm text-ink-2">الرصيد لهذه الدعوة فقط. كل {settings.extraNamesBlock} أسماء مقابل {settings.extraNamesPrice} {settings.currency}.</p>
        <div className="flex items-center justify-between rounded-2xl bg-tint p-3">
          <Button variant="neutral" aria-label="تقليل الكمية" disabled={blocks <= 1} onClick={() => setBlocks(n => n - 1)}>−</Button>
          <output className="font-bold text-plum">{formatNumber(names)} دعوة</output>
          <Button variant="neutral" aria-label="زيادة الكمية" onClick={() => setBlocks(n => n + 1)}>+</Button>
        </div>
        <div aria-live="polite" className="flex flex-col gap-2 text-sm">
          <p className="flex justify-between">إجمالي الأسماء بعد الشراء <strong>{formatNumber(limit + names)}</strong></p>
          <p className="flex justify-between border-t border-line pt-3 font-bold">المبلغ المطلوب <span>{formatNumber(price)} {settings.currency}</span></p>
        </div>
        <ButtonLink prefetch={false} href={`/checkout/new?invitation=${card.id}&type=extraNames&names=${names}`}>متابعة الدفع</ButtonLink>
      </Sheet>

      <Sheet open={!!removing} onClose={() => !busy && setRemoving(null)} title={s.deleteTitle}>
        <h2 className="text-lg font-bold">{s.deleteTitle}</h2>
        <p className="text-sm leading-relaxed text-ink-2">{removing && s.deleteBody(fullName(removing))}</p>
        <Button variant="danger-solid" className="mt-2" disabled={busy} onClick={confirmRemove}>
          {s.deleteConfirm}
        </Button>
        <Button variant="neutral" disabled={busy} onClick={() => setRemoving(null)}>
          {s.cancel}
        </Button>
      </Sheet>
    </>
  );
}

/** Excel العربي أحياناً بيحفظ CSV بترميز Windows مش UTF-8 */
function decodeCsv(buffer: ArrayBuffer): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder('windows-1256').decode(buffer);
  }
}
