/** بيتركّب من جديد مع كل تنقّل، فالمحتوى بيدخل بحركة ناعمة والإطار ثابت */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="flex min-w-0 flex-1 flex-col gap-3.5 motion-safe:animate-page-in lg:gap-7">{children}</div>;
}
