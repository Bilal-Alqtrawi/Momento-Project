'use client';

import { useEffect, useState } from 'react';
import { GuestTour } from '@/components/invitation/GuestTour';
import { Button } from '@/components/ui';
import type { Invitation } from '@/lib/types';

/** "معاينة كاملة": نفس تجربة الضيف بالضبط، وبآخر الدعوة زر لإعادة العرض */
export function PreviewTour({ invitation }: { invitation: Invitation }) {
  const [run, setRun] = useState(0);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const check = () => setAtEnd(window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40);
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);

  return (
    <>
      <GuestTour key={run} preview guestLine={null} inv={invitation} />
      {atEnd && (
        <Button
          variant="light"
          size="sm"
          className="fixed inset-x-0 top-18 z-40 mx-auto w-fit motion-safe:animate-fade-up"
          onClick={() => {
            setAtEnd(false);
            setRun((n) => n + 1);
          }}
        >
          إعادة العرض
        </Button>
      )}
    </>
  );
}
