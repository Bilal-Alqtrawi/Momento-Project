import { ACCOUNT } from '@/lib/i18n';
import { cn } from '@/lib/cn';

function Block({ className }: { className: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-surface motion-reduce:animate-none', className)} />;
}

/** هياكل بنفس أحجام العنوان والأرقام والكروت */
export default function AccountLoading() {
  return (
    <div role="status" className="flex flex-col gap-3.5 lg:gap-7">
      <span className="sr-only">{ACCOUNT.ar.board.loading}</span>

      <div aria-hidden className="flex flex-col gap-2 max-lg:hidden">
        <Block className="h-10 w-48" />
        <Block className="h-5 w-80" />
      </div>

      <div aria-hidden className="grid grid-cols-2 gap-2.5 lg:grid-cols-5 lg:gap-3.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className={cn('flex h-20 flex-col gap-2 rounded-[18px] bg-white p-3.5 lg:h-[89px] lg:rounded-[20px] lg:px-5 lg:py-4.5', i > 1 && 'max-lg:hidden')}>
            <Block className="h-3.5 w-20" />
            <Block className="h-7 w-12" />
          </div>
        ))}
      </div>

      <div aria-hidden className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2.5">
          <Block className="h-11 flex-[1_1_18rem] max-sm:basis-full" />
          <Block className="h-11 w-40 max-sm:flex-1" />
          <Block className="h-11 w-20 md:w-32" />
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-2xl border border-line bg-white p-1 sm:grid-cols-6">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Block key={i} className="mx-auto my-3 h-5 w-2/3" />
          ))}
        </div>
      </div>

      <div aria-hidden className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-4 lg:gap-5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col gap-3 rounded-[20px] border border-line bg-white p-2.5">
            <Block className="h-36 rounded-xl" />
            <Block className="mx-1.5 h-6 w-1/3" />
            <Block className="mx-1.5 h-5 w-3/4" />
            <Block className="mx-1.5 mt-3 mb-1.5 h-10" />
          </div>
        ))}
      </div>
    </div>
  );
}
