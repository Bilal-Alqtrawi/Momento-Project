import { ButtonLink } from '@/components/ui';
import { ACCOUNT } from '@/lib/i18n';
import { formatDay, formatWeekday } from '@/lib/format';
import { PageHeader } from './PageHeader';

/** منطقة الجدول اللي بينحسب فيها تاريخ اليوم */
const TIME_ZONE = 'Asia/Jerusalem';
import { ACCOUNT_GALLERY_HREF } from '@/components/landing/nav';

export function DashboardHeader({ name }: { name: string }) {
  const s = ACCOUNT.ar;
  const today = new Date().toISOString();
  return (
    <PageHeader
      large
      eyebrow={`${formatWeekday(today, TIME_ZONE, 'ar')}، ${formatDay(today, TIME_ZONE)}`}
      title={
        <>
          {s.hello} {name}
        </>
      }
      lead={s.subtitle}
      action={
        <ButtonLink
          href={ACCOUNT_GALLERY_HREF}
          className="max-lg:hidden"
          icon={
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          }
        >
          {s.newInvite}
        </ButtonLink>
      }
    />
  );
}
