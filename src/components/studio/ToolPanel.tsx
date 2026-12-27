import { useActions, useEditor } from './store';
import { DrawerHeader } from './DrawerHeader';
import styles from './studio.module.css';
import { useState } from 'react';
import { field, toggle, slider } from './controls';
import { MAP_EXAMPLE } from '@/lib/placeholders';
import { completeUrl } from '@/lib/validate';
import { labels, fonts, initialDesign, FRAMELESS, type Design, type Kind } from '@/lib/studio';
import type { Invitation } from '@/lib/types';
import { TEMPLATES, templateShades } from '@/lib/catalog';
import { splitZoned, zonedIso } from '@/lib/draft';
import { uploadDraftFile } from '@/lib/actions/invitations';

function useUploader() {
  const id = useEditor((s) => s.inv.id),
    busy = useEditor((s) => s.busy);
  const { setFace, patch, add, setBusy, setError } = useActions();
  async function upload(file: File | undefined, kind: 'cover' | 'image' | 'audio') {
    if (!file || busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await uploadDraftFile(id, kind === 'audio' ? 'audio' : 'image', file);
      if ('error' in res) {
        setError(res.error);
        return;
      }
      if (kind === 'cover') {
        patch({ coverMode: 'photo', cover: { src: res.src, focusX: 50, focusY: 50, zoom: 100, overlay: 30 } });
        setFace('cover');
      } else if (kind === 'audio') patch({ music: { src: res.src, title: file.name } });
      else add('image', { src: res.src, x: 100, y: 200 });
    } catch {
      setError('تعذّر رفع الملف');
    } finally {
      setBusy(false);
    }
  }
  function uploader(kind: 'cover' | 'image' | 'audio', label: string) {
    return (
      <label
        className={styles.upload}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          upload(e.dataTransfer.files[0], kind);
        }}
      >
        ↑ {label}
        <input
          className="sr-only"
          type="file"
          accept={kind === 'audio' ? 'audio/*' : 'image/png,image/jpeg,image/webp'}
          onChange={(e) => {
            upload(e.target.files?.[0], kind);
            e.target.value = '';
          }}
        />
      </label>
    );
  }

  return uploader;
}
function TemplatesPanel() {
  const d = useEditor((s) => s.inv.design!);
  const { patch, setFace, setTool } = useActions();
  function switchTemplate(slug: string, blank = false) {
    if (!confirm(blank ? 'إزالة الطبقات والبدء ببطاقة فارغة؟ ستبقى بيانات المناسبة.' : 'تطبيق تنسيق القالب مع الاحتفاظ ببيانات المناسبة؟'))
      return;
    const design =
      blank || (d.blank && !d.layers.length)
        ? initialDesign(blank, slug)
        : {
            ...d,
            blank: false,
            head: initialDesign(false, slug).head,
            frame: !FRAMELESS.includes(slug),
            ink: undefined,
            background: undefined,
          };
    patch({ templateId: slug, shade: templateShades(slug)[0], design });
    setFace(blank ? 'cover' : 'inside');
    setTool(blank ? 3 : 1);
  }

  return (
    <>
      <button onClick={() => switchTemplate('pure-white', true)}>＋ ابدأ من الصفر</button>
      {TEMPLATES.map((q) => (
        <button
          key={q.slug}
          style={{ background: templateShades(q.slug)[0].bg, color: templateShades(q.slug)[0].main, minHeight: 70 }}
          onClick={() => switchTemplate(q.slug)}
        >
          {q.name.ar} ✦
        </button>
      ))}
    </>
  );
}
function DetailsPanel() {
  const lang = useEditor((s) => s.lang),
    eventAt = useEditor((s) => s.inv.eventAt),
    timeZone = useEditor((s) => s.inv.timeZone);
  const { patch, setLang } = useActions();
  const date = splitZoned(eventAt, timeZone);
  const [time, setTime] = useState(date.time);
  return (
    <>
      <div>
        {toggle('عربي', lang === 'ar', () => setLang('ar'))}
        {toggle('English', lang === 'en', () => {
          setLang('en');
          patch({ lang: 'both' });
        })}
      </div>
      <p>عدّلوا النصوص بكل لغة. إذا تركتم الترجمة فارغة يظهر النص العربي.</p>
      <h3>أصحاب المناسبة</h3>
      <div>
        {field('bride')}
        {field('groom')}
      </div>
      {field('families')}
      <h3>الموعد</h3>
      <div>
        <label>
          التاريخ
          <input type="date" value={date.date} onChange={(e) => patch({ eventAt: zonedIso(e.target.value, time, timeZone) })} />
        </label>
        <label>
          الوقت
          <input
            type="time"
            value={date.date ? date.time : time}
            onChange={(e) => {
              setTime(e.target.value);
              patch({ eventAt: zonedIso(date.date, e.target.value, timeZone) });
            }}
          />
        </label>
      </div>
      <h3>النص</h3>
      {field('opening')}
      {field('closing')}
    </>
  );
}
function LocationPanel() {
  const mapUrl = useEditor((s) => s.inv.mapUrl);
  const { patch, add } = useActions();
  return (
    <>
      {field('venue')}
      {field('address')}
      <label>
        رابط الموقع
        <input type="url" dir="ltr" placeholder={MAP_EXAMPLE} value={mapUrl ?? ''} onChange={(e) => patch({ mapUrl: e.target.value })} onBlur={() => mapUrl && patch({ mapUrl: completeUrl(mapUrl) })} />
      </label>
      {mapUrl && !mapUrl.startsWith('https://') && <p>يلزم رابط https صالح ليظهر الزر.</p>}
      <button onClick={() => add('map')}>＋ زر الموقع</button>
    </>
  );
}
function PhotosPanel() {
  const cover = useEditor((s) => s.inv.cover),
    face = useEditor((s) => s.face),
    rows = useEditor((s) => s.inv.design!.layers).filter((l) => l.face === face);
  const { patch, select } = useActions();
  const uploader = useUploader();
  return (
    <>
      <h3>صورة الغلاف</h3>
      {uploader('cover', 'اسحب صورة أو اضغط للرفع')}
      <p>JPG · PNG · WEBP حتى 10 ميغابايت</p>
      {cover && (
        <>
          <img src={cover.src} alt="الغلاف" className="max-h-36 rounded-xl object-contain" />
          {(['focusX', 'focusY', 'zoom', 'overlay'] as const).map((key, i) => (
            <section key={key}>
              {slider(
                ['التركيز الأفقي', 'التركيز العمودي', 'التكبير', 'التعتيم'][i],
                cover[key],
                i === 2 ? 100 : 0,
                [100, 100, 200, 85][i],
                (n) => patch({ cover: { ...cover, [key]: n } }),
              )}
            </section>
          ))}
          <button onClick={() => patch({ cover: undefined, coverMode: 'opening' })}>إزالة الغلاف</button>
        </>
      )}
      <h3>صور على الوجه الحالي</h3>
      {uploader('image', 'إضافة صورة')}
      {rows
        .filter((l) => l.src)
        .map((l) => (
          <button key={l.id} onClick={() => select(l.id)}>
            <img src={l.src} className="h-16" alt="صورة" />
          </button>
        ))}
    </>
  );
}
function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (color: string) => void }) {
  const hex = value.match(/#[a-f0-9]{6}/i)?.[0] ?? '#ffffff';
  return (
    <label className={styles.colorField}>
      <span className={styles.swatch} style={{ background: value }} />
      {label}
      <small dir="ltr">{value === hex ? hex.toUpperCase() : 'تدرّج'}</small>
      <input type="color" aria-label={label} value={hex} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
function ColorsPanel() {
  const templateId = useEditor((s) => s.inv.templateId),
    shade = useEditor((s) => s.inv.shade),
    d = useEditor((s) => s.inv.design!);
  const { patch, design } = useActions();
  return (
    <>
      <h3>ألوان القالب</h3>
      <section className={styles.palettes}>
        {templateShades(templateId).map((s) => (
          <button
            key={s.id}
            aria-pressed={s.id === shade.id && !d.ink && !d.background}
            onClick={() => patch({ shade: s, design: { ...d, ink: undefined, background: undefined } })}
          >
            <span aria-hidden="true" style={{ background: s.bg, color: s.main }}>
              أب
              <i style={{ background: s.accent }} />
            </span>
            {s.name}
          </button>
        ))}
      </section>
      <h3>تخصيص الألوان</h3>
      <ColorField label="الخلفية" value={d.background ?? shade.bg} onChange={(background) => design({ background })} />
      <ColorField label="النص" value={d.ink ?? shade.main} onChange={(ink) => design({ ink })} />
    </>
  );
}
function FontsPanel() {
  const d = useEditor((s) => s.inv.design!);
  const { design } = useActions();
  return (
    <>
      {(['head', 'body'] as const).map((k) => (
        <label key={k}>
          {k === 'head' ? 'خط العناوين' : 'خط النصوص'}
          <select style={{ fontFamily: fonts[d[k]] }} value={d[k]} onChange={(e) => design({ [k]: +e.target.value })}>
            {['الإسكندرية', 'بلكس', 'أميري', 'Tahoma', 'Georgia'].map((f, i) => (
              <option value={i} key={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
      ))}
    </>
  );
}
function ElementsPanel() {
  const face = useEditor((s) => s.face),
    d = useEditor((s) => s.inv.design!),
    rows = d.layers.filter((l) => l.face === face);
  const { add, design } = useActions();
  const uploader = useUploader();
  return (
    <>
      {!rows.length && (
        <button onClick={() => design({ layers: [...d.layers, ...initialDesign(false).layers.filter((l) => l.face === face)] })}>
          إدراج عناصر الدعوة الأساسية
        </button>
      )}
      {(Object.keys(labels) as Kind[]).map((k) =>
        k === 'image' ? (
          <section key={k}>{uploader('image', 'صورة')}</section>
        ) : (
          <button key={k} onClick={() => add(k)}>
            ＋ {labels[k]}
          </button>
        ),
      )}
    </>
  );
}
function MusicPanel() {
  const music = useEditor((s) => s.inv.music);
  const { patch } = useActions();
  const uploader = useUploader();
  return (
    <>
      {uploader('audio', 'رفع مقطع موسيقي')}
      {music && (
        <>
          <p>{music.title}</p>
          <audio className="w-full" controls src={music.src} />
          <button onClick={() => patch({ music: null })}>إزالة الموسيقى</button>
        </>
      )}
    </>
  );
}
function SettingsPanel() {
  const occasion = useEditor((s) => s.inv.occasion),
    lang = useEditor((s) => s.inv.lang),
    d = useEditor((s) => s.inv.design!);
  const { patch, design, setLang } = useActions();
  return (
    <>
      <label>
        المناسبة
        <select value={occasion} onChange={(e) => patch({ occasion: e.target.value as Invitation['occasion'] })}>
          <option value="wedding">زفاف</option>
          <option value="engagement">خطوبة</option>
          <option value="katb">عقد قران</option>
        </select>
      </label>
      {toggle('العربية والإنجليزية', lang === 'both', () => {
        setLang('ar');
        patch({ lang: lang === 'both' ? 'ar' : 'both' });
      })}
      {toggle('إطار البطاقة', d.frame, () => design({ frame: !d.frame }))}
      <label>
        حركة فتح الغلاف
        <select value={d.opening} onChange={(e) => design({ opening: e.target.value as Design['opening'] })}>
          <option value="split">انقسام</option>
          <option value="fade">تلاشي</option>
          <option value="instant">بدون حركة</option>
        </select>
      </label>
    </>
  );
}
const panels = [
  TemplatesPanel,
  DetailsPanel,
  LocationPanel,
  PhotosPanel,
  ColorsPanel,
  FontsPanel,
  ElementsPanel,
  MusicPanel,
  SettingsPanel,
];
export function ToolPanel({ title }: { title: string }) {
  const tool = useEditor((s) => s.tool),
    drawer = useEditor((s) => s.drawer);
  const Panel = panels[tool];
  return (
    <aside data-open={drawer === 'panel'} className={styles.panel}>
      <DrawerHeader title={title} />
      <Panel />
    </aside>
  );
}
