import clsx, { type ClassValue } from 'clsx';

/** دمج أسماء الكلاسات */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
