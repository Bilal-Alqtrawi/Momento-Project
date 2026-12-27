'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { TemplateArt } from '@/components/landing/TemplateArt';
import { Badge, Button, ButtonLink, Field, inputBase, Logo, ProgressBar, Segmented, Sheet } from '@/components/ui';
import { useAutoSave, identityDraft, saveLabels } from './useAutoSave';
import { uploadDraftFile } from '@/lib/actions/invitations';
import { findTemplate, READY_TEXTS, TEMPLATES, templateShades } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { publishIssues, splitZoned, withPlaceholders, zonedIso, type DraftInput, type EditorStep } from '@/lib/draft';
import { EXAMPLES, MAP_EXAMPLE } from '@/lib/placeholders';
import { completeUrl, isHttpsUrl } from '@/lib/validate';
import { t, UI } from '@/lib/i18n';
import type { Invitation, Occasion } from '@/lib/types';
import { L10nField, Range, ReadyChips, Toggle } from './fields';
import { PreviewFrame } from './PreviewFrame';
import { ProgramField } from './ProgramField';

const STEPS: { id: EditorStep; title: string }[] = [
  { id: 'cover', title: 'الغلاف' },
  { id: 'names', title: 'الأسماء' },
  { id: 'date', title: 'الموعد والمكان' },
  { id: 'text', title: 'النص' },
  { id: 'music', title: 'الموسيقى' },
];

/** بيظهر على غلاف المعاينة لحد ما يكتبوا اسم */
const SAMPLE_GUEST = 'الأستاذ أحمد وعائلته';

function toDraft(inv: Invitation): DraftInput {
  const { templateId, occasion, lang, coverMode, opening, cover, bride, groom, families, intro, closing, note, program, eventAt, venue, address, mapUrl, showCountdown, showMapButton, music } = inv;
  return { templateId, shadeId: inv.shade.id, occasion, lang, coverMode, opening, cover, bride, groom, families, intro, closing, note, program, eventAt, venue, address, mapUrl, showCountdown, showMapButton, music };
}

