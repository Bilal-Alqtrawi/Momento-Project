import { useActions, useEditor, selected } from './store';
import styles from './studio.module.css';
import { Artboard, stageBackground } from './Artboard';
import { toggle } from './controls';
import { Toolbar } from './Toolbar';
import { useDrag } from './useDrag';
export function Canvas() {
  const inv = useEditor((s) => s.inv),
    face = useEditor((s) => s.face),
    desktop = useEditor((s) => s.desktop),
    lang = useEditor((s) => s.lang),
    sel = useEditor(selected);
  const { setDesktop, setFace } = useActions(),
    move = useDrag();
  return (
    <main>
      <section className={styles.row}>
        <div>
          {toggle('الغلاف', face === 'cover', () => setFace('cover'))}
          {toggle('الدعوة من جوّا', face === 'inside', () => setFace('inside'))}
        </div>
        <div>
          {toggle('جوال', !desktop, () => setDesktop(false))}
          {toggle('كمبيوتر', desktop, () => setDesktop(true))}
        </div>
      </section>
      <Toolbar />
      <div className={styles.stage}>
        <div style={desktop ? { background: stageBackground(inv) } : undefined} className={desktop ? styles.desktop : styles.phone}>
          <div>
            <Artboard
              inv={inv}
              face={face}
              lang={lang}
              guest={null}
              drag={desktop ? undefined : move}
              selected={desktop ? undefined : sel?.id}
            />
          </div>
        </div>
      </div>
      {face === 'cover' && <p className="text-center">الرابط العام: هكذا يظهر الغلاف لجميع الضيوف. تُضاف الأسماء من صفحة «أسماء الضيوف».</p>}
      <p>{desktop ? 'عرض الكمبيوتر · حرّكوا العناصر في وضع الجوال' : 'اسحبوا العناصر للمحاذاة · جوال 360 × 680'}</p>
    </main>
  );
}
