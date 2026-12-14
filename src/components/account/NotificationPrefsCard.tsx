'use client';

import { MEMORY_ENABLED } from '@/lib/features';
import { useOptimistic, useState, useTransition } from 'react';
import { useToast } from '@/components/ui/Toast';
import { Checkbox } from '@/components/ui';
import { ACCOUNT } from '@/lib/i18n';
import { updateMe } from '@/lib/actions/account';
import type { NotificationPrefs } from '@/lib/types';
import { SectionCard } from './SectionCard';

const S = ACCOUNT.ar.settings;

/** كل تغيير بينحفظ لحاله، ما في زر حفظ */
export function NotificationPrefsCard({ initial, trialReminderAt }: { initial: NotificationPrefs; trialReminderAt: number }) {
  const notify = useToast();
  const [busy, startTransition] = useTransition();
  const [prefs, setPrefs] = useOptimistic(initial);
  const [failed, setFailed] = useState(false);

  function toggle(key: keyof NotificationPrefs, on: boolean) {
    startTransition(async () => {
      setPrefs((prefs) => ({ ...prefs, [key]: on }));
      setFailed(false);
      try {
        await updateMe({ notificationPrefs: { [key]: on } });
        notify('تم حفظ تفضيلات الإشعارات');
      } catch {
        setFailed(true);
        notify(S.saveError, true);
      }
    });
  }

  const rows: { key: keyof NotificationPrefs; label: string; short: string }[] = [
    { key: 'trialViews', label: S.notify.trialViews(trialReminderAt), short: S.notifyShort.trialViews(trialReminderAt) },
    { key: 'memoryEnding', label: S.notify.memoryEnding, short: S.notifyShort.memoryEnding },
    { key: 'newPoint', label: S.notify.newPoint, short: S.notifyShort.newPoint },
    { key: 'offers', label: S.notify.offers, short: S.notifyShort.offers },
  ];

  return (
    <SectionCard aria-labelledby="notify-title" className="border border-line">
      <h2 id="notify-title" className="text-[15px] font-semibold lg:text-lg">
        <span className="lg:hidden">{S.notifyTitleShort}</span>
        <span className="max-lg:hidden">{S.notifyTitle}</span>
      </h2>
      <div className="flex flex-col divide-y divide-line">
        {rows
          .filter((row) => MEMORY_ENABLED || row.key !== 'memoryEnding')
          .map((row) => (
            <Checkbox
              key={row.key}
              disabled={busy}
              checked={prefs[row.key]}
              onChange={(e) => toggle(row.key, e.target.checked)}
              className="flex-row-reverse justify-between gap-4 py-3 first:pt-1 last:pb-1"
              label={
                <>
                  <span className="lg:hidden">{row.short}</span>
                  <span className="max-lg:hidden">{row.label}</span>
                </>
              }
            />
          ))}
      </div>
      {failed && (
        <p role="alert" className="text-sm text-error">
          {S.saveError}
        </p>
      )}
    </SectionCard>
  );
}
