'use client';

import Link from 'next/link';
import { useEffect, useState, useTransition } from 'react';
import { Button, ButtonLink } from '@/components/ui';
import { checkSlug, publish } from '@/lib/actions/invitations';
import { cn } from '@/lib/cn';
import { publishIssues, withPlaceholders, type EditorStep } from '@/lib/draft';
import { formatEventTime, formatNumber, formatShortDate, formatWeekday } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { AccountType, Invitation } from '@/lib/types';
import { PreviewFrame } from './PreviewFrame';

interface Check {
  step: EditorStep;
  label: string;
  value: string;
  level: 'ok' | 'warn' | 'error';
  note?: string;
}

function checks(inv: Invitation): Check[] {
  const issues = publishIssues(inv);
  const issue = (step: EditorStep) => issues.find((i) => i.step === step)?.message;
  const english = inv.lang === 'both' && [inv.bride, inv.groom, inv.venue, inv.families, inv.closing].some((v) => v?.ar && !v.en);
  const when = inv.eventAt
    ? `${formatWeekday(inv.eventAt, inv.timeZone, 'ar')} ${formatShortDate(inv.eventAt, inv.timeZone)} · ${formatEventTime(inv.eventAt, inv.timeZone, 'ar')}`
    : 'غير محدد';
  const row = (step: EditorStep, label: string, value: string): Check => ({ step, label, value, level: issue(step) ? 'error' : 'ok', note: issue(step) });

  return [
    row('cover', 'الغلاف', inv.coverMode === 'photo' ? 'صورة' : t(inv.opening, 'ar') || 'بدون فاتحة'),
    row('names', 'الأسماء', [inv.bride.ar, inv.groom.ar].filter(Boolean).join(' & ') || 'غير مكتملة'),
    row('date', 'الموعد والمكان', [when, inv.venue.ar].filter(Boolean).join(' · ')),
    {
      step: 'text',
      label: 'اللغة',
      value: inv.lang === 'both' ? 'عربي + English' : 'عربي',
      level: english ? 'warn' : 'ok',
      note: english ? 'بعض النصوص الإنجليزية ناقصة، وستظهر بالعربية' : undefined,
    },
    { step: 'music', label: 'الموسيقى', value: inv.music?.title ?? 'بدون موسيقى', level: 'ok' },
  ];
}