export function Editor({ invitation, published, dashboardHref }: { invitation: Invitation; published: boolean; dashboardHref: '/org' | '/account' | null }) {
  const backLabel = dashboardHref ? 'لوحة التحكم' : 'الرئيسية';
  const [leaving, startNavigation] = useTransition();
  const router = useRouter();
  const requested = useSearchParams().get('step') as EditorStep | null;
  const [draft, setDraft] = useState(() => toDraft(invitation));
  const initialWhen = splitZoned(invitation.eventAt, invitation.timeZone);
  const [date, setDate] = useState(initialWhen.date);
  const [time, setTime] = useState(initialWhen.time);
  const [step, setStep] = useState<EditorStep>(STEPS.some((s) => s.id === requested) ? requested! : 'cover');
  const [view, setView] = useState<'cover' | 'inside'>('cover');
  const [device, setDevice] = useState<'phone' | 'desktop'>('phone');
  const [asGuest, setAsGuest] = useState(true);
  const [guestName, setGuestName] = useState('');
  const [mobilePane, setMobilePane] = useState<'form' | 'preview'>('form');
  const { saved, flush } = useAutoSave(invitation.id, invitation.revision ?? 0, draft, identityDraft);
  const [switching, setSwitching] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [mapTouched, setMapTouched] = useState(true);
  const [customOpening, setCustomOpening] = useState(() => Boolean(invitation.opening) && !READY_TEXTS.opening.some((o) => o.ar === invitation.opening?.ar));
  const set = <K extends keyof DraftInput>(key: K, value: DraftInput[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
  };

  const shades = templateShades(draft.templateId);
  const shade = shades.find((s) => s.id === draft.shadeId) ?? shades[0];
  const bilingual = draft.lang === 'both';
  const template = findTemplate(draft.templateId);

  const preview = useMemo(
    () => ({
      invitation: withPlaceholders({ ...invitation, ...draft, shade, status: 'draft' as const }),
      view,
      guestLine: asGuest ? guestName.trim() || SAMPLE_GUEST : null,
    }),
    [invitation, draft, shade, view, asGuest, guestName],
  );

  const issues = publishIssues(draft);
  const past = Boolean(draft.eventAt) && Date.parse(draft.eventAt) <= Date.now();
  const complete = (id: EditorStep) => !issues.some((i) => i.step === id);
  const done = STEPS.filter((s) => complete(s.id)).length;

  function setWhen(nextDate: string, nextTime: string) {
    setDate(nextDate);
    setTime(nextTime);
    set('eventAt', zonedIso(nextDate, nextTime, invitation.timeZone));
  }

  function switchTemplate(slug: string) {
    const next = findTemplate(slug);
    setDraft((d) => ({
      ...d,
      templateId: slug,
      shadeId: templateShades(slug)[0].id,
      occasion: next.occasions.includes(d.occasion) ? d.occasion : next.occasions[0],
    }));
    setSwitching(false);
  }

  async function upload(kind: 'image' | 'audio', file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const result = await uploadDraftFile(invitation.id, kind, file);
      if ('error' in result) setUploadError(result.error);
      else if (kind === 'image') set('cover', { src: result.src, focusX: 50, focusY: 50, zoom: 100, overlay: 35 });
      else set('music', { src: result.src, title: file.name.replace(/\.\w+$/, '') });
    } catch {
      setUploadError('تعذّر رفع الملف، يرجى المحاولة مجدداً');
    } finally {
      setUploading(false);
    }
  }

  function navigateAfterSave(href: string) {
    startNavigation(async () => {
      if (await flush()) router.push(href);
    });
  }

  function goReview() {
    navigateAfterSave(`/create/${invitation.id}/review`);
  }

  const couple = draft.bride.ar && draft.groom.ar ? `${draft.bride.ar} و${draft.groom.ar}` : 'جديدة';

  function panel(id: EditorStep) {
    switch (id) {
      case 'cover':
        return (
          <>
            <Segmented
              label="نوع الغلاف"
              value={draft.coverMode}
              onChange={(v) => set('coverMode', v)}
              options={[
                { value: 'opening', label: 'فاتحة بدون صورة' },
                { value: 'photo', label: 'صورة' },
              ]}
            />
            {draft.coverMode === 'opening' ? (
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-xs font-semibold text-ink-2">الفاتحة التي تظهر على الغلاف</legend>
                {[...READY_TEXTS.opening, null].map((o) => {
                  const checked = o ? !customOpening && draft.opening?.ar === o.ar : customOpening;
                  return (
                    <label key={o?.ar ?? 'custom'} className={cn('flex cursor-pointer items-start gap-2.5 rounded-xl border bg-white px-3.5 py-3 text-sm leading-7', checked ? 'border-plum' : 'border-line-strong')}>
                      <input
                        type="radio"
                        name="opening"
                        checked={checked}
                        onChange={() => {
                          setCustomOpening(!o);
                          set('opening', o ?? { ar: '' });
                        }}
                        className="mt-1.5 accent-plum"
                      />
                      {o ? o.ar : 'نص خاص بكم'}
                    </label>
                  );
                })}
                {customOpening && <L10nField label="نصكم" placeholder={EXAMPLES.opening} value={draft.opening} onChange={(v) => set('opening', v)} bilingual={bilingual} multiline maxLength={200} />}
              </fieldset>
            ) : (
              <div className="flex flex-col gap-3">
                <label className="cursor-pointer rounded-xl border border-dashed border-plum/40 bg-white p-4 text-center text-sm font-semibold text-plum focus-within:outline-2 focus-within:outline-orange">
                  {uploading ? 'جارٍ الرفع…' : draft.cover ? 'تغيير الصورة' : 'رفع صورة الغلاف'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => upload('image', e.target.files?.[0])} />
                </label>
                {draft.cover && (
                  <>
                    <button
                      type="button"
                      aria-label="اختيار نقطة التركيز في الصورة"
                      className="relative self-center overflow-hidden rounded-xl"
                      onClick={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        // ضغطة الكيبورد ما إلها إحداثيات
                        if (!e.clientX && !e.clientY) return;
                        set('cover', { ...draft.cover!, focusX: Math.round(((e.clientX - r.left) / r.width) * 100), focusY: Math.round(((e.clientY - r.top) / r.height) * 100) });
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={draft.cover.src} alt="" className="block max-h-52" />
                      <span aria-hidden className="absolute size-6 -translate-1/2 rounded-full border-2 border-white shadow-on-plum-sm" style={{ left: `${draft.cover.focusX}%`, top: `${draft.cover.focusY}%` }} />
                    </button>
                    <span className="text-center text-xs text-ink-3">اضغطوا على الصورة لتحديد نقطة التركيز</span>
                    <Range label="التكبير" min={100} max={200} value={draft.cover.zoom} onChange={(zoom) => set('cover', { ...draft.cover!, zoom })} />
                    <Range label="التعتيم" min={0} max={85} value={draft.cover.overlay} onChange={(overlay) => set('cover', { ...draft.cover!, overlay })} />
                  </>
                )}
              </div>
            )}
          </>
        );
      case 'names':
        return (
          <>
            <Segmented
              label="نوع المناسبة"
              value={draft.occasion}
              onChange={(v: Occasion) => set('occasion', v)}
              options={(['wedding', 'engagement', 'katb'] as const).map((value) => ({ value, label: UI.ar.occasion[value].replace('دعوة ', '') }))}
            />
            <L10nField label="اسم العروس" placeholder={EXAMPLES.bride} value={draft.bride} onChange={(v) => set('bride', v)} bilingual={bilingual} maxLength={40} />
            <L10nField label="اسم العريس" placeholder={EXAMPLES.groom} value={draft.groom} onChange={(v) => set('groom', v)} bilingual={bilingual} maxLength={40} />
            <L10nField label="سطر العائلات" placeholder={EXAMPLES.families} hint="يظهر مع اسمي العروسين في الدعوة" value={draft.families} onChange={(v) => set('families', v)} bilingual={bilingual} optional />
          </>
        );
      case 'date':
        return (
          <>
            <div className="grid grid-cols-2 gap-2">
              <Field label="التاريخ" type="date" value={date} onChange={(e) => setWhen(e.target.value, time)} error={past && 'يرجى اختيار تاريخ قادم'} />
              <Field label="الوقت" type="time" value={time} onChange={(e) => setWhen(date, e.target.value)} />
            </div>
            <L10nField label="القاعة" placeholder={EXAMPLES.venue} value={draft.venue} onChange={(v) => set('venue', v)} bilingual={bilingual} maxLength={60} />
            <L10nField label="العنوان" placeholder={EXAMPLES.address} value={draft.address} onChange={(v) => set('address', v)} bilingual={bilingual} optional />
            <Field
              label="رابط Google Maps"
              optional
              type="url"
              dir="ltr"
              autoComplete="off"
              value={draft.mapUrl ?? ''}
              onChange={(e) => {
                set('mapUrl', e.target.value);
                setMapTouched(false);
              }}
              onBlur={() => {
                if (draft.mapUrl) set('mapUrl', completeUrl(draft.mapUrl));
                setMapTouched(true);
              }}
              placeholder={MAP_EXAMPLE}
              hint="من تطبيق الخرائط: مشاركة ← نسخ الرابط"
              error={mapTouched && draft.mapUrl && !isHttpsUrl(draft.mapUrl) && 'الرابط غير صحيح، يرجى نسخه من Google Maps'}
            />
            <Toggle label="إظهار العد التنازلي" checked={draft.showCountdown} onChange={(v) => set('showCountdown', v)} />
            <Toggle label="إظهار زر الموقع" checked={draft.showMapButton} onChange={(v) => set('showMapButton', v)} />
            <ProgramField items={draft.program ?? []} startTime={time} bilingual={bilingual} onChange={(v) => set('program', v)} />
          </>
        );
      case 'text':
        return (
          <>
            {(
              [
                ['intro', 'الافتتاحية'],
                ['closing', 'الختام'],
                ['note', 'ملاحظة للضيوف'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="flex flex-col gap-2">
                <L10nField label={label} optional placeholder={EXAMPLES[key]} value={draft[key]} onChange={(v) => set(key, v)} bilingual={bilingual} multiline maxLength={200} />
                <ReadyChips options={READY_TEXTS[key]} onPick={(v) => set(key, v)} />
              </div>
            ))}
          </>
        );
      case 'music':
        return (
          <>
            {draft.music ? (
              <div className="flex flex-col gap-2 rounded-xl border border-line-strong bg-white p-3">
                <b className="truncate text-sm">{draft.music.title}</b>
                <audio controls src={draft.music.src} className="w-full" />
                <Button variant="neutral" size="sm" onClick={() => set('music', null)}>
                  دعوة بدون موسيقى
                </Button>
              </div>
            ) : (
              <span className="text-sm text-ink-2">الدعوة حالياً بدون موسيقى.</span>
            )}
            <label className="cursor-pointer rounded-xl border border-dashed border-plum/40 bg-white p-4 text-center text-sm font-semibold text-plum focus-within:outline-2 focus-within:outline-orange">
              {uploading ? 'جارٍ الرفع…' : 'رفع ملف MP3 أو M4A (حتى 10 ميغابايت)'}
              <input type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a" className="sr-only" onChange={(e) => upload('audio', e.target.files?.[0])} />
            </label>
            {/* TODO(backend): مكتبة الموسيقى من GET /api/tracks */}
          </>
        );
    }
  }

  return (
    <div inert={leaving} className="flex h-dvh flex-col bg-white">
      <header className="flex items-center gap-2 border-b border-line px-2 py-3 sm:gap-3 sm:px-4">
        <button
          type="button"
          aria-label={backLabel}
          title={backLabel}
          disabled={uploading}
          onClick={() => navigateAfterSave(dashboardHref ?? '/')}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-tint px-3 text-sm font-semibold text-plum hover:bg-rose disabled:opacity-50 sm:px-4"
        >
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12h16m-7-7 7 7-7 7" />
          </svg>
          <span className="max-sm:hidden">{backLabel}</span>
        </button>
        <Link href="/" className="shrink-0 rounded-lg max-sm:hidden">
          <Logo height={36} />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-center gap-2">
            <b className="truncate text-sm">دعوة {couple}</b>
            <Badge tone={published ? 'success' : 'warning'}>{published ? 'منشورة' : 'مسودة'}</Badge>
          </span>
          <span role="status" className="text-xs text-ink-3">
            {saved === 'error' ? (
              <button type="button" onClick={flush} className="font-semibold text-error underline underline-offset-4">
                {saveLabels.error}
              </button>
            ) : saved !== 'saved' ? saveLabels[saved] : published ? 'تظهر التعديلات للضيوف فوراً' : dashboardHref ? 'محفوظة في حسابكم' : 'محفوظة على هذا الجهاز'}
          </span>
        </div>
        <div className="flex w-48 flex-col gap-1 max-lg:hidden">
          <span className="text-xs font-semibold text-ink-2">{done} من 5 جاهزة</span>
          <ProgressBar value={done} max={5} label="اكتمال الدعوة" tone="orange" />
        </div>
        <ButtonLink href={`/preview/${invitation.id}?full=1`} target="_blank" variant="neutral" size="sm" onClick={flush} className="max-md:hidden">
          معاينة كاملة
        </ButtonLink>
        <Button size="sm" disabled={uploading} onClick={goReview}>
          {published ? 'المراجعة' : 'مراجعة ونشر'}
        </Button>
      </header>

      <div className="border-b border-line p-2 lg:hidden">
        <Segmented
          label="العرض"
          value={mobilePane}
          onChange={setMobilePane}
          options={[
            { value: 'form', label: 'التعبئة' },
            { value: 'preview', label: 'المعاينة' },
          ]}
        />
      </div>

      <div className="flex min-h-0 flex-1">
        <div className={cn('flex w-full flex-col gap-5 overflow-y-auto p-4 lg:w-120 lg:shrink-0 lg:border-e lg:border-line lg:p-6', mobilePane === 'preview' && 'max-lg:hidden')}>
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-xl font-bold">بيانات دعوتكم</h1>
            <p className="text-sm text-ink-3">كل ما تكتبونه يظهر في الدعوة فوراً.</p>
          </div>

          <div className="flex flex-col gap-4 rounded-3xl border border-line p-4 shadow-card-sm">
            <div className="flex items-center gap-3">
              <span className="w-13 overflow-hidden rounded-lg">
                <TemplateArt art={template.art} shade={shade} />
              </span>
              <span className="flex flex-1 flex-col">
                <span className="text-xs text-ink-3">القالب</span>
                <b>{t(template.name, 'ar')}</b>
              </span>
              <Button variant="neutral" size="sm" onClick={() => setSwitching(true)}>
                تبديل القالب
              </Button>
            </div>
            <div className="flex flex-wrap items-start justify-between gap-3 border-t border-line pt-3">
              <div role="radiogroup" aria-label="الألوان" className="grid w-full grid-cols-4 gap-x-2 gap-y-3">
                {shades.map((s) => (
                  <button key={s.id} type="button" role="radio" aria-checked={s.id === shade.id} onClick={() => set('shadeId', s.id)} className="flex flex-col items-center gap-1 text-[11px] text-ink-3 aria-checked:font-bold aria-checked:text-plum">
                    <span className={cn('flex size-9 items-center justify-center rounded-full border', s.id === shade.id ? 'border-plum ring-2 ring-plum ring-offset-2' : 'border-line-strong')} style={{ background: s.bg }}>
                      <span className="size-2.5 rounded-full" style={{ background: s.accent }} />
                    </span>
                    {s.name}
                  </button>
                ))}
              </div>
              <Segmented
                label="لغة الدعوة"
                value={draft.lang}
                onChange={(v) => set('lang', v)}
                options={[
                  { value: 'ar', label: 'عربي' },
                  { value: 'both', label: 'عربي + English' },
                ]}
              />
            </div>
          </div>

          <ol className="flex flex-col gap-2.5">
            {STEPS.map((s, i) => {
              const active = s.id === step;
              const ok = complete(s.id);
              const next = STEPS[i + 1];
              return (
                <li key={s.id} className={cn('rounded-2xl border', active ? 'border-plum/20 bg-tint-2' : 'border-line')}>
                  <button
                    type="button"
                    aria-expanded={active}
                    onClick={() => {
                      setStep(s.id);
                      setView(s.id === 'cover' || s.id === 'names' ? 'cover' : 'inside');
                    }}
                    className="flex w-full items-center gap-3 p-3.5 text-start"
                  >
                    <span aria-hidden className={cn('flex size-8 items-center justify-center rounded-full text-sm font-bold', active ? 'bg-shine text-white' : ok ? 'bg-tint text-plum' : 'bg-surface text-ink-3')}>
                      {!active && ok ? '✓' : i + 1}
                    </span>
                    <span className="flex-1 font-display font-semibold">{s.title}</span>
                    {!ok && <span className="text-xs font-semibold text-warning">ناقص</span>}
                  </button>
                  {active && (
                    <div className="flex flex-col gap-3.5 px-3.5 pb-4">
                      {panel(s.id)}
                      {uploadError && (s.id === 'cover' || s.id === 'music') && (
                        <span role="alert" className="text-sm font-semibold text-error">
                          {uploadError}
                        </span>
                      )}
                      <Button
                        variant="secondary"
                        size="sm"
                        className="self-start"
                        disabled={!next && uploading}
                        onClick={() => {
                          if (!next) return goReview();
                          setStep(next.id);
                          setView(next.id === 'names' ? 'cover' : 'inside');
                        }}
                      >
                        {next ? `التالي: ${next.title}` : 'الانتقال للمراجعة'}
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <div className={cn('flex min-w-0 flex-1 flex-col items-center gap-3 bg-surface p-3 lg:p-5', mobilePane === 'form' && 'max-lg:hidden')}>
          <div className="flex flex-wrap justify-center gap-2">
            <Segmented
              label="ما يُعرض"
              value={view}
              onChange={setView}
              options={[
                { value: 'cover', label: 'الغلاف' },
                { value: 'inside', label: 'الدعوة من الداخل' },
              ]}
            />
            <Segmented
              label="الجهاز"
              value={device}
              onChange={setDevice}
              className="max-lg:hidden"
              options={[
                { value: 'phone', label: 'جوال' },
                { value: 'desktop', label: 'كمبيوتر' },
              ]}
            />
          </div>
          <PreviewFrame id={invitation.id} data={preview} device={device} />
          {view === 'cover' && (
            <div className="flex w-full flex-col items-center gap-1.5">
              <div className="flex w-full flex-wrap items-center justify-center gap-2">
                <Segmented
                  label="اسم الضيف على الغلاف"
                  value={asGuest ? 'guest' : 'public'}
                  onChange={(v) => setAsGuest(v === 'guest')}
                  options={[
                    { value: 'guest', label: 'باسم ضيف' },
                    { value: 'public', label: 'الرابط العام' },
                  ]}
                />
                {asGuest && (
                  <input
                    aria-label="اسم الضيف للمعاينة"
                    aria-describedby="guest-preview-hint"
                    value={guestName}
                    maxLength={60}
                    autoComplete="off"
                    placeholder={`مثلاً: ${SAMPLE_GUEST}`}
                    onChange={(e) => setGuestName(e.target.value)}
                    className={cn(inputBase, 'max-w-60 border-line-strong py-2.5')}
                  />
                )}
              </div>
              {asGuest && (
                <span id="guest-preview-hint" className="text-center text-xs text-ink-3">
                  اسم للمعاينة فقط. تُضاف أسماء ضيوفكم وروابطهم من صفحة «أسماء الضيوف» في لوحة التحكم.
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <Sheet open={switching} onClose={() => setSwitching(false)} title="تبديل القالب">
        <h2 className="text-lg font-semibold">تبديل القالب</h2>
        <p className="text-sm text-ink-2">تنتقل بياناتكم معكم عند التبديل.</p>
        <div className="grid grid-cols-3 gap-3">
          {TEMPLATES.map((tpl) => (
            <button key={tpl.slug} type="button" aria-pressed={tpl.slug === draft.templateId} onClick={() => switchTemplate(tpl.slug)} className="flex flex-col gap-1.5 rounded-xl border-2 border-transparent p-1 text-xs font-semibold aria-pressed:border-plum">
              <span className="overflow-hidden rounded-lg">
                <TemplateArt art={tpl.art} />
              </span>
              {t(tpl.name, 'ar')}
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}
