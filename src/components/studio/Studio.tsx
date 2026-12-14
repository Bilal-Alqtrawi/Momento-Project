'use client';
import { useEffect } from 'react';
import { EditorProvider, useEditor, useActions } from './store';
import { EditorHeader } from './EditorHeader';
import { ToolPanel } from './ToolPanel';
import { Canvas } from './Canvas';
import { Layers } from './Layers';
import type { Invitation } from '@/lib/types';
import { InvitationExperience } from '@/components/invitation/InvitationExperience';
import styles from './studio.module.css';
const tools = ['القوالب', 'التفاصيل', 'الموقع', 'الصور', 'الألوان', 'الخطوط', 'العناصر', 'الموسيقى', 'الإعدادات'];
const icons = [
  'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  'M4 6h16M4 12h12M4 18h8',
  'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  'M3 4h18v16H3zM3 16l5-6 5 5 3-3 5 5M16 8h1',
  'M12 3a9 9 0 1 0 0 18c5 0-4-7 4-7s6-11-4-11ZM7 10h1m3-3h1m3 2h1',
  'M4 21L12 3l8 18M7 15h10',
  'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',
  'M9 17V5l12-2v12M9 17a3 3 0 1 0-6 0 3 3 0 1 0 6 0M21 15a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  'M12 3v18M3 12h18M5 5l14 14M5 19L19 5M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0',
];
const tourSteps = [
  ['هون التفاصيل', 'اكتبوا الأسماء والتاريخ والمكان وشوفوا النتيجة مباشرة.'],
  ['الألوان والخطوط', 'اختاروا أداة من الشريط لتغيير شكل البطاقة وإضافة الصور والموسيقى.'],
  ['حرّكوا العناصر', 'اسحبوا العنصر على البطاقة. خطوط المحاذاة بتظهر تلقائيًا، ومن الطبقات بتقدروا تقفلوا مكانه.'],
];
export function Studio({ initial, credit }: { initial: Invitation; credit: number }) {
  return (
    <EditorProvider key={initial.id} initial={initial}>
      <Shell credit={credit} />
    </EditorProvider>
  );
}
function Preview() {
  const inv = useEditor((s) => s.inv),
    guestLine = useEditor((s) => (s.named ? s.guest : null));
  const { setPreview } = useActions();

  return (
    <>
      <button
        className="fixed bottom-5 start-5 z-50 rounded-full bg-white px-6 py-3 font-bold text-plum shadow-xl"
        onClick={() => setPreview(false)}
      >
        × العودة للمحرّر
      </button>
      <InvitationExperience inv={inv} guestLine={guestLine} preview />
    </>
  );
}
function Shell({ credit }: { credit: number }) {
  const busy = useEditor((s) => s.busy),
    error = useEditor((s) => s.error),
    preview = useEditor((s) => s.preview),
    tour = useEditor((s) => s.tour),
    tool = useEditor((s) => s.tool);
  const { openDrawer, setTool, setTour, setError } = useActions();
  const blank = useEditor((s) => s.inv.design!.blank);
  useEffect(() => {
    if (!blank && !localStorage.getItem('momento.studio.tour')) setTour(0);
  }, []);
  useEffect(() => {
    const compact = window.matchMedia('(max-width: 900px)');
    const close = () => openDrawer('');
    compact.addEventListener('change', close);
    return () => compact.removeEventListener('change', close);
  }, [openDrawer]);
  function finishTour() {
    localStorage.setItem('momento.studio.tour', 'done');
    setTour(-1);
  }

  return (
    <>
      {preview && (
        <div className="fixed inset-0 z-50 overflow-auto bg-white">
          <Preview />
        </div>
      )}
      <div className={styles.root} dir="rtl" inert={busy || preview} hidden={preview}>
        {busy && (
          <div role="status" className="fixed inset-0 z-50 grid place-items-center bg-white/60 font-bold text-plum">
            جارٍ حفظ التغييرات…
          </div>
        )}
        <EditorHeader credit={credit} />
        <nav>
          {tools.map((name, i) => (
            <button
              key={name}
              aria-pressed={i === tool}
              onClick={() => {
                setTool(i);
                if (window.matchMedia('(max-width: 900px)').matches) openDrawer('panel');
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.7"
                fill="none"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                <path d={icons[i]} />
              </svg>
              {name}
            </button>
          ))}
          <button className={styles.mobile} onClick={() => openDrawer('layers')}>
            <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true">
              <path d="M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5" />
            </svg>
            الطبقات
          </button>
        </nav>
        <button className={styles.backdrop} aria-label="إغلاق اللوحة" onClick={() => openDrawer('')} />
        <ToolPanel title={tools[tool]} />
        <Canvas />
        <Layers />
        {error && (
          <button role="alert" className="fixed bottom-6 left-1/2 z-50 bg-white text-red-800 shadow-xl" onClick={() => setError('')}>
            {error} ×
          </button>
        )}
        {tour >= 0 && (
          <div className={styles.tour} data-step={tour}>
            <section role="dialog" aria-label="جولة المحرر">
              <small>خطوة {tour + 1} من 3</small>
              <h2 className="my-2 text-lg font-bold">{tourSteps[tour][0]}</h2>
              <p>{tourSteps[tour][1]}</p>
              <div className="mt-4 flex justify-between">
                <button onClick={finishTour}>تخطّي</button>
                <button className={styles.primary} onClick={() => (tour === 2 ? finishTour() : setTour(tour + 1))}>
                  {tour === 2 ? 'ابدأ' : 'التالي'}
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </>
  );
}
