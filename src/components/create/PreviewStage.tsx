'use client';

import { useEffect, useState } from 'react';
import { Artboard } from '@/components/studio/Artboard';
import { Cover } from '@/components/invitation/Cover';
import { InvitationBody } from '@/components/invitation/InvitationBody';
import type { Invitation } from '@/lib/types';
import { PREVIEW_MESSAGE, PREVIEW_READY, type PreviewData } from './preview';

/** محتوى الـ iframe: بيعرض الغلاف أو الدعوة من جوّا، وبيتحدّث من المحرر */
export function PreviewStage({ initial }: { initial: Invitation }) {
  const [data, setData] = useState<PreviewData>({ invitation: initial, view: 'cover', guestLine: null });

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === PREVIEW_MESSAGE) setData(e.data.data);
    };
    window.addEventListener('message', onMessage);
    window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const { invitation, view, guestLine } = data;
  if (invitation.design) return <Artboard inv={invitation} face={view} lang="ar" guest={guestLine} />;
  if (view === 'inside') return <InvitationBody inv={invitation} lang="ar" animate={false} onAddToCalendar={() => {}} />;
  return (
    <div className="relative h-dvh bg-plum-night">
      <Cover inv={invitation} lang="ar" guestLine={guestLine} opening={false} onOpen={() => {}} onSkip={() => {}} embedded />
    </div>
  );
}
