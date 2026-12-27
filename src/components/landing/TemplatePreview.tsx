'use client';

import dynamic from 'next/dynamic';
import { previewOf } from './TemplateArt';

/** أول ما الماوس أو الإصبع يلمس الكرت: بنجهّز كود النافذة وصورة الغلاف قبل ما تنفتح */
export function warmPreview(slug: string) {
  void import('./BookTemplate').catch(() => {});
  new Image().src = previewOf(slug);
}

export const TemplatePreview = dynamic(() => import('./BookTemplate').then((m) => m.BookTemplate), {
  loading: () => (
    <div role="status" aria-label="Loading" className="m-auto grid min-h-72 place-items-center">
      <span className="size-8 animate-spin rounded-full border-2 border-plum border-t-transparent" />
    </div>
  ),
});
