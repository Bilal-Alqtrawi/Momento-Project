import type { Invitation } from '@/lib/types';

export const PREVIEW_MESSAGE = 'momento:preview';
export const PREVIEW_READY = 'momento:preview-ready';

export interface PreviewData {
  invitation: Invitation;
  view: 'cover' | 'inside';
  /** null = الرابط العام */
  guestLine: string | null;
}
