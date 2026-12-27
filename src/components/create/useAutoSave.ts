'use client';
import { useRef, useState, useCallback, useEffect } from 'react';
import { saveDraft } from '@/lib/actions/invitations';
import type { DraftInput } from '@/lib/draft';
export const saveLabels = {
  saved: 'محفوظ بحسابك',
  dirty: 'تغييرات غير محفوظة',
  saving: 'جارٍ الحفظ…',
  error: 'تعذّر الحفظ · أعد المحاولة',
  offline: 'بانتظار الاتصال',
  conflict: 'تعدّلت المسودة في نافذة أخرى. أعد تحميل الصفحة لمراجعتها',
};
/** فشل عابر بالاتصال أو الخادم: بنعيد المحاولة لحالنا بعد هالأوقات */
const RETRY_MS = [2000, 5000, 15000];
export function useAutoSave<T>(id: string, revision: number, value: T, serialize: (v: T) => DraftInput) {
  const [saved, setSaved] = useState<keyof typeof saveLabels>('saved');
  const pending = useRef(false);
  const failures = useRef(0);
  const [retryAt, setRetryAt] = useState(0);
  const recoveryKey = 'momento:unsaved:' + id;
  const current = useRef(value),
    persisted = useRef(value),
    version = useRef(revision),
    queue = useRef(Promise.resolve(true));

  const backup = useCallback(() => {
    try {
      if (current.current === persisted.current && !pending.current) sessionStorage.removeItem(recoveryKey);
      else sessionStorage.setItem(recoveryKey, JSON.stringify({ version: version.current, input: serialize(current.current) }));
    } catch {
      /* Storage may be disabled or full. */
    }
  }, [recoveryKey, serialize]);
  const flush = useCallback(() => {
    queue.current = queue.current.then(async () => {
      const snapshot = current.current;
      if (snapshot === persisted.current) {
        setSaved('saved');
        return true;
      }
      if (!navigator.onLine) {
        backup();
        setSaved('offline');
        return false;
      }
      pending.current = true;
      setSaved('saving');
      try {
        const result = await saveDraft(id, serialize(snapshot), version.current);
        if (result.ok && result.revision !== undefined) {
          failures.current = 0;
          version.current = result.revision;
          persisted.current = snapshot;
          const latest = current.current === snapshot;
          setSaved(latest ? 'saved' : 'dirty');
          return latest;
        }
        setSaved(result.conflict ? 'conflict' : 'error');
      } catch {
        setSaved(navigator.onLine ? 'error' : 'offline');
        failures.current += 1;
        setRetryAt(failures.current);
      } finally {
        pending.current = false;
        backup();
      }
      return false;
    });
    return queue.current;
  }, [id, serialize, backup]);
  useEffect(() => {
    current.current = value;
    if (value === persisted.current && !pending.current) {
      if (saved !== 'saved') setSaved('saved');
      return;
    }
    if (saved !== 'dirty' && saved !== 'conflict') setSaved('dirty');
    const timer = setTimeout(flush, 600);
    return () => clearTimeout(timer);
  }, [value, flush]);
  useEffect(() => {
    const wait = RETRY_MS[retryAt - 1];
    if (!wait) return;
    const timer = setTimeout(flush, wait);
    return () => clearTimeout(timer);
  }, [retryAt, flush]);
  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      if (current.current !== persisted.current || pending.current) {
        backup();
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener('pagehide', backup);
    window.addEventListener('beforeunload', warn);
    window.addEventListener('online', flush);
    return () => {
      window.removeEventListener('pagehide', backup);
      window.removeEventListener('beforeunload', warn);
      window.removeEventListener('online', flush);
    };
  }, [flush, backup]);
  const checked = useRef(false);
  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    try {
      const raw = sessionStorage.getItem(recoveryKey);
      if (!raw) return;
      const copy = JSON.parse(raw);
      if (
        copy.version !== revision ||
        !copy.input ||
        !window.confirm('وجدنا تغييرات غير محفوظة في هذا التبويب. هل تريد استعادتها وحفظها؟')
      ) {
        sessionStorage.removeItem(recoveryKey);
        return;
      }
      setSaved('saving');
      saveDraft(id, copy.input, revision)
        .then((result) => {
          if (!result.ok) {
            setSaved(result.conflict ? 'conflict' : 'error');
            return;
          }
          sessionStorage.removeItem(recoveryKey);
          if (current.current === persisted.current) window.location.reload();
          else setSaved('conflict');
        })
        .catch(() => setSaved('error'));
    } catch {
      /* Ignore inaccessible browser storage. */
    }
  }, [id, revision, recoveryKey]);
  return { saved, flush };
}
export function identityDraft(value: DraftInput) {
  return value;
}
