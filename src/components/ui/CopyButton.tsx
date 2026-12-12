'use client';

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { UI } from '@/lib/i18n';
import { useToast } from './Toast';
import { Button } from './Button';

/** بينسخ نص وبيعرض "تم النسخ ✓" ثانيتين */
export function CopyButton({
  text,
  children = UI.ar.copy,
  copiedLabel = UI.ar.copied,
  ...rest
}: { text: string | (() => string); copiedLabel?: ReactNode } & Omit<ComponentProps<typeof Button>, 'onClick'>) {
  const notify = useToast();
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(typeof text === 'function' ? text() : text);
    } catch {
      notify('تعذّر النسخ. تأكدوا من السماح بالوصول إلى الحافظة.', true);
      return;
    }
    notify('تم النسخ');
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 2000);
  }

  return (
    <Button {...rest} onClick={copy} aria-live="polite">
      {done ? copiedLabel : children}
    </Button>
  );
}
