'use client';

import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/cn';
import { ACCOUNT } from '@/lib/i18n';
import { removeMemoryPhoto, setMemoryCover, uploadMemoryPhoto } from '@/lib/actions/guests';
import type { MemoryPhoto } from '@/lib/mock';
import { SectionCard } from '../SectionCard';

const S = ACCOUNT.ar.memory;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const tool = 'flex size-7 items-center justify-center rounded-lg bg-white/90 transition hover:bg-white';

/** رفع الصور (ضغط أو سحب وإفلات) وشبكة الصور */
export function MemoryPhotos({
  invitationId,
  initialPhotos,
  initialCoverId,
  maxPhotos,
  maxMb,
}: {
  invitationId: string;
  initialPhotos: MemoryPhoto[];
  initialCoverId: string | null;
  maxPhotos: number;
  maxMb: number;
}) {
  const notify = useToast();
  const [photos, setPhotos] = useState(initialPhotos);
  const [coverId, setCoverId] = useState(initialCoverId);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const full = photos.length >= maxPhotos;
  const cover = photos.some((p) => p.id === coverId) ? coverId : (photos[0]?.id ?? null);

  async function add(files: File[]) {
    if (busy || !files.length) return;
    const found = new Set<string>();
    const valid = files.filter((file) => {
      if (!TYPES.includes(file.type)) found.add(S.errorType);
      else if (file.size > maxMb * 1024 * 1024) found.add(S.errorSize(maxMb));
      else return true;
      return false;
    });
    const room = Math.max(0, maxPhotos - photos.length);
    if (valid.length > room) found.add(S.errorCount(maxPhotos));

    setErrors([...found]);
    setBusy(true);
    try {
      for (const file of valid.slice(0, room)) {
        const photo = await uploadMemoryPhoto(invitationId, file);
        setPhotos((list) => [...list, photo]);
      }
      if (valid.length && room > 0) notify('تم رفع الصور');
    } catch {
      notify(S.errorUpload, true);
      setErrors([...found, S.errorUpload]);
    } finally {
      setBusy(false);
    }
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    add(Array.from(e.target.files ?? []));
    e.target.value = ''; // عشان نفس الملف ينختار مرة تانية
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    add(Array.from(e.dataTransfer.files));
  }

  async function remove(id: string) {
    setErrors([]);
    try {
      await removeMemoryPhoto(invitationId, id);
      notify('تم حذف الصورة');
      setPhotos((list) => list.filter((p) => p.id !== id));
      titleRef.current?.focus({ preventScroll: true }); // الزر اللي انضغط انحذف مع الصورة
    } catch {
      setErrors([S.errorAction]);
      notify(S.errorAction, true);
    }
  }

  async function makeCover(id: string) {
    setErrors([]);
    try {
      await setMemoryCover(invitationId, id);
      setCoverId(id);
      notify('تم تحديث الغلاف');
    } catch {
      setErrors([S.errorAction]);
      notify(S.errorAction, true);
    }
  }

  return (
    <SectionCard aria-labelledby="photos-title" className="border border-line">
      <div className="flex items-baseline justify-between gap-3">
        <h2 ref={titleRef} tabIndex={-1} id="photos-title" className="text-lg font-semibold">
          {S.photosTitle}
        </h2>
        <span aria-live="polite" className="text-[13px] text-ink-3">
          {S.count(photos.length, maxPhotos)}
        </span>
      </div>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
        }}
        onDrop={onDrop}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-2 rounded-[18px] border-[1.5px] border-dashed border-plum/45 bg-tint-2 p-6 text-center transition has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-orange',
          over && 'border-plum bg-tint',
          (busy || full) && 'cursor-default opacity-60',
        )}
      >
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-plum">
          <path d="M12 16V4M6 10l6-6 6 6M4 20h16" />
        </svg>
        <span className="text-[15px] font-bold text-plum">{busy ? S.uploading : S.drop}</span>
        <span className="text-xs text-ink-3">{S.dropHint(maxPhotos)}</span>
        <input type="file" accept={TYPES.join(',')} multiple disabled={busy || full} onChange={onChange} className="sr-only" />
      </label>

      <div role="alert" className="flex flex-col gap-1 empty:hidden">
        {errors.map((message) => (
          <p key={message} className="text-sm text-error">
            {message}
          </p>
        ))}
      </div>

      {photos.length > 0 && (
        <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {photos.map((photo, i) => (
            <li key={photo.id} className="relative aspect-square overflow-hidden rounded-[14px] bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element -- روابط blob ما بيدعمها next/image */}
              <img src={photo.src} alt={S.photoAlt(i + 1)} className="size-full object-cover" />
              {photo.id === cover && (
                <span className="absolute start-2 top-2 whitespace-nowrap rounded-full bg-orange px-2 py-0.5 text-[10px] font-bold text-ink">{S.cover}</span>
              )}
              <div className="absolute bottom-1.5 end-1.5 flex gap-1">
                <button type="button" onClick={() => makeCover(photo.id)} aria-label={S.makeCover(i + 1)} aria-pressed={photo.id === cover} className={tool}>
                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" className="fill-orange">
                    <path d="M12 2l2.5 7.5H22l-6 4.5 2.5 7.5L12 17l-6.5 4.5L8 14 2 9.5h7.5z" />
                  </svg>
                </button>
                <button type="button" onClick={() => remove(photo.id)} aria-label={S.remove(i + 1)} className={tool}>
                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-error">
                    <path d="M4 7h16M6 7l1 13h10l1-13M9 7V4h6v3" />
                  </svg>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
