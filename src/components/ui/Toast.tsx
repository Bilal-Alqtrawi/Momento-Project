'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Notice = { message: string; error: boolean };
const ToastContext = createContext<(message: string, error?: boolean) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const notify = useCallback((message: string, error = false) => setNotice({ message, error }), []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.error ? 6500 : 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-50 flex justify-center lg:bottom-7">
        <div role="status" aria-atomic="true">
          {notice && (
            <div className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-ink py-2 ps-4 pe-2 text-sm font-semibold text-white shadow-card motion-safe:animate-fade-up">
              <span aria-hidden className={cn('grid size-6 shrink-0 place-items-center rounded-full', notice.error ? 'bg-error-bg text-error' : 'bg-success-bg text-success')}>
                {notice.error ? '!' : '✓'}
              </span>
              {notice.message}
              <button type="button" aria-label="إغلاق الإشعار" onClick={() => setNotice(null)} className="size-9 rounded-xl text-xl hover:bg-white/15">×</button>
            </div>
          )}
        </div>
      </div>
    </ToastContext.Provider>
  );
}
