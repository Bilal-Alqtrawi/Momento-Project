import { useActions, useEditor, selected } from './store';
import styles from './studio.module.css';
import { Lock } from './controls';
import { labels, type Layer } from '@/lib/studio';
export function Toolbar() {
  const sel = useEditor(selected),
    desktop = useEditor((s) => s.desktop),
    shade = useEditor((s) => s.inv.shade);
  const { add, update, remove } = useActions();
  const locked = !sel || sel.locked;
  function style(p: Partial<Layer>) {
    if (sel && !locked) update(sel, p);
  }
  return (
    <fieldset className={styles.bar} disabled={locked || desktop}>
      <small>{sel ? labels[sel.kind] : 'اختر عنصرًا'}</small>
      <button title="تكبير" onClick={() => style({ size: Math.min(96, sel!.size + 1) })}>
        ＋
      </button>
      {sel?.size ?? '–'}
      <button title="تصغير" onClick={() => style({ size: Math.max(8, sel!.size - 1) })}>
        −
      </button>
      <button aria-pressed={!!sel?.bold} onClick={() => style({ bold: !sel!.bold })}>
        <b>B</b>
      </button>
      {[shade.main, shade.accent, '#ffffff', '#231723'].map((color, i) => (
        <button
          title={color}
          key={i}
          style={{ background: color, borderRadius: '50%', padding: 10, border: '1px solid #ddd' }}
          onClick={() => style({ color })}
        />
      ))}
      <input aria-label="لون العنصر" type="color" value={sel?.color ?? shade.main} onChange={(e) => style({ color: e.target.value })} />
      {(['right', 'center', 'left'] as const).map((a, i) => (
        <button key={a} title={a} aria-pressed={sel?.align === a} onClick={() => style({ align: a })}>
          <svg width="16" height="16" stroke="currentColor" strokeWidth="1.6">
            <path d={'M1 3h14M' + [6, 3.5, 1][i] + ' 8h9M1 13h14'} />
          </svg>
        </button>
      ))}
      <button title="تكرار" onClick={() => add(sel!.kind, { ...sel!, y: Math.min(660, sel!.y + 26) })}>
        ⧉
      </button>
      <button title="قفل" onClick={() => style({ locked: true })}>
        <Lock />
      </button>
      <button title="حذف" className="text-red-700" onClick={() => remove()}>
        ×
      </button>
    </fieldset>
  );
}
