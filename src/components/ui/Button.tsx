import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { LinkPending } from './LinkPending';

export type ButtonVariant =
  | 'primary' | 'soft' | 'secondary' | 'neutral' | 'dark' | 'danger' | 'ghost' | 'light' | 'outline-light' | 'warning' | 'danger-solid' | 'cover' | 'cover-outline';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-shine text-white shadow-cta hover:brightness-110',
  /* فعل أساسي متكرر بقائمة، بدون ما يزاحم primary */
  soft: 'bg-rose text-plum hover:bg-plum hover:text-white',
  secondary: 'border-[1.5px] border-plum bg-white text-plum hover:bg-plum hover:text-white',
  neutral: 'border border-line-strong bg-white text-ink hover:bg-surface',
  dark: 'bg-ink text-white hover:bg-black',
  danger: 'border border-error bg-white text-error hover:bg-error-bg',
  warning: 'bg-warning text-white hover:brightness-110',
  'danger-solid': 'bg-error text-white hover:brightness-110',
  ghost: 'bg-transparent text-plum hover:bg-tint',
  /* فوق الخلفيات الموف (الهيرو) */
  light: 'bg-white text-plum shadow-on-plum hover:bg-tint',
  'outline-light': 'border-[1.5px] border-white/70 bg-transparent text-white hover:bg-white/10',
  /* على كرت الدعوة: ألوان القالب من متغيرات الكرت (coverVars) */
  cover: 'bg-(--card-ink) text-(--card-base) hover:opacity-85',
  'cover-outline': 'border border-(--card-ink)/40 text-(--card-ink) hover:bg-(--card-ink)/12',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-[13px]',
  md: 'px-5 py-3 text-sm',
  lg: 'px-7 py-4 text-base',
  xl: 'px-9 py-4.5 text-lg',
};

const base =
  'ui-button inline-flex items-center justify-center gap-2 rounded-full font-bold transition disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45';

interface Common {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function Button({ variant = 'primary', size = 'md', icon, className, children, ...rest }: Common & ComponentProps<'button'>) {
  return (
    <button type="button" className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {icon}
      {children}
    </button>
  );
}

/** نفس شكل الزر بس كرابط */
export function ButtonLink({ variant = 'primary', size = 'md', icon, className, children, ...rest }: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={cn(base, 'relative', variants[variant], sizes[size], className)} {...rest}>
      <LinkPending>
        {icon}
        {children}
      </LinkPending>
    </Link>
  );
}
