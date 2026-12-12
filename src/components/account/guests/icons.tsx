import { cn } from '@/lib/cn';

/** مسارات الأيقونات (24×24، خط بس) من الـ dc.html */
export const ICONS = {
  download: 'M12 4v12M6 10l6 6 6-6M4 20h16',
  upload: 'M12 16V4M6 10l6-6 6 6M4 20h16',
  alert: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16.5v.01',
  whatsapp: 'M3 21l1.7-5A8.5 8.5 0 1 1 8 19.4L3 21z',
  copy: 'M9 9h11v11H9zM5 15V5a1 1 0 0 1 1-1h9',
  check: 'M20 6 9 17l-5-5',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
} as const;

export function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn('size-4 shrink-0', className)}>
      <path d={d} />
    </svg>
  );
}
