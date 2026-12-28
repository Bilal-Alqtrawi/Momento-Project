'use client';

import { useAutoTour } from '@/components/landing/useAutoTour';
import type { Invitation } from '@/lib/types';
import { InvitationExperience } from './InvitationExperience';

/** رابط الضيف: الغلاف بيستنى ضغطته، ومعها الموسيقى والتمرير بيبلّشوا مع بعض. أي لمسة بعدها بتوقف التمرير بس */
export function GuestTour({ inv, guestLine, preview }: { inv: Invitation; guestLine: string | null; preview?: boolean }) {
  useAutoTour({ run: 'guest', waitForTap: true });
  return <InvitationExperience inv={inv} guestLine={guestLine} preview={preview} />;
}
