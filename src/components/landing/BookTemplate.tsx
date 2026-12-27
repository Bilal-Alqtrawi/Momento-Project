'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button, Field } from '@/components/ui';
import { EXAMPLES } from '@/lib/placeholders';
import { createDraft } from '@/lib/actions/invitations';
import { templateShades } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { Settings } from '@/lib/mock';
import type { Lang, TemplateSummary } from '@/lib/types';
import { CloseIcon } from './icons';
import { DemoFrame } from './DemoFrame';

/**
 * نافذة معاينة القالب والحجز: الدعوة بتنفتح وبتتجرّب بمكانها (DemoFrame) وبتتلوّن بالدرجة المختارة، والزر بينشئ مسودة وبيفتح المحرر.
 * على الكمبيوتر عمودين بدون تمرير، وعلى الجوال الزر ثابت تحت.
 */
export function BookTemplate({ lang, tpl, settings, onClose, closeLabel }: { lang: Lang; tpl: TemplateSummary; settings: Settings; onClose: () => void; closeLabel: string }) {
  const shades = templateShades(tpl.slug);
  const [names, setNames] = useState({ bride: '', groom: '' });
  const [shadeId, setShadeId] = useState(shades[0].id);
  const shade = shades.find((s) => s.id === shadeId) ?? shades[0];
  const ar = lang === 'ar';
  const price = `${formatNumber(settings.invitationPrice)} ${settings.currency}`;
  const perks = ar
    ? [`اسم كل ضيف على الغلاف، حتى ${settings.includedNames} اسم`, 'عد تنازلي وموقع القاعة والإضافة إلى التقويم', `تجربة مجانية حتى ${settings.trialViews} مشاهدات`]
    : [`Each guest's name on the cover, up to ${settings.includedNames}`, 'Countdown, venue map and add to calendar', `Free trial up to ${settings.trialViews} views`];

  return (
    <form action={createDraft.bind(null, tpl.slug)} className="-mx-5 -mt-2 -mb-7 grid md:m-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <input type="hidden" name="shade" value={shade.id} />

      <div className="flex items-center justify-center bg-tint-2 px-10 pt-4 pb-3 md:rounded-s-[26px] md:px-8 md:pt-7 md:pb-3">
        <div className="w-full max-w-64 md:max-w-72">
          <DemoFrame
            slug={tpl.slug}
            shadeId={shade.id}
            names={names}
            background={shade.bg}
            title={ar ? `تجربة قالب ${t(tpl.name, lang)}` : `Try the ${t(tpl.name, lang)} template`}
            replayLabel={ar ? 'إعادة العرض من الغلاف' : 'Replay from the cover'}
            onEscape={onClose}
          />
        </div>
      </div>

      <div className="flex flex-col gap-5 px-5 pt-5 md:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 data-autofocus tabIndex={-1} className="font-display text-2xl font-bold outline-none">{t(tpl.name, lang)}</h3>
            <p className="text-sm text-ink-3">{t(tpl.tagline, lang)}</p>
          </div>
          <button type="button" aria-label={closeLabel} onClick={onClose} className="-me-2 -mt-1 grid size-10 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-surface hover:text-plum">
            <CloseIcon className="size-5" />
          </button>
        </div>

        {tpl.art === 'emblem' && (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold">{ar ? 'اكتبوا اسميكم لرؤية ختمكم' : 'Type your names to see your seal'}</p>
            <div className="grid grid-cols-2 gap-2">
              {(['bride', 'groom'] as const).map((key) => (
                <Field
                  key={key}
                  label={key === 'bride' ? (ar ? 'اسم العروس' : 'Bride') : ar ? 'اسم العريس' : 'Groom'}
                  name={key}
                  value={names[key]}
                  maxLength={24}
                  autoComplete="off"
                  placeholder={EXAMPLES[key][lang]}
                  onChange={(e) => setNames((n) => ({ ...n, [key]: e.target.value }))}
                />
              ))}
            </div>
            <p className="text-xs leading-relaxed text-ink-3">
              {ar ? 'دوائره من اسم العروس، وخطوطه من اسم العريس، وعدد حبّاته يوم مناسبتكم.' : 'Circles from her name, lines from his, and as many beads as the day of the month you marry.'}
            </p>
          </div>
        )}

        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2.5 text-sm font-semibold">
            {ar ? 'الألوان' : 'Colours'}: <span className="font-normal text-ink-2">{shade.name}</span>
          </legend>
          <div className="grid w-fit grid-cols-4 gap-3 lg:grid-cols-8 lg:gap-2">
            {shades.map((s) => (
              <label
                key={s.id}
                title={s.name}
                className={cn(
                  'flex size-11 cursor-pointer lg:size-9 items-center justify-center rounded-full border transition-[box-shadow,transform] duration-200 hover:scale-105 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-orange',
                  shade.id === s.id ? 'border-plum ring-2 ring-plum ring-offset-2' : 'border-line-strong',
                )}
                style={{ background: s.bg }}
              >
                <input type="radio" name="shade-choice" value={s.id} checked={shade.id === s.id} onChange={() => setShadeId(s.id)} aria-label={s.name} className="sr-only" />
                <span aria-hidden className="size-3 rounded-full" style={{ background: s.accent }} />
              </label>
            ))}
          </div>
        </fieldset>

        <ul className="flex flex-col gap-2 text-sm text-ink-2">
          {perks.map((p) => (
            <li key={p} className="flex gap-2">
              <span aria-hidden className="font-bold text-success">
                ✓
              </span>
              {p}
            </li>
          ))}
        </ul>

        <div className="sticky bottom-0 -mx-5 mt-auto flex items-center justify-between gap-3 border-t border-line bg-white px-5 py-4 md:static md:mx-0 md:border-0 md:p-0">
          <span className="flex flex-col">
            <b className="font-display text-2xl text-plum">{price}</b>
            <span className="text-xs text-ink-3">{ar ? 'للدعوة، تُدفع عند النشر' : 'per invitation, paid on publish'}</span>
          </span>
          <Submit ar={ar} />
        </div>
      </div>
    </form>
  );
}

function Submit({ ar }: { ar: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending} className="max-sm:px-5">
      {pending ? (ar ? 'جارٍ التجهيز…' : 'Preparing…') : ar ? 'تصميم دعوتكم بهذا القالب' : 'Use this template'}
    </Button>
  );
}
