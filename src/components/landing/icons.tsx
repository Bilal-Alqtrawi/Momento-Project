import { cn } from '@/lib/cn';

const STAR = 'M12 1c1 6 4 9 10 11-6 1.2-9 4.3-10 11-1.2-6.4-4.3-9.6-10-11 6-1.2 9-5 10-11z';

/** نجمة Momento (اللمسة البرتقالية) */
export function StarIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn('fill-orange', className)}>
      <path d={STAR} />
    </svg>
  );
}

/** زر التشغيل (رمز التشغيل المعروف، ما بينقلب مع الاتجاه) */
export function PlayIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn('fill-orange', className)}>
      <path d="M7 4v16l13-8z" />
    </svg>
  );
}

export function MenuIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function CloseIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** قوالب: بطاقتين فوق بعض */
export function TemplatesIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} className={className}>
      <rect x="7.5" y="3" width="11" height="15" rx="2.5" />
      <path d="M5.5 6.5v11A3.5 3.5 0 0 0 9 21h6.5" />
      <path d="M10.5 8.5h5M10.5 11.5h3" />
    </svg>
  );
}

/** تعديل: قلم */
export function PenIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} className={className}>
      <path d="M15.5 4.5l4 4L9 19l-5 1 1-5z" />
      <path d="M13.5 6.5l4 4" />
    </svg>
  );
}

/** إرسال: طيارة ورق. بتنقلب بالعربي عشان تأشّر لقدّام */
export function SendIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} className={cn('rtl:-scale-x-100', className)}>
      <path d="M21 3L10 14" />
      <path d="M21 3l-6.5 18-4.5-7-7-4.5z" />
    </svg>
  );
}

/** سهم "لقدّام": بالعربي بيأشّر لليسار، وبالإنجليزي بينقلب لليمين */
export function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={1.8} className={cn('ltr:-scale-x-100', className)}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

export function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={2} className={cn('ltr:-scale-x-100', className)}>
      <path d="m14 6-6 6 6 6" />
    </svg>
  );
}

export function EyeIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={1.8} className={className}>
      <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.8" />
    </svg>
  );
}

export function CheckIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={2.6} className={className}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function InfoIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={1.8} className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.5v.5" />
    </svg>
  );
}

export function BriefcaseIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={1.8} className={className}>
      <rect x="3" y="7" width="18" height="13" rx="2.5" />
      <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18" />
    </svg>
  );
}

export function UploadIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={2} className={className}>
      <path d="M12 16V4M6 10l6-6 6 6M4 20h16" />
    </svg>
  );
}

export function GiftIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={1.8} className={className}>
      <rect x="3.5" y="8" width="17" height="4" rx="1" />
      <path d="M5 12v7.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V12M12 8v13" />
      <path d="M12 8S10.5 3.5 8 4.2C6.2 4.7 6.6 8 9 8M12 8s1.5-4.5 4-3.8C17.8 4.7 17.4 8 15 8" />
    </svg>
  );
}

export function CashIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={1.8} className={className}>
      <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M6 9.5v.01M18 14.5v.01" />
    </svg>
  );
}

export function CopyIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={1.8} className={className}>
      <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5" />
      <path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5" />
    </svg>
  );
}

/** نجمة تقييم (خماسية) */
export function RatingStarIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn('fill-current', className)}>
      <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" />
    </svg>
  );
}

export function PlusIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={2} className={className}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function ArrowUpIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={2} className={className}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn('fill-current', className)}>
      <path d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.5 21.5l4.9-1.3A9.4 9.4 0 1 0 12 2.5zm0 17.2c-1.5 0-2.9-.4-4.2-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A7.8 7.8 0 1 1 12 19.7zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.4 6.4 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1l-.4-.2z" />
    </svg>
  );
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={1.8} className={className}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.2 6.8v.01" />
    </svg>
  );
}

export function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={1.8} className={className}>
      <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2.2 4.4 5 4.7" />
    </svg>
  );
}

export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={1.8} className={className}>
      <path d="M14.5 21v-7.5H17l.5-3h-3V8.7c0-.9.3-1.6 1.6-1.6h1.5V4.4a20 20 0 0 0-2.3-.1c-2.3 0-3.8 1.4-3.8 3.9v2.3H9v3h2.5V21" />
    </svg>
  );
}

export function LinkIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={1.9} className={className}>
      <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2" />
      <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2" />
    </svg>
  );
}

export function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={1.9} className={className}>
      <path d="M12 3 5 6v5.5c0 4.3 2.9 8 7 9.5 4.1-1.5 7-5.2 7-9.5V6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function UsersIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" {...stroke} strokeWidth={1.9} className={className}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3a6.5 6.5 0 0 1 3.5 5.7" />
    </svg>
  );
}
