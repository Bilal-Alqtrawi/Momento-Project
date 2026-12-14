import Link from 'next/link';
import { Artboard } from '@/components/studio/Artboard';
import { Cover } from '@/components/invitation/Cover';
import { ACCOUNT } from '@/lib/i18n';
import type { Guest, Invitation } from '@/lib/types';
import { fullName } from './GuestRow';

const s = ACCOUNT.ar.guests;
const noop = () => {};

/** الغلاف الحقيقي مصغّر جوّا إطار جوال (ديسكتوب بس) */
export function GuestPreview({ invitation, guest }: { invitation: Invitation; guest?: Guest }) {
  return (
    <aside aria-label={s.previewLabel} className="sticky top-6 flex w-70 shrink-0 flex-col items-center gap-3 max-lg:hidden">
      <p className="text-[13px] font-semibold text-plum">{s.preview(guest ? guest.name.split(' ')[0] : s.nameLabel)}</p>
      <div className="h-[520px] w-[260px] rounded-[40px] bg-ink p-[9px] shadow-device-plum">
        <div aria-hidden inert className="relative flex h-full items-start justify-center overflow-hidden rounded-[32px]">
          {/* 390×809 مصغّرة لعرض الإطار 242 */}
          <div className="relative h-[809px] w-[390px] shrink-0 origin-top scale-[0.6205]">
            {invitation.design ? (
              <Artboard inv={invitation} face="cover" lang="ar" guest={guest ? fullName(guest) : null} />
            ) : (
              <Cover
                inv={invitation}
                lang="ar"
                guestLine={guest ? fullName(guest) : null}
                opening={false}
                onOpen={noop}
                onSkip={noop}
                embedded
              />
            )}
          </div>
        </div>
      </div>
      {guest && (
        <>
          <p className="text-xs text-ink-3">{s.previewSeats(s.seats(guest.partySize))}</p>
          <Link
            href={`/i/${invitation.slug}/${guest.slug}`}
            target="_blank"
            className="text-[13px] font-semibold text-plum hover:text-plum-deep"
          >
            {s.openFull}
          </Link>
        </>
      )}
    </aside>
  );
}
