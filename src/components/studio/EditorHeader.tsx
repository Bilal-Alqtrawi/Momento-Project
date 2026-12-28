import { useActions, useEditor } from './store';
import styles from './studio.module.css';
import { findTemplate } from '@/lib/catalog';
import { useAutoSave, saveLabels } from '../create/useAutoSave';
import type { Invitation } from '@/lib/types';
import { useShortcuts } from './useShortcuts';
function serialize(inv: Invitation) {
  return { ...inv, shadeId: inv.shade.id };
}
export function EditorHeader({ credit }: { credit: number }) {
  const inv = useEditor((s) => s.inv),
    canUndo = useEditor((s) => s.canUndo),
    canRedo = useEditor((s) => s.canRedo);
  const { id, templateId: template, status: statusOfCard } = inv,
    blank = inv.design!.blank,
    bride = inv.bride.ar,
    groom = inv.groom.ar;
  const { setBusy, setTour, setTool, setPreview, history } = useActions();
  const { saved, flush } = useAutoSave(id, inv.revision ?? 0, inv, serialize);
  const status = saveLabels[saved];
  useShortcuts(flush);
  async function leave(path: string) {
    setBusy(true);
    if (await flush()) window.location.assign(path);
    else setBusy(false);
  }
  return (
    <header>
      <button className="flex shrink-0 items-center gap-1.5 border border-line" aria-label="العودة إلى لوحة التحكم" title="العودة إلى لوحة التحكم" onClick={() => leave('/org')}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 6l6 6-6 6" />
        </svg>
        <span className="max-[900px]:hidden">لوحة التحكم</span>
      </button>
      <button onClick={() => leave('/org')} title="دعوات زبائني">
        <img className="h-10 w-16 object-contain" alt="Momento" src="/brand/logo-plum.svg" />
      </button>
      <section>
        <b>
          {bride || 'دعوة جديدة'} {groom && ' & ' + groom}
        </b>{' '}
        · {statusOfCard === 'draft' ? 'مسودة' : 'منشورة'}
        <p>المحرر المتقدم · {blank ? 'من الصفر' : findTemplate(template).name.ar}</p>
      </section>
      <span className="flex-1" />
      <button
        title="جولة تعريفية"
        onClick={() => {
          setTool(1);
          setTour(0);
        }}
      >
        ؟
      </button>
      <button title="تراجع" disabled={!canUndo} onClick={() => history()}>
        ↶
      </button>
      <button title="إعادة" disabled={!canRedo} onClick={() => history(true)}>
        ↷
      </button>
      <button aria-live="polite" onClick={flush}>
        {status}
      </button>
      <b className="rounded-full bg-orange-50 px-3 py-1 text-amber-800">رصيدك {credit}</b>
      <span className="flex-1" />
      <button className="border border-line" onClick={() => setPreview(true)}>
        ◉ معاينة
      </button>
      <button className={styles.primary} onClick={() => leave('/create/' + id + '/review')}>
        {statusOfCard === 'live' ? 'مراجعة ومشاركة' : 'مراجعة ونشر'}
      </button>
    </header>
  );
}