export function Review({
  invitation,
  published,
  paid,
  suggestedSlug,
  settings,
  me,
}: {
  invitation: Invitation;
  published: boolean;
  paid: boolean;
  suggestedSlug: string;
  settings: Settings;
  me: { type: AccountType; credit: number } | null;
}) {
  const [slug, setSlug] = useState(published ? invitation.slug : suggestedSlug);
  const [slugState, setSlugState] = useState<'checking' | 'ok' | 'invalid' | 'taken'>('ok');
  const [mode, setMode] = useState<'pay' | 'trial'>(published ? 'pay' : 'trial');
  const [error, setError] = useState('');
  const [origin, setOrigin] = useState('');
  const [pending, start] = useTransition();
  const list = checks(invitation);
  const blocked = list.some((c) => c.level === 'error');
  const organizer = me?.type === 'organizer';
  const price = `${formatNumber(settings.invitationPrice)} ${settings.currency}`;

  useEffect(() => setOrigin(window.location.host), []);

  useEffect(() => {
    if (published) return;
    setSlugState('checking');
    let stale = false;
    const timer = setTimeout(async () => {
      const result = await checkSlug(invitation.id, slug);
      if (!stale) setSlugState(result);
    }, 350);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [slug, published, invitation.id]);

  function submit() {
    setError('');
    start(async () => {
      const result = await publish(invitation.id, slug, mode);
      if (result?.error) setError(result.error);
    });
  }

  const options = [
    {
      value: 'pay' as const,
      title: organizer ? 'نشر من رصيدكم' : 'دفع ونشر',
      price: organizer ? `الرصيد: ${me!.credit}` : price,
      desc: `رابط دائم بدون حد للمشاهدات، وحتى ${settings.includedNames} اسم ضيف، والتعديل متاح حتى يوم المناسبة.`,
    },
    ...(published ? [] : [{ value: 'trial' as const, title: 'نشر تجريبي', price: 'مجاناً', desc: `يعمل الرابط حتى ${settings.trialViews} مشاهدات، ثم يلزم الدفع.` }]),
  ];

  const published_ = published && paid;

  return (
    <main className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:py-10">
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="font-display text-[28px] font-bold md:text-[32px]">{published_ ? 'دعوتكم منشورة' : 'راجعوا دعوتكم قبل النشر'}</h1>
          <p className="text-ink-2">يمكنكم العودة إلى المحرر في أي وقت، وبياناتكم محفوظة.</p>
        </div>

        <section aria-label="فحص الدعوة" className="grid grid-cols-1 gap-6 rounded-3xl bg-white p-5 md:grid-cols-[minmax(0,1fr)_220px] md:p-6">
          <ul className="flex flex-col">
            {list.map((c) => (
              <li key={c.label} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
                <span
                  aria-label={c.level === 'ok' ? 'مكتمل' : c.level === 'warn' ? 'تنبيه' : 'يمنع النشر'}
                  className={cn('flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold', c.level === 'ok' ? 'bg-success-bg text-success' : c.level === 'warn' ? 'bg-warning-bg text-warning' : 'bg-error-bg text-error')}
                >
                  {c.level === 'ok' ? '✓' : '!'}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-xs text-ink-3">{c.label}</span>
                  <b className="truncate text-sm">{c.value}</b>
                  {c.note && <span className={cn('text-xs', c.level === 'error' ? 'text-error' : 'text-warning')}>{c.note}</span>}
                </span>
                <Link href={`/create/${invitation.id}?step=${c.step}`} aria-label={`تعديل ${c.label}`} className="text-[13px] font-bold text-plum">
                  تعديل
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex h-105 flex-col gap-2.5">
            <PreviewFrame id={invitation.id} device="phone" data={{ invitation: withPlaceholders(invitation), view: 'cover', guestLine: null }} />
            <ButtonLink href={`/preview/${invitation.id}?full=1`} target="_blank" variant="secondary" size="sm">
              معاينة كاملة
            </ButtonLink>
          </div>
        </section>

        <section className="flex flex-col gap-2.5 rounded-3xl bg-white p-5 md:p-6">
          <div className="flex flex-wrap justify-between gap-2">
            <label htmlFor="slug" className="text-sm font-bold">
              رابط دعوتكم
            </label>
            <span className="text-xs text-ink-3">يثبت بعد النشر ولا يتغير</span>
          </div>
          <div dir="ltr" className="flex overflow-hidden rounded-xl border border-line-strong focus-within:border-plum">
            <span className="flex items-center bg-surface px-3 text-sm text-ink-3">{origin}/i/</span>
            <input
              id="slug"
              value={slug}
              disabled={published}
              maxLength={40}
              placeholder="sara-mohammad"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={slugState === 'invalid' || slugState === 'taken' || undefined}
              aria-describedby="slug-msg"
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
              className="min-w-0 flex-1 bg-white px-3 py-3 font-semibold placeholder:font-normal placeholder:text-placeholder disabled:text-ink-3"
            />
          </div>
          {!published && (
            <span id="slug-msg" role="status" className={cn('text-[13px] font-semibold', slugState === 'ok' ? 'text-success' : slugState === 'checking' ? 'text-ink-3' : 'text-error')}>
              {slugState === 'ok' ? 'الرابط متاح ✓' : slugState === 'checking' ? 'جارٍ التحقق…' : slugState === 'taken' ? 'الرابط محجوز' : 'حروف إنجليزية صغيرة وأرقام وشَرطة، 3 أحرف على الأقل'}
            </span>
          )}
        </section>
      </div>

      <aside className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-card lg:sticky lg:top-6">
        {published_ ? (
          <>
            <h2 className="text-xl font-bold">التعديلات محفوظة</h2>
            <p className="text-sm text-ink-2">تظهر للضيوف فوراً على الرابط نفسه.</p>
            <ButtonLink href={`/i/${invitation.slug}/published`}>مشاركة الدعوة</ButtonLink>
            <ButtonLink href={organizer ? '/org' : '/account'} variant="neutral">
              لوحة التحكم
            </ButtonLink>
          </>
        ) : (
          <>
            <h2 className="text-xl font-bold">طريقة النشر</h2>
            <div role="radiogroup" aria-label="طريقة النشر" className="flex flex-col gap-2.5">
              {options.map((o) => (
                <button key={o.value} type="button" role="radio" aria-checked={mode === o.value} onClick={() => setMode(o.value)} className={cn('flex flex-col gap-1 rounded-2xl border-2 p-4 text-start', mode === o.value ? 'border-plum bg-tint-2' : 'border-line')}>
                  <span className="flex justify-between gap-2 font-bold">
                    {o.title}
                    <span className={o.value === 'trial' ? 'text-warning' : 'font-display text-plum'}>{o.price}</span>
                  </span>
                  <span className="text-[13px] leading-6 text-ink-2">{o.desc}</span>
                </button>
              ))}
            </div>
            <Button size="lg" onClick={submit} disabled={pending || blocked || (!published && slugState !== 'ok')}>
              {pending ? 'جارٍ النشر…' : mode === 'trial' ? 'النشر التجريبي' : organizer ? 'النشر من الرصيد' : 'المتابعة للدفع والنشر'}
            </Button>
            {blocked && <p className="text-center text-[13px] font-semibold text-error">أكملوا البيانات المعلّمة قبل النشر.</p>}
            {error && (
              <p role="alert" className="text-center text-[13px] font-semibold text-error">
                {error}
              </p>
            )}
            {!me && <p className="text-center text-[13px] text-ink-3">في الخطوة التالية تنشئون حسابكم لتُحفظ الدعوة باسمكم.</p>}
            <p className="text-center text-xs text-ink-3">لا يتوفر استرجاع بعد الدفع. جرّبوا النشر التجريبي أولاً إن لم تكونوا متأكدين.</p>
          </>
        )}
      </aside>
    </main>
  );
}
