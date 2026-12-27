import { useActions, useEditor, selected } from './store';
import { DrawerHeader } from './DrawerHeader';
import styles from './studio.module.css';
import { field, fields, Lock, slider, clamp, type Field } from './controls';
import { labels, type Layer } from '@/lib/studio';
import { t } from '@/lib/i18n';
export function Layers() {
  const d = useEditor((s) => s.inv.design!),
    face = useEditor((s) => s.face),
    lang = useEditor((s) => s.lang),
    drawer = useEditor((s) => s.drawer),
    sel = useEditor(selected);
  const rows = d.layers.filter((l) => l.face === face);
  const { design, update, select } = useActions();
  function style(p: Partial<Layer>) {
    if (sel && !sel.locked) update(sel, p);
  }
  const fieldKey = fields.find((k) => k === sel?.kind);
  const locked = !sel || sel.locked;
  function reorder(delta: number) {
    if (!sel) return;
    const layers = [...d.layers],
      i = layers.indexOf(sel),
      other = rows[rows.indexOf(sel) + delta];
    if (!other) return;
    const j = layers.indexOf(other);
    [layers[i], layers[j]] = [layers[j], layers[i]];
    design({ layers });
  }
  return (
    <aside data-open={drawer === 'layers'} className={styles.layers}>
      <DrawerHeader title={`الطبقات (${rows.length})`} />
      <h3 className={styles.layerTitle}>
        الطبقات <small>{rows.length} عنصر</small>
      </h3>
      <section className="min-h-24 flex-1 overflow-y-auto">
        {[...rows].reverse().map((l) => (
          <div key={l.id} className={styles.layer} data-active={sel === l}>
            <button className="min-w-0 flex-1 truncate text-start" onClick={() => select(l.id)}>
              <LayerName layer={l} />
            </button>
            <button title={l.locked ? 'إلغاء القفل' : 'قفل'} onClick={() => update(l, { locked: !l.locked })}>
              <Lock locked={l.locked} />
            </button>
            <button title={l.hidden ? 'إظهار' : 'إخفاء'} onClick={() => update(l, { hidden: !l.hidden })}>
              {l.hidden ? '○' : '◉'}
            </button>
          </div>
        ))}
      </section>
      <h3>خصائص العنصر</h3>
      {sel ? (
        <fieldset disabled={locked} className="grid gap-3">
          {fieldKey
            ? field(fieldKey)
            : ['text', 'heading', 'button'].includes(sel.kind) && (
                <label>
                  النص
                  <input
                    maxLength={300}
                    placeholder={lang === 'ar' ? 'اكتبوا النص هنا' : 'Type your text here'}
                    value={sel.text[lang] ?? ''}
                    onChange={(e) => style({ text: { ...sel.text, [lang]: e.target.value } })}
                  />
                </label>
              )}
          {sel.kind === 'button' && (
            <label>
              الرابط
              <input dir="ltr" placeholder="https://example.com" value={sel.url ?? ''} onChange={(e) => style({ url: e.target.value })} />
            </label>
          )}
          <div className="flex gap-2">
            {(['x', 'y'] as const).map((k) => (
              <label key={k}>
                {k.toUpperCase()}
                <input
                  type="number"
                  value={sel[k]}
                  onChange={(e) => style({ [k]: clamp(+e.target.value, 0, k === 'x' ? 360 - sel.w : 660) })}
                />
              </label>
            ))}
          </div>
          {slider('العرض', sel.w, 24, 360, (w) => style({ w, x: Math.min(sel.x, 360 - w) }))}
          {slider('تباعد الأحرف', sel.spacing, -2, 15, (spacing) => style({ spacing }))}
          {slider('الشفافية', sel.opacity, 0, 100, (opacity) => style({ opacity }))}
          <div>
            <button onClick={() => reorder(1)}>↑ للأمام</button>
            <button onClick={() => reorder(-1)}>↓ للخلف</button>
          </div>
        </fieldset>
      ) : (
        <p>اختاروا عنصرًا من البطاقة</p>
      )}
    </aside>
  );
}
function LayerName({ layer: l }: { layer: Layer }) {
  const lang = useEditor((s) => s.lang);
  const value = useEditor((s) => (fields.includes(l.kind as Field) ? s.inv[l.kind as Field] : l.text));
  return t(value, lang) || labels[l.kind];
}
