'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * لوحة بتطلع من تحت (على الجوال) أو بالنص (على الكمبيوتر).
 * بتتسكّر بـ Escape أو بالضغط برّا، والتركيز بيرجع للزر اللي فتحها.
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
  dir,
  className,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  dir?: 'rtl' | 'ltr';
  className?: string;
  /** lg: نافذة أعرض على الكمبيوتر */
  size?: 'md' | 'lg';
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    dialog.showModal();
    // عنوان مخصص للتركيز الأول (بدل ما تطلع حلقة التركيز على زر الإغلاق)
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => {
      dialog.close();
      previous?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      dir={dir}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn('inset-0 mx-auto mt-auto mb-0 max-h-[90dvh] w-full overflow-y-auto overscroll-contain rounded-t-[26px] bg-transparent p-0 backdrop:bg-ink/45 md:m-auto md:rounded-[26px] open:motion-safe:animate-fade-up', size === 'lg' ? 'max-w-md md:max-w-3xl' : 'max-w-md')}
    >
      {open && (
        <div className={cn('flex w-full flex-col gap-2.5 bg-white px-5 pt-5 pb-7', className)}>
          <span aria-hidden className="mb-1.5 h-1 w-10 self-center rounded-full bg-ink/15 md:hidden" />
          {children}
        </div>
      )}
    </dialog>
  );
}
