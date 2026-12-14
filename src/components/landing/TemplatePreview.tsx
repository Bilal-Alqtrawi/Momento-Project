'use client';

import dynamic from 'next/dynamic';

export const TemplatePreview = dynamic(() => import('./BookTemplate').then((m) => m.BookTemplate), {
  loading: () => (
    <div role="status" aria-label="Loading" className="m-auto grid min-h-72 place-items-center">
      <span className="size-8 animate-spin rounded-full border-2 border-plum border-t-transparent" />
    </div>
  ),
});
