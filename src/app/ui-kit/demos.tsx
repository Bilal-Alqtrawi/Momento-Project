'use client';

import { useState } from 'react';
import { Checkbox, StarRating, Tabs, Button, Segmented, Sheet } from '@/components/ui';

export function SegmentedDemo() {
  const [lang, setLang] = useState<'ar' | 'both'>('ar');
  return (
    <div className="flex max-w-sm flex-col gap-2">
      <span className="text-xs font-semibold text-ink-2">لغة الدعوة</span>
      <Segmented
        label="لغة الدعوة"
        value={lang}
        onChange={setLang}
        options={[
          { value: 'ar', label: 'عربي' },
          { value: 'both', label: 'عربي + English' },
        ]}
      />
    </div>
  );
}

export function SheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="neutral" className="self-start" onClick={() => setOpen(true)}>
        افتح لوحة
      </Button>
      <Sheet open={open} onClose={() => setOpen(false)} title="مثال على لوحة">
        <b className="text-center font-display text-[17px]">مثال على لوحة</b>
        <p className="text-center text-sm text-ink-2">بتتسكّر بـ Escape أو بالضغط برّا.</p>
        <Button onClick={() => setOpen(false)}>تمام</Button>
      </Sheet>
    </>
  );
}

export function TabsDemo() {
  const [tab, setTab] = useState('all');
  const items = [
    { value: 'all', label: 'الكل', count: 6 },
    { value: 'live', label: 'منشورة', count: 3 },
    { value: 'draft', label: 'مسودات', count: 2 },
    { value: 'off', label: 'متوقفة' },
  ];
  return (
    <div className="flex flex-col gap-4">
      <Tabs label="فلتر البطاقات" items={items} value={tab} onChange={setTab} />
      <Tabs label="فلتر البطاقات (جوال)" variant="pill" items={items} value={tab} onChange={setTab} className="max-w-xs" />
    </div>
  );
}

export function StarRatingDemo() {
  const [v, setV] = useState(3);
  return <StarRating label="تقييمك" value={v} onChange={setV} />;
}

export function CheckboxDemo() {
  const [a, setA] = useState(true);
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <Checkbox label="أوافق على الشروط" checked={a} onChange={(e) => setA(e.target.checked)} />
      <Checkbox label="ذكّروني قبل الموعد" description="رح توصلكم رسالة قبل يوم من المناسبة." />
    </div>
  );
}
