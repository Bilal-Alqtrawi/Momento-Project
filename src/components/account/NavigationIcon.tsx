'use client';

import { useLinkStatus } from 'next/link';
import { NavIcon } from './NavIcon';

export function NavigationIcon({ d, size = 20 }: { d: string; size?: number }) {
  const { pending } = useLinkStatus();
  if (!pending) return <NavIcon d={d} size={size} />;
  return (
    <span role="status" style={{ width: size, height: size }} className="rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin">
      <span className="sr-only">جارٍ فتح الصفحة</span>
    </span>
  );
}
