import { EXAMPLES } from '@/lib/placeholders';
import { labels } from '@/lib/studio';
import { useActions, useEditor } from './store';
export const fields = ['bride', 'groom', 'families', 'opening', 'closing', 'venue', 'address'] as const;
export type Field = (typeof fields)[number];
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export function Lock({ locked = false }: { locked?: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" fill="none">
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d={locked ? 'M8 10V6a4 4 0 0 1 8 0v4' : 'M8 10V6a4 4 0 0 1 8 0'} />
    </svg>
  );
}
export function slider(title: string, n: number, min: number, max: number, fn: (n: number) => void) {
  return (
    <label>
      {title} · {n}
      <input type="range" min={min} max={max} value={n} onChange={(e) => fn(+e.target.value)} />
    </label>
  );
}
export function toggle(title: string, on: boolean, fn: () => void) {
  return (
    <button aria-pressed={on} onClick={fn}>
      {title}
    </button>
  );
}

export function TextField({ name }: { name: Field }) {
  const lang = useEditor((s) => s.lang),
    value = useEditor((s) => s.inv[name]);
  const { patch } = useActions();
  return (
    <label>
      {labels[name]}
      <input
        dir="auto"
        maxLength={300}
        placeholder={EXAMPLES[name][lang]}
        value={value?.[lang] ?? ''}
        onChange={(e) => patch({ [name]: { ar: '', ...value, [lang]: e.target.value } })}
      />
    </label>
  );
}
export function field(name: Field) {
  return <TextField key={name} name={name} />;
}
